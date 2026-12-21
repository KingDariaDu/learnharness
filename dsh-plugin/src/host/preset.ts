import { defaultSettings, ensureSession, loadSession, saveSession, type Mode } from './store.ts'
import { composePrompts, promptSegmentInfo } from './prompts.ts'
import { buildCoreTools, candidateToolNames, visibleToolNames } from './tools.ts'
import { createAuxTools } from './aux-tools.ts'

export const name = 'learnharness-preset'
export const inject = ['tools', 'systemPrompt', 'llm', 'web']

function sessionIdFromScope(scope: any): string | undefined {
  const id = scope?.session?.id ?? scope?.session?.sessionId
  return typeof id === 'string' && id ? id : undefined
}

/** Per-agent dynamic tool view: the model only sees tools valid for this session's phase and settings. */
class DynamicToolRegistry {
  readonly all: any[]
  private readonly byName: Map<string, any>
  constructor(all: any[]) { this.all = all; this.byName = new Map(all.map((t) => [t.name, t])) }
  private visible(scope: any): Set<string> | undefined {
    const sessionId = sessionIdFromScope(scope)
    if (!sessionId) return undefined
    const state = loadSession(sessionId)
    const mode: Mode = state?.mode ?? (this.modeHint === 'practice' ? 'practice' : 'learn')
    const phase = state?.phase ?? (mode === 'practice' ? 'practice' : 'probe')
    const settings = state?.settings ?? defaultSettings()
    return visibleToolNames(mode, phase, settings)
  }
  modeHint: Mode = 'learn'
  getAll(scope?: any): any[] {
    const visible = this.visible(scope)
    if (!visible) return [...this.all]
    return this.all.filter((t) => visible.has(t.name))
  }
  get(name: string, scope?: any): any {
    const visible = this.visible(scope)
    if (visible && !visible.has(name)) return undefined
    return this.byName.get(name)
  }
}

const DSH_ADAPTER = [
  '# DSH runtime adapter (LearnHarness port)',
  '',
  'You are running inside DeepSeek Harness. The pedagogy and tool protocols above are in force; only these environment substitutions differ from the desktop app:',
  '- Filesystem tools are the built-in DSH tools. Wherever the text above says `ls` or `find`, use `glob`. `read` and `grep` exist with the same purpose. For a learner-referenced image use `read_image`. Write only to the learner workspace when the lesson truly requires a file artifact.',
  '- Built-in `web_search` and `web_fetch` are available. The LearnHarness `research` and `pdf` tools in this port complete synchronously and return their sourced brief directly in the tool result (not as a later message). `demo` and `visual` generate their artifact synchronously and it becomes viewable in the LearnHarness workbench. Use their results immediately; never say you are waiting for a background job.',
  '- Saved-session search tools (`query_sessions`, `grep_sessions`) are not available in this port. Use the learner knowledge graph readers (`list_sessions`, `list_propositions`) when enabled, and otherwise rely on the current conversation.',
  '- In learning mode a question posed with `probe`, `recall`, `quiz`, `explain` or `ask_user_question` blocks inside the tool call until the learner answers in the LearnHarness answer dock; the tool result you receive is the graded, compact answer. Do not invent an answer and do not ask the same question again in prose. In practice mode the learner types in chat (or the practice panel): treat every learner message while a problem is active as their thinking trace or claimed answer, exactly as the “Your thinking” submissions described above.',
  '- Call `probe_done` exactly once to hand off from probing. In this port the same agent continues as teacher: after `probe_done` returns, immediately follow the handoff message and author the plan with `plan_init`. Call `plan_init` again only to rewrite a wrong map. After presenting the plan, end your turn and wait for the learner to accept or ask for changes.',
  '- Do not expose hidden answers, `correctAnswer`, committed explanations, or `modelSolution` in chat prose before the learner has answered or you have concluded the problem. Answer cards handle the reveal.',
  '- Respond in the language the learner uses (中文 when they write Chinese).',
] .join('\n')

function stateContext(state: any, mode: Mode): string {
  const lines: string[] = ['', '# Current LearnHarness session state']
  lines.push(`mode: ${mode}; phase: ${state.phase}`)
  if (state.title) lines.push(`session title: ${state.title}`)
  if (state.goal) lines.push(`learner goal: ${state.goal}`)
  if (mode === 'learn') {
    if (state.phase === 'probe') lines.push('You are probing. Use the probe/recall quizzing tool or ask_user_question; end the probe with probe_done once the assessment is supported by evidence. Do not teach or call plan_init yet.')
    if (state.phase === 'plan') lines.push('The probe is complete. Follow the handoff: think out the full teaching arc, then call plan_init with a mermaid map. After plan_init returns, present the map briefly and end your turn — wait for the learner to accept it or ask for changes.')
    if (state.phase === 'teach') lines.push('The learner has accepted the plan and teaching is underway. Continue from the live conversation. Use the plan node ids below whenever you call quiz or explain.')
    if (state.plan?.nodes?.length) lines.push('plan nodes: ' + state.plan.nodes.map((n: any) => `${n.id} (${n.title})`).join('; '))
  } else {
    const active = state.practice?.active
    if (active?.problem) {
      lines.push('An ACTIVE problem is open. Do not call `problem` again until it is concluded.', 'active problem id: ' + active.problem.id, 'active problem mode: ' + active.problem.mode, 'statement:\n' + active.problem.statement)
      if (active.attempts?.length) lines.push(`learner submissions so far: ${active.attempts.length}; latest:\n` + active.attempts.slice(-3).map((a: any) => '- ' + String(a.text).slice(0, 1200)).join('\n'))
      lines.push('Respond to the learner message as practice: diagnose the trace, give the minimal next hint or verdict, and stay in the problem unless they explicitly ask to end it or have solved it. Call conclude only when warranted; after conclude speak closing words and end the turn.')
    } else {
      lines.push('No problem is active (this is the pause between problems). Answer questions about the last problem; pose the next problem with `problem` only when the learner explicitly asks to move on or gives a fresh topic to practice. Never write a problem only as chat prose.')
    }
  }
  return lines.join('\n')
}

export function apply(ctx: any, config: any = {}): void {
  const mode: Mode = config?.mode === 'practice' ? 'practice' : 'learn'
  const core = buildCoreTools(ctx, mode)
  const aux = createAuxTools(ctx, mode)
  const allNames = candidateToolNames(mode)
  const all = allNames.map((n) => core[n] ?? aux[n]).filter(Boolean)
  const registry = new DynamicToolRegistry(all); registry.modeHint = mode
  if (typeof ctx.effect === 'function') ctx.effect(() => ctx.tools.include(registry)); else ctx.tools.include(registry)

  ctx.systemPrompt.section({
    name: 'learnharness', order: 60, interpolate: false,
    text: (context: any) => {
      const sessionId = context?.session?.id ?? context?.session?.sessionId
      if (!sessionId || typeof sessionId !== 'string') return DSH_ADAPTER
      const state = ensureSession(sessionId, mode)
      const base = composePrompts(state)
      return [base, DSH_ADAPTER, stateContext(state, mode)].join('\n\n')
    },
  })

  // Exported only for diagnostics/tests through a well-known symbol; no behavior depends on it.
  try { (globalThis as any)[Symbol.for('learnharness-dsh.preset.' + mode)] = { promptSegmentInfo, allNames } } catch {}
}
