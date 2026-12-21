import { loadGraph, mergeFindings, notesSourceId, sourceDigest } from './graph.ts'
import { loadSession, saveSession, type SessionState } from './store.ts'

function text(v: any): string { return typeof v === 'string' ? v.trim() : '' }
function clip(s: string, n: number): string { return s.length <= n ? s : s.slice(0, n) + '…' }

function evidenceTranscript(state: SessionState): string {
  const lines: string[] = []
  if (state.title) lines.push('Session title: ' + state.title)
  if (state.goal) lines.push('Learner goal: ' + state.goal)
  if (state.probeAssessment?.strands) {
    lines.push('', 'Probe assessment (evidence about current understanding only — NOT mastery):')
    for (const s of state.probeAssessment.strands) lines.push(`- ${s.strand}: ${s.assessment}`)
    if (state.probeAssessment.summary) lines.push('Summary: ' + state.probeAssessment.summary)
  }
  if (state.plan?.nodes?.length) { lines.push('', 'Lesson plan nodes: ' + state.plan.nodes.map((n: any) => n.title).join(' → ')) }
  const answered = state.questions.filter((q) => q.answer)
  lines.push('', `Answered learning questions: ${answered.length} (showing up to the latest 20).`)
  for (const [i, q] of answered.slice(-20).entries()) {
    const a: any = q.answer; const qd: any = q.question
    lines.push(`\n[${i + 1}] question (${q.tool}): ${clip(qd.question, 1200)}`)
    if (qd.options?.length) lines.push('    options: ' + qd.options.map((o: any) => `${o.label}${o.value && o.value !== o.label ? ' [' + o.value + ']' : ''}`).join(' | '))
    if (a.dismissed) { lines.push('    learner: (dismissed / skipped)'); continue }
    if (a.dontKnow) lines.push('    learner: I do not know')
    if (a.answers?.length) lines.push('    learner selected: ' + a.answers.map((x: any) => x.label).join(' + '))
    if (a.other) lines.push('    learner other: ' + clip(a.other, 800))
    if (a.text) lines.push('    learner explanation: ' + clip(a.text, 1800))
    if (a.thinking) lines.push('    learner reasoning: ' + clip(a.thinking, 1000))
    if (typeof a.correct === 'boolean') lines.push(`    graded: ${a.correct ? 'correct' : 'incorrect'}` + (typeof a.confidence === 'number' ? ` (confidence ${a.confidence}%)` : ''))
    if (a.explanation) lines.push('    canonical explanation: ' + clip(a.explanation, 1600))
    if (a.committed) lines.push('    committed correct answer: ' + clip(a.committed, 1600))
    if (a.readingThinking) lines.push('    thinking while reading: ' + clip(a.readingThinking, 800))
  }
  return lines.join('\n')
}

const SYSTEM = [
  'You are the LearnHarness knowledge-graph extractor. From the learning evidence below, extract stable, reusable propositions the learner has worked with and the reasoning chains (derivations) that connect them.',
  'Rules:',
  '- Extract only content actually present or directly implied by the evidence. Never infer mastery, confidence, or personal traits.',
  '- A proposition is one self-contained declarative statement (not a question, task, or quiz option list). Keep it precise and atomic. Give a short name, a full statement, and useful aliases.',
  '- Prefer reusing an existing graph node when the same idea is present: set existingId to its exact id from the digest. If unsure, create a new local proposition.',
  '- A chain has premises = array of local proposition ids or existing graph ids, and a conclusion = one local or existing id. Only include chains that the evidence explicitly supports. No self-links, no cycles, no chains without premises.',
  '- At most 10 new propositions and 8 chains. It is fine to return empty arrays when there is no durable content yet.',
  '- Return ONLY valid JSON with this shape: {"propositions":[{"id":"p1","name":"...","statement":"...","aliases":["..."],"existingId":"n_... optional"}],"chains":[{"premises":["p1"],"conclusion":"p2"}]}. No markdown fences or commentary.',
].join('\n')

export function parseFindingsJson(raw: string): any {
  let t = raw.trim(); const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i); if (fence) t = fence[1].trim()
  try { return JSON.parse(t) } catch {}
  const start = t.indexOf('{'); const end = t.lastIndexOf('}'); if (start >= 0 && end > start) { try { return JSON.parse(t.slice(start, end + 1)) } catch {} }
  throw new Error('The extractor returned no parseable JSON findings.')
}

function sanitizeFindings(obj: any): any {
  if (!obj || typeof obj !== 'object') throw new Error('findings must be a JSON object')
  const propositions = (Array.isArray(obj.propositions) ? obj.propositions : []).map((p: any) => ({
    id: String(p.id ?? ''), name: text(p.name), statement: text(p.statement),
    ...(Array.isArray(p.aliases) ? { aliases: p.aliases.map((a: any) => String(a).trim()).filter(Boolean).slice(0, 24) } : {}),
    ...(text(p.existingId) ? { existingId: text(p.existingId) } : {}),
  })).filter((p: any) => p.id && p.statement)
  const validIds = new Set(propositions.map((p: any) => p.id))
  const chains = (Array.isArray(obj.chains) ? obj.chains : []).map((c: any) => ({ premises: Array.isArray(c.premises) ? c.premises.map((x: any) => String(x)).filter(Boolean) : [], conclusion: String(c.conclusion ?? '') })).filter((c: any) => c.premises.length > 0 && c.conclusion && c.conclusion !== '__none__')
  return { propositions, chains }
}

const inFlight = new Map<string, Promise<any>>()

export async function extractSession(ctx: any, sessionId: string, opts: any = {}): Promise<any> {
  const existing = inFlight.get(sessionId); if (existing) return existing
  const task = doExtract(ctx, sessionId, opts)
  inFlight.set(sessionId, task)
  try { return await task } finally { inFlight.delete(sessionId) }
}

async function doExtract(ctx: any, sessionId: string, opts: any): Promise<any> {
  const state = loadSession(sessionId); if (!state) throw new Error('session not found')
  const answered = state.questions.filter((q) => q.answer && !q.answer.dismissed).length
  if (answered === 0 && !state.probeAssessment) throw new Error('There is not enough learning evidence to extract a graph yet — complete at least one question or probe first.')
  const llm = ctx?.llm ?? ctx?.get?.('llm'); if (!llm || typeof llm.stream !== 'function') throw new Error('DSH LLM service is unavailable for graph extraction.')
  let agent = ctx?.agents?.get?.(sessionId) ?? ctx?.get?.('agents')?.get?.(sessionId)
  if (!agent && typeof ctx?.sessionController?.resolveAgent === 'function') { try { const r = await ctx.sessionController.resolveAgent(sessionId); agent = r?.agent } catch {} }
  let model: any = agent?.model?.current?.()
  if (!model && state.lastModel) model = state.lastModel
  if (!model?.provider || !model?.model) throw new Error('No model is available for graph extraction. Make sure the session has a selected model.')
  try { state.lastModel = { provider: model.provider, model: model.model, ...(model.reasoningEffort ? { reasoningEffort: model.reasoningEffort } : {}) }; saveSession(state) } catch {}
  const graph = loadGraph()
  const digest = sourceDigest(graph, undefined, 120)
  const prompt = [digest || 'The knowledge graph is currently empty.', '', '=== LEARNING EVIDENCE (latest) ===', evidenceTranscript(state)].join('\n')
  let raw = ''; let reason: any; let reasoningChars = 0
  const timeout = (typeof AbortSignal !== 'undefined' && typeof (AbortSignal as any).timeout === 'function') ? AbortSignal.timeout(90000) : undefined
  const signal = timeout && (AbortSignal as any).any ? (AbortSignal as any).any([timeout]) : undefined
  try {
    // Auxiliary calls deliberately use the model's default reasoning budget: inheriting the chat's 'high' setting can consume the whole token budget before any text arrives.
    for await (const chunk of llm.stream({ provider: model.provider, model: model.model, system: SYSTEM, messages: [{ role: 'user', content: [{ type: 'text', text: prompt }] }], temperature: 0.1, maxTokens: 12000, ...(signal ? { signal } : {}), purpose: 'learnharness-extract' })) {
      if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') raw += chunk.text; else if (chunk?.type === 'reasoning-delta' && typeof chunk.text === 'string') reasoningChars += chunk.text.length; else if (chunk?.type === 'finish') reason = chunk.reason
    }
  } catch (err: any) { throw new Error('Graph extraction model call failed: ' + String(err?.message ?? err)) }
  if (reason?.kind === 'error' || reason?.kind === 'aborted') throw new Error('Graph extraction model call failed: ' + String(reason?.failure?.message ?? reason.kind))
  if (!raw.trim()) throw new Error(`Graph extraction returned no text (finish: ${reason?.kind ?? 'none'}, reasoning chars: ${reasoningChars}).`)
  let findings: any
  try { findings = sanitizeFindings(parseFindingsJson(raw)) } catch (err) { console.error('[learnharness-dsh] extract parse failed; finish:', reason?.kind, 'reasoningChars:', reasoningChars, 'raw output (first 3000 chars):', raw.slice(0, 3000)); throw err }
  if (findings.propositions.length === 0 && findings.chains.length === 0) return { ok: true, summary: 'No durable propositions were found in the current evidence yet.', stats: { nodesAdded: 0, nodesLinked: 0, chainsAdded: 0, chainsLinked: 0, skippedChains: 0 } }
  const fresh = loadGraph()
  const label = state.title || (state.questions.find((q) => q.answer)?.question?.question ?? '').slice(0, 48) || `Learning session ${sessionId.slice(0, 8)}`
  const stats = mergeFindings(fresh, findings, { id: sessionId, label, kind: 'session' })
  state.extractedSeq = state.questions.filter((q) => q.answer).length; saveSession(state)
  return { ok: true, stats, summary: `Knowledge graph updated: ${stats.nodesAdded} new proposition(s), ${stats.nodesLinked} linked, ${stats.chainsAdded} new reasoning chain(s).` }
}

export function addManualFindings(body: any): any {
  if (!body || typeof body !== 'object') throw new Error('invalid findings payload')
  const input = body.findings && typeof body.findings === 'object' ? body.findings : body
  const findings = sanitizeFindings({ propositions: input.propositions ?? [], chains: input.chains ?? [] })
  if (findings.propositions.length === 0) throw new Error('At least one proposition with an id and non-empty statement is required.')
  const label = text(body.label) || text(body.title) || 'Manual findings'
  const sourceId = text(body.sourceId) || (text(body.filePath) ? notesSourceId(text(body.filePath)) : 'manual:' + label.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-').slice(0, 48))
  const kind = body.kind === 'notes' ? 'notes' : 'session'
  const stats = mergeFindings(loadGraph(), findings, { id: sourceId, label, kind, ...(text(body.filePath) ? { filePath: text(body.filePath) } : {}) })
  return { ok: true, stats, summary: `Knowledge graph updated: ${stats.nodesAdded} new proposition(s), ${stats.nodesLinked} linked, ${stats.chainsAdded} new reasoning chain(s).` }
}
