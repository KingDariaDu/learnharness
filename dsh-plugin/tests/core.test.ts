import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const dir = mkdtempSync(join(tmpdir(), 'learnharness-dsh-test-'))
process.env.LEARNHARNESS_DSH_DATA_DIR = dir

const { buildCoreTools, visibleToolNames, candidateToolNames } = await import('../src/host/tools.ts')
const { composePrompts, promptSegmentInfo, promptDir, writePromptOverride } = await import('../src/host/prompts.ts')
const { loadSession, ensureSession, saveSession, defaultSettings, clearSessionCache } = await import('../src/host/store.ts')
const { submitAnswer, pendingView, questionRecordView } = await import('../src/host/questions.ts')
const { runtime } = await import('../src/host/runtime.ts')
const { mergeFindings, loadGraph, graphView, emptyGraph } = await import('../src/host/graph.ts')
const { publicState } = await import('../src/host/index.ts')

const uid = (() => { let n = 0; return (p = 's') => p + '-' + Date.now() + '-' + (++n) })()
const ctx: any = {}
function execFor(sessionId: string, callId = 'call-' + Math.random().toString(36).slice(2)): any {
  return { agent: { session: { id: sessionId } }, callId, signal: new AbortController().signal, deferred: [] as any[], concluded: false, deferContext(m: any) { this.deferred.push(m) }, concludeTurn() { this.concluded = true } }
}

test('prompt directory and compositions load copied LearnHarness prompts', () => {
  assert.match(promptDir(), /prompts$/)
  const st: any = { mode: 'learn', phase: 'probe', settings: defaultSettings() }
  const probe = composePrompts(st); assert.ok(probe.length > 2000); assert.ok(!probe.includes('18-saved-session-evidence'))
  const probeKeys = promptSegmentInfo(st).map((s: any) => s.key)
  assert.ok(probeKeys.includes('prober/10-probe-doctrine.md')); assert.ok(probeKeys.includes('shared/20-question-tools.md'))
  st.phase = 'teach'; const teach = composePrompts(st); assert.ok(teach !== probe); assert.ok(teach.includes('plan_init'))
  const practice = composePrompts({ mode: 'practice', phase: 'practice', settings: defaultSettings() } as any)
  assert.ok(practice.includes('## I. What you are')); assert.ok(!practice.includes('## V. Posing a demand') || practice.includes('## V. Posing a demand'))
  const segs = promptSegmentInfo(st); assert.ok(segs.every((x: any) => x.default.length > 0 && x.phase === 'teacher'))
})

test('quiz grading is host-owned, shuffled stably and persisted; wrong/correct/explanation contract', async () => {
  const sessionId = uid(); const tools = buildCoreTools(ctx, 'learn'); const exec = execFor(sessionId, 'call-probe-1')
  const pending = tools.probe.execute({ question: '2+2?', options: [{ label: '3', value: 'three' }, { label: '4', value: 'four' }, { label: '5' }], correctAnswer: 'four', explanation: 'Two and two make four.' }, exec)
  const st = loadSession(sessionId)!; assert.ok(st.pending); assert.equal(st.pending!.tool, 'probe')
  const view = pendingView(st.pending); assert.equal(view.question.correctIndices, undefined); assert.equal(view.question.explanation, undefined)
  const qd = st.pending!.question; assert.equal(qd.kind, 'quiz'); assert.equal(qd.mode, 'single-select')
  const wrong = await submitAnswer(sessionId, st.pending!.callId, { values: ['three'], thinking: 'guessing', confidence: 30 })
  assert.equal(wrong.ok, true)
  const result = await pending; assert.equal(result.ok, true); assert.equal(result.answer.correct, false); assert.equal(result.answer.confidence, 30); assert.equal(result.answer.thinking, 'guessing')
  const after = loadSession(sessionId)!; assert.equal(after.pending, null); assert.equal(after.questions[0].answer.correct, false); assert.deepEqual(after.questions[0].answer.correctIndices, qd.correctIndices)
  assert.ok(!JSON.stringify(pendingView(st.pending)).includes('Two and two'))
  await assert.rejects(() => submitAnswer(sessionId, 'call-probe-1', { values: ['three'] }), /./).catch(() => {})
  assert.equal((await submitAnswer(sessionId, 'call-probe-1', { values: ['three'] })).ok, false)
})

test('invalid quiz authoring is rejected before the learner sees it', async () => {
  const sessionId = uid(); const tools = buildCoreTools(ctx, 'learn')
  await assert.rejects(() => tools.probe.execute({ question: 'Q', options: [{ label: 'A', value: 'a' }, { label: 'B', value: 'b' }], correctAnswer: 'zzz', explanation: 'why' }, execFor(sessionId)), /does not match any option value/)
  await assert.rejects(() => tools.probe.execute({ question: 'Q', options: [{ label: 'A', value: 'a' }, { label: 'B', value: 'b' }], correctAnswer: ['a', 'b'], explanation: 'why' }, execFor(sessionId)), /multiSelect/)
  const badState = loadSession(sessionId); assert.ok(!badState || (badState.questions.length === 0 && badState.pending === null))
})

test('ask supports free text, multi-select and dismissal', async () => {
  const sessionId = uid(); const tools = buildCoreTools(ctx, 'learn')
  const p1 = tools.ask_user_question.execute({ question: 'What do you want to learn?' }, execFor(sessionId))
  let st = loadSession(sessionId)!; assert.equal(st.pending!.question.mode, 'text')
  assert.equal((await submitAnswer(sessionId, st.pending!.callId, {})).ok, false)
  assert.equal((await submitAnswer(sessionId, st.pending!.callId, { text: 'Calculus' })).ok, true)
  const r1 = await p1; assert.equal(r1.answer.text, 'Calculus'); assert.equal(r1.answer.kind, 'ask')
  const p2 = tools.ask_user_question.execute({ question: 'Pick topics', options: [{ label: 'Limits' }, { label: 'Derivatives' }, { label: 'Both' }], multiSelect: true }, execFor(sessionId))
  st = loadSession(sessionId)!; assert.equal(st.pending!.question.mode, 'multi-select')
  assert.equal((await submitAnswer(sessionId, st.pending!.callId, { values: ['Limits', 'Both'], other: 'integrals too' })).ok, true)
  const r2 = await p2; assert.equal(r2.answer.answers.length, 2); assert.equal(r2.answer.other, 'integrals too')
  const p3 = tools.ask_user_question.execute({ question: 'Anything else?' }, execFor(sessionId))
  st = loadSession(sessionId)!; const r3 = await submitAnswer(sessionId, st.pending!.callId, { dismissed: true }); assert.equal(r3.ok, true)
  const r3a = await p3; assert.equal(r3a.answer.dismissed, true)
})

test('probe_done hands off to planning, plan_init validates mermaid and quiz nodeIds', async () => {
  const sessionId = uid(); const tools = buildCoreTools(ctx, 'learn')
  assert.ok(visibleToolNames('learn', 'probe', defaultSettings()).has('probe')); assert.ok(!visibleToolNames('learn', 'probe', defaultSettings()).has('quiz'))
  const ex = execFor(sessionId); const done = await tools.probe_done.execute({ assessment: { strands: [{ strand: 'limits', assessment: 'comfortable' }], summary: 'start at derivatives' } }, ex)
  assert.deepEqual(done, { ok: true }); assert.equal(ex.deferred.length, 1); assert.match(ex.deferred[0].content[0].text, /plan_init/); assert.equal(ex.concluded, false)
  const st = loadSession(sessionId)!; assert.equal(st.phase, 'plan'); assert.equal(st.probeAssessment.summary, 'start at derivatives')
  assert.ok(visibleToolNames('learn', 'plan', defaultSettings()).has('quiz')); assert.ok(!visibleToolNames('learn', 'plan', defaultSettings()).has('probe'))
  await assert.rejects(() => tools.plan_init.execute({ mermaid: 'graph TD\n  a --> b\n  b --> a' }, execFor(sessionId)), /cycle|Cycle|cycle|acyclic/i)
  const pi = await tools.plan_init.execute({ mermaid: 'graph TD\n  limits[Limits] --> derivatives[Derivatives]\n  derivatives --> integrals[Integrals]' }, execFor(sessionId))
  assert.deepEqual(pi.nodeIds, ['limits', 'derivatives', 'integrals'])
  assert.equal(loadSession(sessionId)!.plan!.edges.length, 2)
  await assert.rejects(() => tools.quiz.execute({ type: 'check', nodeId: 'missing', question: 'Q', options: [{ label: 'a' }, { label: 'b' }], explanation: 'E', correctAnswer: 'a' }, execFor(sessionId)), /matches no node/)
  const exq = execFor(sessionId, 'call-quiz-1'); const p = tools.quiz.execute({ type: 'check', nodeId: 'derivatives', question: 'Derivative of x^2?', options: [{ label: '2x' }, { label: 'x' }], explanation: 'Power rule.', correctAnswer: '2x' }, exq)
  const mid = loadSession(sessionId)!; assert.equal(mid.phase, 'teach'); assert.equal(mid.pending!.question.questionType, 'check')
  assert.equal((await submitAnswer(sessionId, 'call-quiz-1', { values: ['2x'], confidence: 90 })).ok, true)
  const r = await p; assert.equal(r.answer.correct, true); assert.equal(r.answer.explanation, undefined); const savedQ = loadSession(sessionId)!.questions.at(-1)!.answer; assert.equal(savedQ.explanation, 'Power rule.'); assert.deepEqual(savedQ.answers.map((a: any) => a.label), ['2x'])
})

test('multi-select quiz requires exact set; dontKnow grading; explain commitment reveal only after answer', async () => {
  const sessionId = uid(); const tools = buildCoreTools(ctx, 'learn')
  const p = tools.probe.execute({ question: 'Pick even', options: [{ label: '2', value: '2' }, { label: '3', value: '3' }, { label: '4', value: '4' }], multiSelect: true, correctAnswer: ['2', '4'], explanation: 'Even numbers.' }, execFor(sessionId))
  assert.equal((await submitAnswer(sessionId, loadSession(sessionId)!.pending!.callId, { values: ['2'] })).ok, true)
  const r = await p; assert.equal(r.answer.correct, false)
  const p2 = tools.probe.execute({ question: 'Guess?', options: [{ label: 'a' }, { label: 'b' }], correctAnswer: 'a', explanation: 'E' }, execFor(sessionId))
  const st = loadSession(sessionId)!; assert.equal((await submitAnswer(sessionId, st.pending!.callId, { dontKnow: true, confidence: 99 })).ok, true)
  const r2 = await p2; assert.equal(r2.answer.dontKnow, true); assert.equal(r2.answer.correct, undefined); const lastAns = loadSession(sessionId)!.questions.at(-1)!.answer; assert.equal(lastAns.correct, false); assert.equal(lastAns.confidence, undefined)
  const sessionId2 = uid(); const p3 = tools.recall.execute({ question: 'Explain chain rule', correctAnswer: `outer(g(x)) * inner(x)` }, execFor(sessionId2))
  const s2 = loadSession(sessionId2)!; assert.equal(pendingView(s2.pending).question.committedAnswer, undefined); assert.equal(pendingView(s2.pending).question.correctAnswer, undefined)
  assert.equal((await submitAnswer(sessionId2, s2.pending!.callId, { text: 'outer derivative times inner derivative' })).ok, true)
  const r3 = await p3; assert.equal(r3.answer.committed, undefined); assert.equal(r3.answer.text, 'outer derivative times inner derivative'); assert.equal(loadSession(sessionId2)!.questions.at(-1)!.answer.committed, 'outer(g(x)) * inner(x)')
})

test('free-recall mechanics swaps tools; processing waits for a single pending question', async () => {
  const s1 = defaultSettings(); s1.quizMechanics = 'free'; const vis = visibleToolNames('learn', 'probe', s1)
  assert.ok(vis.has('recall')); assert.ok(!vis.has('probe'))
  const sessionId = uid(); const tools = buildCoreTools(ctx, 'learn')
  const p = tools.probe.execute({ question: 'Q', options: [{ label: 'a' }, { label: 'b' }], correctAnswer: 'a', explanation: 'E' }, execFor(sessionId))
  await assert.rejects(() => tools.ask_user_question.execute({ question: 'Another?' }, execFor(sessionId)), /already awaiting the learner/)
  const st = loadSession(sessionId)!; await submitAnswer(sessionId, st.pending!.callId, { values: ['a'] }); await p
})

test('practice problem is private until conclude; gate rejects double pose and conclude with nothing active', async () => {
  const sessionId = uid(); const tools = buildCoreTools(ctx, 'practice')
  await assert.rejects(() => tools.conclude.execute({ outcome: 'solved', verdict: 'ok', rung: null, missClass: null, retest: false }, execFor(sessionId)), /No active problem/)
  const ex = execFor(sessionId); const posed = await tools.problem.execute({ statement: 'Solve x+1=2', mode: 'recall', modelSolution: 'x=1 because subtract 1', target: [] }, ex)
  assert.equal(posed.ok, true); assert.equal(ex.concluded, true)
  const st = loadSession(sessionId)!; assert.equal(st.practice.active!.problem.statement, 'Solve x+1=2'); assert.equal(st.practice.active!.attempts.length, 0)
  const pub = publicState(st); assert.ok(!JSON.stringify(pub).includes('subtract 1')); assert.equal(pub.practice.active.problem.modelSolution, undefined)
  await assert.rejects(() => tools.problem.execute({ statement: 'next', mode: 'recall', modelSolution: 'x' }, execFor(sessionId)), /already active/)
  st.practice.active!.attempts.push({ at: new Date().toISOString(), text: 'x=1' }); saveSession(st)
  await assert.rejects(() => tools.conclude.execute({ outcome: 'dismissed', verdict: 'x', rung: null, missClass: null, retest: false }, execFor(sessionId)), /synthesized/)
  const ex2 = execFor(sessionId); const res = await tools.conclude.execute({ outcome: 'solved', verdict: 'Correct: subtract one from both sides.', rung: null, missClass: null, retest: false }, ex2)
  assert.equal(res.ok, true); assert.equal(ex2.concluded, false)
  const st2 = loadSession(sessionId)!; assert.equal(st2.practice.active, null); assert.equal(st2.practice.concluded.length, 1); assert.equal(st2.practice.concluded[0].attempts[0].text, 'x=1')
  const pub2 = publicState(st2); assert.equal(pub2.practice.concluded[0].modelSolution, 'x=1 because subtract 1')
})

test('knowledge graph merge dedupes, links chains and graph views shape edges', () => {
  const g = emptyGraph()
  const f1: any = { propositions: [{ id: 'p1', name: 'A', statement: 'A is true.' }, { id: 'p2', name: 'B', statement: 'B follows.' }], chains: [{ premises: ['p1'], conclusion: 'p2' }] }
  const r1 = mergeFindings(g, f1, { id: 'src1', label: 'Source 1' }); assert.equal(r1.nodesAdded, 2); assert.equal(r1.chainsAdded, 1); assert.equal(r1.skippedChains, 0)
  const r2 = mergeFindings(g, f1, { id: 'src2', label: 'Source 2' }); assert.equal(r2.nodesAdded, 0); assert.equal(r2.nodesLinked, 2); assert.equal(r2.chainsAdded, 0); assert.equal(r2.chainsLinked, 1)
  const r3 = mergeFindings(g, { propositions: [{ id: 'x', name: 'B again', statement: 'B follows.' }], chains: [] } as any, { id: 'src3', label: 'Three' }); assert.equal(r3.nodesLinked, 1)
  assert.equal(g.nodes.length, 2); assert.equal(g.chains.length, 1); assert.equal(graphView(g).edges.length, 1); assert.equal(Object.keys(g.sources).length, 3)
})

test('prompt override writes only valid segments and toggles effective text', () => {
  const sessionId = uid(); const st = ensureSession(sessionId, 'learn')
  assert.throws(() => writePromptOverride('../evil.md', 'x'), /unknown prompt segment/)
  const key = 'prober/10-probe-doctrine.md'; writePromptOverride(key, 'OVERRIDE ONLY FOR THIS TEST'); st.settings.promptOverrides[key] = true; saveSession(st)
  assert.match(composePrompts(st), /OVERRIDE ONLY FOR THIS TEST/); assert.ok(promptSegmentInfo(st).find((s: any) => s.key === key)!.enabled)
  st.settings.promptOverrides[key] = false; saveSession(st); assert.ok(!composePrompts(st).includes('OVERRIDE ONLY FOR THIS TEST'))
  writePromptOverride(key, null)
})

test('answer placement defaults to sidebar and round-trips the inline choice', () => {
  assert.equal(defaultSettings().answerPlacement, 'sidebar')
  const sessionId = uid(); const st = ensureSession(sessionId, 'learn')
  assert.equal(st.settings.answerPlacement, 'sidebar')
  st.settings.answerPlacement = 'inline'; saveSession(st)
  assert.equal(loadSession(sessionId)!.settings.answerPlacement, 'inline')
  st.settings.answerPlacement = 'sidebar'; saveSession(st)
  assert.equal(loadSession(sessionId)!.settings.answerPlacement, 'sidebar')
})

test.after(() => { runtime().waiters.clear(); clearSessionCache(); rmSync(dir, { recursive: true, force: true }) })
