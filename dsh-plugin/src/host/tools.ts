import { randomUUID } from 'node:crypto'
import { compactAnswerForModel } from '../../../src/core/question-core.ts'
import { parseMermaidPlan } from '../../../src/agent/tools/mermaid-plan.ts'
import { createTree } from '../../../src/core/plan-tree.ts'
import { resolveTargetId } from '../../../src/core/chains.ts'
import { ensureSession, loadSession, saveSession, type Mode, type Phase, type Settings, type SessionState } from './store.ts'
import { buildQuestion, poseQuestion } from './questions.ts'
import { graphView, loadGraph } from './graph.ts'

type Def = any
const OBJ = { type: 'object', additionalProperties: true }
const str = (description: string) => ({ type: 'string', description })
const bool = (description: string) => ({ type: 'boolean', description })
const nullableEnum = (values: string[], description: string) => ({ type: ['string', 'null'], enum: [...values, null], description })
const QUIZ_EXAMPLE = {
  question: 'A signal is $y=\\sin(2x)$ and $\\frac{dx}{dt}=3$. What is $\\frac{dy}{dt}$?',
  options: [{ label: '$6\\cos(2x)$', value: 'a' }, { label: '$2\\cos(2x)$', value: 'b' }, { label: '$3\\cos(2x)$', value: 'c' }],
  explanation: 'The phase changes twice as fast as $x$; multiply by the slope: $6\\cos(2x)$.', correctAnswer: 'a',
}
const QUIZ_OPTION_DESC = 'The answer options (2 or more) as a JSON ARRAY of {label, value?} objects — never a JSON-encoded string. Give each option a stable value; correctAnswer references that value. Never add an I-do-not-know option.'
const optionLetterDescription = 'When single-select options are lettered, the result’s optionOrder maps each displayed letter to its one-based position in your original options array.'

function quizDescription(name: string, nodeId: boolean, types: boolean): string {
  let d = `Ask the learner a GRADED question with a known correct answer, then instantly grade and give feedback. Unlike ask_user_question (which collects preferences/decisions with no right answer), ${name} always has a correct answer supplied by you, marks the learner's selection right/wrong, reveals the correct answer, and can show an explanation. Options-only: single-select or multi-select, plus an automatic I-don't-know choice so the learner can signal a genuine gap instead of guessing. An always-present optional thinking field lets the learner attach reasoning to ANY answer. No free-text answers — for non-graded questions use ask_user_question instead. ${optionLetterDescription} `
  if (types) d += 'Every call declares `type` — the question role in the teaching cycle. '
  if (nodeId) d += 'Set `nodeId` (required) to the plan node this question is about — validated at call time against the session plan map. For off-map checks use ask_user_question. '
  const example = nodeId ? { type: 'check', nodeId: 'chain-rule', ...QUIZ_EXAMPLE } : QUIZ_EXAMPLE
  d += '\nExample arguments — copy the escaping exactly: inside JSON strings a LaTeX backslash is \\\\ and a newline is \\n.\n```json\n' + JSON.stringify(example, null, 2) + '\n```'
  if (nodeId) d += ' The example nodeId is illustrative — copy an exact id from this session plan_init.'
  return d
}

function explainDescription(name: string, nodeId: boolean): string {
  return `Ask the learner to EXPLAIN something in their own words — a graded check with NO options; they type a free-text answer. Unlike ask_user_question (no right answer), ${name} always has one. THE COMMITMENT RULE: correctAnswer is the FULL correct answer in your own words, reasoning included, COMMITTED before the learner ever sees the question. When their answer returns, grade it strictly against the commitment — never revise it after seeing their words. They see the committed answer on submit.` + (nodeId ? ' Set `nodeId` (required) to the plan node this question is about — validated at call time against the session plan map.' : '')
}

function questionSchema(opts: { quiz: boolean; teacher: boolean }): any {
  const properties: any = {}
  const required: string[] = []
  if (opts.teacher) {
    properties.type = { type: 'string', enum: ['predict', 'check'], description: 'The question role in the teaching cycle. predict: before the teaching, never collapsed; check: after it, behind the reveal.' }
    properties.nodeId = { type: 'string', description: 'REQUIRED plan-tree node id this question is about — must EXACTLY match a plan_init node slug (validated at call time). For off-map checks use ask_user_question.' }
    required.push('type', 'nodeId')
  }
  properties.question = str('The single question to ask.')
  required.push('question')
  if (opts.quiz) {
    properties.options = { type: 'array', minItems: 2, items: { type: 'object', properties: { label: { type: 'string' }, value: { type: 'string' } }, required: ['label'] }, description: QUIZ_OPTION_DESC }
    required.push('options')
    properties.multiSelect = bool('Set to true when more than one option is correct and the learner must select all of them.')
    properties.explanation = str('REQUIRED. Explanation revealed AFTER the learner answers (shown whether right or wrong). Reason it out BEFORE committing correctAnswer.')
    required.push('explanation')
    properties.correctAnswer = { oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }], description: 'REQUIRED. The correct answer as option value(s) — a single value for single-select, or an array exactly matching all correct values for multi-select. Never pass an index.' }
    required.push('correctAnswer')
  } else {
    properties.correctAnswer = str('REQUIRED. The full correct answer in your own words, reasoning included — COMMITTED before the learner sees the question. Immutable after submission; grade strictly against it.')
    required.push('correctAnswer')
  }
  properties.details = str('Optional extra context or instructions shown under the question.')
  return { type: 'object', properties, required }
}

const askSchema = {
  type: 'object', required: ['question'],
  properties: {
    question: str('The single question to ask the learner.'), details: str('Optional extra context or instructions shown under the question.'),
    options: { type: 'array', minItems: 2, items: { type: 'object', properties: { label: { type: 'string' }, value: { type: 'string' }, description: { type: 'string' } }, required: ['label'] }, description: 'Optional multiple-choice options. Omit for free-form text input. The learner can always choose Other and type a custom answer when options are provided.' },
    multiSelect: bool('Set to true to allow multiple answers to the same question.'),
  },
}

function def(name: string, description: string, parameters: any, execute: (args: any, exec: any) => Promise<any>, render?: (value: any) => string): Def {
  return {
    name, description, parameters, host: 'independent',
    output: { schema: OBJ, render: (_args: any, value: any) => [{ type: 'text', text: render ? render(value) : (value && typeof value.text === 'string' ? value.text : JSON.stringify(value)) }] },
    execute,
  }
}

function sid(exec: any): string {
  const id = exec?.agent?.session?.id ?? exec?.agent?.session?.sessionId ?? exec?.agent?.id
  if (!id) throw new Error('LearnHarness tools require an active learning session agent.')
  return String(id)
}
function callId(exec: any): string { return String(exec?.callId ?? exec?.id ?? randomUUID()) }
function textArg(args: any, key: string, required = true): string {
  const value = typeof args?.[key] === 'string' ? args[key].trim() : ''
  if (required && !value) throw new Error(`${key} is required and must be a non-empty string`)
  return value
}
function fail(message: string): never { throw new Error(message) }
function compact(answer: any): any { return compactAnswerForModel(answer) }

const HANDOFF_TEXT = 'Next: plan the full teaching arc from my current understanding to the goal understanding. Apply the teaching methodology in your system prompt, and find the optimal way to teach me this. Find the unconditional truths, plan the motivated derivations/discoveries, so every reasoning step has to land as obviously true. Take your time here and really think this through. When it is genuinely reasoned out, call plan_init and present the plan; I will accept it or ask for changes.'
const PROBE_DONE_ACK_TEXT = 'Assessment recorded — it is shown to the learner now and the teacher plans from it. Continue immediately with the teaching phase: reason out the plan, then call plan_init and present it. Do not send a duplicate closing summary of the probe.'
const PLAN_NODE_IDS_REMINDER = 'These are the plan node ids — the only valid nodeId values for every quiz and explain call from here on. Reference them exactly.'
function contextMessage(text: string, summary: string): any {
  return { id: randomUUID(), role: 'user', content: [{ type: 'text', text }], source: { kind: 'learnharness', form: 'notice', summary } }
}

function validateAssessment(input: any): any {
  const a = input?.assessment
  if (!a || typeof a !== 'object' || !Array.isArray(a.strands) || a.strands.length === 0) fail('assessment.strands is required: list at least one dependency strand with what the evidence shows.')
  const strands = a.strands.map((s: any, i: number) => {
    if (!s || typeof s.strand !== 'string' || !s.strand.trim() || typeof s.assessment !== 'string' || !s.assessment.trim()) fail(`assessment.strands[${i}] needs non-empty strand and assessment strings.`)
    return { strand: s.strand.trim(), assessment: s.assessment.trim() }
  })
  if (a.summary !== undefined && typeof a.summary !== 'string') fail('assessment.summary must be a string when supplied.')
  return { strands, ...(typeof a.summary === 'string' && a.summary.trim() ? { summary: a.summary.trim() } : {}) }
}

export function buildCoreTools(ctx: any, mode: Mode): Record<string, Def> {
  const tools: Record<string, Def> = {}
  const ask = def('ask_user_question', 'Ask the learner a single question. NOT graded — there is no correct answer. Use when requirements are ambiguous, preferences are needed, a decision would materially affect the lesson, or you need an open-ended response. ' + optionLetterDescription,
    askSchema, async (args, exec) => {
      if (args?.options !== undefined && typeof args.options !== 'object') fail('options must be an array of {label, value?, description?} objects.')
      const answer = await poseQuestion({ sessionId: sid(exec), tool: 'ask_user_question', callId: callId(exec), args, signal: exec.signal, mode: 'learn' })
      return { ok: true, answer: compact(answer) }
    })
  tools.ask_user_question = ask

  for (const [name, kind, probe] of [['probe', 'quiz', true], ['recall', 'explain', true], ['quiz', 'quiz', false], ['explain', 'explain', false]] as Array<[string, 'quiz' | 'explain', boolean]>) {
    const description = kind === 'quiz' ? quizDescription(name, !probe, !probe) : explainDescription(name, !probe)
    const parameters = kind === 'quiz' ? questionSchema({ quiz: true, teacher: !probe }) : questionSchema({ quiz: false, teacher: !probe })
    tools[name] = def(name, description, parameters, async (args, exec) => {
      const sessionId = sid(exec)
      const state = ensureSession(sessionId, 'learn')
      if (state.mode !== 'learn') fail('This is a practice session; use the practice tools instead.')
      if (probe && state.phase !== 'probe') fail(`${name} is only available while probing. Probing is already complete — use the teaching tools (quiz/explain) and plan_init.`)
      if (!probe && state.phase === 'probe') fail(`${name} is only available after probe_done. Finish probing first with probe_done.`)
      if (!probe) {
        if (typeof args?.nodeId !== 'string' || !args.nodeId) fail('nodeId is required for teaching questions.')
        const known = state.plan?.nodes.map((n) => n.id) ?? []
        if (!known.includes(args.nodeId)) fail(`nodeId "${args.nodeId}" matches no node in this session's plan map. ` + (known.length ? `Copy one of your plan_init slugs exactly (${known.join(', ')}).` : 'No plan map exists yet — call plan_init before posing quizzes.'))
        if (state.phase === 'plan') { state.phase = 'teach'; saveSession(state) }
      }
      const answer = await poseQuestion({ sessionId, tool: name, callId: callId(exec), args, signal: exec.signal, mode: 'learn' })
      return { ok: true, answer: compact(answer) }
    })
  }

  tools.probe_done = def('probe_done', 'Conclude the probing phase and hand off to the teaching phase. Call this ONCE, when the learner goal is clear and the evidence about their understanding is sufficient to choose a starting point and plan a path. A topic request alone is not evidence. The input IS the learner assessment: for the strands the lesson depends on, report what the learner can reason from, how they connect the ideas, where their reasoning ran out, and what still needs checking. Supported bounds only; do not force a miss once the learner has demonstrated what the lesson needs. Refused while a question is still open, and after the probe is already concluded.', { type: 'object', required: ['assessment'], properties: { assessment: { type: 'object', required: ['strands'], properties: { strands: { type: 'array', minItems: 1, items: { type: 'object', required: ['strand', 'assessment'], properties: { strand: str('The dependency strand (e.g. the derivative as a limit) — a name the plan can hang a node on.'), assessment: str('What the learner reliably reasons from (the floor) and where their reasoning runs out (the ceiling), as supported by the evidence. Include relevant misconceptions and distinguish untested bounds from observed gaps.') } } }, summary: str('Optional overall synthesis: the learner goal and where teaching should start.') } } } },
    async (args, exec) => {
      const sessionId = sid(exec); const state = ensureSession(sessionId, 'learn')
      if (state.mode !== 'learn') fail('probe_done is only available in a learning session.')
      if (state.phase !== 'probe') fail('The probe is already concluded — probe_done fires exactly once.')
      if (state.pending) fail('A question is still open — resolve it (or let the learner answer) before concluding the probe. probe_done only fires with no question outstanding.')
      if (runtimeWaitersHasPending(state)) fail('A question is still open — wait for the learner answer before concluding the probe.')
      const assessment = validateAssessment(args)
      state.probeAssessment = assessment; state.phase = 'plan'; saveSession(state)
      exec.deferContext?.(contextMessage(HANDOFF_TEXT, 'Probe complete: plan the teaching arc'))
      return { ok: true }
    }, () => PROBE_DONE_ACK_TEXT)

  tools.plan_init = def('plan_init', 'Write or REWRITE this session plan map — the dependency graph the learner follows live in the plan window. Call once right after the probe concludes, to present the map; re-call whenever the map is wrong (the new block replaces the old tree). A mermaid graph block (any direction): one node per line (slug[Short Title] — slugs are permanent lowercase ids: a-z, 0-9, hyphens/underscores), --> edges meaning from must be understood before to (chains fine). 5–15 nodes: a map, not a syllabus — one reasoning step per node, compress. Every check you fire names the node it assesses via nodeId; where the lesson stands derives from those tags.', { type: 'object', required: ['mermaid'], properties: { mermaid: str('A mermaid graph block (any direction), e.g. graph TD\n  primitives[Number primitives] --> operators[Arithmetic operators] --> expressions[Evaluating expressions]\nIds are permanent lowercase slugs (a-z, 0-9, hyphens/underscores); titles are free single-line text; --> means from = prerequisite (chains fine); no subgraphs, styles, or classes.') } },
    async (args, exec) => {
      const sessionId = sid(exec); const state = ensureSession(sessionId, 'learn')
      if (state.mode !== 'learn') fail('plan_init is only available in a learning session.')
      if (state.phase === 'probe') fail('The probe is not complete yet — call probe_done when the evidence is sufficient, then author the plan.')
      const mermaid = textArg(args, 'mermaid')
      const parsed: any = parseMermaidPlan(mermaid)
      if (!parsed.ok || !parsed.plan) fail((parsed.problems ?? ['Could not parse the plan mermaid block.']).join('\n'))
      let tree: any
      try { tree = createTree(parsed.plan.nodes, parsed.plan.edges) } catch (err: any) { fail(String(err?.message ?? err)) }
      const nodes = (tree.nodes as any[]).map((n: any) => ({ id: n.id, title: n.title }))
      const edges = (tree.edges as any[]).map((e: any) => ({ from: e.from ?? e.source, to: e.to ?? e.target }))
      if (nodes.length === 0) fail('The plan needs at least one node.')
      state.plan = { nodes, edges, version: (state.plan?.version ?? 0) + 1 }
      saveSession(state)
      return { ok: true, nodeIds: nodes.map((n) => n.id), reminder: PLAN_NODE_IDS_REMINDER, text: JSON.stringify({ ok: true, nodeIds: nodes.map((n) => n.id), reminder: PLAN_NODE_IDS_REMINDER }) }
    })

  // ── Practice mode ──────────────────────────────────────────────────────────
  tools.problem = def('problem', 'Pose one practice problem. Ends the turn — the learner works in the thinking field; their thinking traces and answer commits arrive back as labeled messages. The modelSolution rides this call arguments and stays hidden from the learner until you conclude (conclude shows it verbatim — the reveal needs no new field). Only one problem may be active — conclude it before posing the next.', { type: 'object', required: ['statement', 'mode', 'modelSolution'], properties: { statement: str('REQUIRED — the problem as the learner sees it (markdown + LaTeX). Self-contained and solvable from the session material. NEVER announces the target proposition.'), mode: { type: 'string', enum: ['recall', 'discrimination', 'composition'], description: 'REQUIRED — the demand mode.' }, target: { type: 'array', items: { type: 'string' }, minItems: 1, description: 'The proposition id(s) this problem exercises, from the session context [id] list — include when the material is in the map; OMIT entirely when it is not (a topic session poses untagged problems).' }, modelSolution: str('REQUIRED — the full solution, moves in order, committed BEFORE the learner sees the problem. This IS the reveal — conclude shows it verbatim; never re-author it.') } },
    async (args, exec) => {
      const sessionId = sid(exec); const state = ensureSession(sessionId, 'practice')
      if (state.mode !== 'practice') fail('problem is only available in a practice session.')
      if (state.practice.active) fail('A problem is already active — call conclude on it before posing the next one.')
      const statement = textArg(args, 'statement'); const modelSolution = textArg(args, 'modelSolution')
      const modeValue = args?.mode; if (!['recall', 'discrimination', 'composition'].includes(modeValue)) fail('mode must be recall, discrimination, or composition.')
      let target: string[] | undefined
      if (Array.isArray(args?.target) && args.target.length > 0) {
        if (args.target.some((v: any) => typeof v !== 'string' || !v.trim())) fail('target must be an array of non-empty proposition ids or names.')
        const nodes = loadGraph().nodes
        const normalized: string[] = []
        for (const t of args.target) { const resolved = resolveTargetId(t, nodes as any); if (!resolved) fail(`target ${JSON.stringify(t)} is not a known proposition — targets must be proposition ids from the session context; if the material is not in the map, omit target entirely.`); normalized.push(resolved) }
        target = [...new Set(normalized)]
      }
      const problem = { id: randomUUID(), statement, mode: modeValue, ...(target ? { target } : {}), modelSolution, createdAt: new Date().toISOString() }
      state.practice.active = { problem, attempts: [] }; saveSession(state)
      exec.concludeTurn?.()
      return { ok: true, problemId: problem.id, text: 'Problem posed. The learner works in the practice panel; their next chat message will be their thinking or claimed answer. End your turn now without further calls.' }
    })
  tools.conclude = def('conclude', 'Conclude the active problem: records the outcome + verdict, reveals the committed solution, and frees the learner composer. After the result, say your closing words about their work if useful, then END YOUR TURN — no further tool calls. The next problem is NEVER posed here: it waits for the learner explicit go-ahead. Nothing may conclude unless a problem is active.', { type: 'object', required: ['outcome', 'verdict', 'rung', 'missClass', 'retest'], properties: { outcome: { type: 'string', enum: ['solved', 'solvedWithHints', 'movedOn', 'surrendered'], description: 'REQUIRED — outcome.' }, verdict: str('REQUIRED — plain-language verdict: what was credited, where it broke. On a wrong answer localize the break, do NOT give the correction.'), rung: nullableEnum(['R0', 'R1', 'R2', 'R3', 'R4', 'R5'], 'REQUIRED — the hint-ladder rung the problem needed, or null = no hint was given.'), missClass: nullableEnum(['cue', 'discrimination', 'execution', 'careless', 'structural'], 'REQUIRED — the miss classification, or null = no miss.'), retest: bool('REQUIRED — true marks the problem for a fresh-surface retest before the session ends.') } },
    async (args, exec) => {
      const sessionId = sid(exec); const state = ensureSession(sessionId, 'practice')
      if (state.mode !== 'practice') fail('conclude is only available in a practice session.')
      const active = state.practice.active; if (!active) fail('No active problem to conclude — pose one first.')
      if (args?.outcome === 'dismissed') fail('dismissed is synthesized by the learner UI, not supplied by you.')
      if (!['solved', 'solvedWithHints', 'movedOn', 'surrendered'].includes(args?.outcome)) fail('outcome must be solved, solvedWithHints, movedOn, or surrendered.')
      const verdict = textArg(args, 'verdict')
      if (!(args?.rung === null || ['R0','R1','R2','R3','R4','R5'].includes(args?.rung))) fail('rung must be R0 through R5, or null.')
      if (!(args?.missClass === null || ['cue','discrimination','execution','careless','structural'].includes(args?.missClass))) fail('missClass must be cue, discrimination, execution, careless, structural, or null.')
      if (typeof args?.retest !== 'boolean') fail('retest must be a boolean.')
      const record = { at: new Date().toISOString(), problemId: active.problem.id, outcome: args.outcome, verdict, rung: args.rung, missClass: args.missClass, retest: args.retest, statement: active.problem.statement, modelSolution: active.problem.modelSolution, attempts: active.attempts }
      state.practice.concluded.push(record); state.practice.active = null; saveSession(state)
      return { ok: true, text: 'Problem concluded — the committed solution is now revealed to the learner. Say your closing words about their work if useful, then end your turn. Do not pose another problem until the learner explicitly asks to move on.' }
    })

  // ── Knowledge-graph readers (visible only when graphTools is enabled) ────────
  tools.list_sessions = def('list_sessions', 'List the sessions of the learner persistent knowledge graph — every chat or notes source that contributed a proposition, most recent first. Use the id with list_propositions. This index gives a compact overview of coverage, not learner understanding.', { type: 'object', properties: {} }, async () => {
    const graph = loadGraph(); const sources = graphView(graph).sources
    if (sources.length === 0) return { text: 'The knowledge graph is empty — no session has contributed propositions yet.' }
    const lines = sources.map((s: any, i: number) => `${i + 1}. ${s.label} (${s.kind}, ${s.propositions ?? 0} proposition${(s.propositions ?? 0) === 1 ? '' : 's'}, last active ${s.updatedAt ?? s.addedAt ?? 'unknown'}) — id: ${s.id}`)
    return { text: `${sources.length} source(s) in the knowledge graph, most recent first:\n${lines.join('\n')}` }
  })
  tools.list_propositions = def('list_propositions', 'List the propositions first recorded in the knowledge graph from one source. Names only — no full statement text or record of learner mastery. Use names as candidate targets for practice problems when material lives in the map.', { type: 'object', required: ['session'], properties: { session: str('The source id exactly as list_sessions reported it (a chat id or a notes source id).') } }, async (args) => {
    const sourceId = textArg(args, 'session'); const graph = loadGraph()
    const nodes = graph.nodes.filter((n) => n.provenance?.[0]?.chatId === sourceId || (graph.sources[sourceId] && n.provenance?.some((p) => p.chatId === sourceId)))
    if (nodes.length === 0) return { text: `No propositions born in session "${sourceId}". Call list_sessions for the current ids.` }
    return { text: `${nodes.length} proposition(s) covered in this session:\n` + nodes.map((n) => `- ${n.id} :: ${n.name}`).join('\n') }
  })
  return tools
}

function runtimeWaitersHasPending(state: SessionState): boolean {
  return !!state.pending
}

const AUX_GRAPH = ['list_sessions', 'list_propositions']
const AUX_COMMON = ['research', 'pdf']
const AUX_TEACH = ['demo', 'visual']

/** The names this preset can ever expose (used for unscoped tool-composition checks). */
export function candidateToolNames(mode: Mode, settings?: Settings): string[] {
  if (mode === 'practice') return ['problem', 'conclude', ...AUX_COMMON, ...AUX_GRAPH]
  return ['ask_user_question', 'probe', 'recall', 'quiz', 'explain', 'probe_done', 'plan_init', ...AUX_COMMON, ...AUX_TEACH, ...AUX_GRAPH]
}

/** Dynamic phase/tool policy: the model only sees the tools valid for this state. */
export function visibleToolNames(mode: Mode, phase: Phase, settings: Settings): Set<string> {
  const s = settings
  const graph = s.graphTools ? AUX_GRAPH : []
  if (mode === 'practice') return new Set(['problem', 'conclude', ...AUX_COMMON, ...graph])
  if (phase === 'probe') return new Set(['ask_user_question', s.quizMechanics === 'free' ? 'recall' : 'probe', 'probe_done', ...AUX_COMMON, ...graph])
  return new Set(['ask_user_question', s.quizMechanics === 'free' ? 'explain' : 'quiz', 'plan_init', ...AUX_COMMON, ...AUX_TEACH, ...graph])
}
