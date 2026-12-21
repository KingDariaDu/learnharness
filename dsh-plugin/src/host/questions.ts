import { randomUUID } from 'node:crypto'
import {
  askOptionProblems, buildAnswer, compactAnswerForModel, dismissedAnswer, explainInputProblems,
  parseOptionsIfString, questionDisplayOptions, quizInputProblems, resolveCorrect,
  type AnswerRequest, type QuestionData, type QuestionKind,
} from '../../../src/core/question-core.ts'
import { ensureSession, loadSession, saveSession, type PendingQuestion, type QuestionRecord, type SessionState, type Mode } from './store.ts'
import { runtime } from './runtime.ts'

export function questionKind(tool: string): QuestionKind {
  if (tool === 'quiz' || tool === 'probe') return 'quiz'
  if (tool === 'explain' || tool === 'recall') return 'explain'
  return 'ask'
}

export function publicQuestion(qd: QuestionData): any {
  return {
    id: qd.id, kind: qd.kind, ...(qd.questionType ? { questionType: qd.questionType } : {}),
    question: qd.question, ...(qd.context ? { context: qd.context } : {}), mode: qd.mode,
    options: qd.options, ...(qd.optionOrder ? { optionOrder: qd.optionOrder } : {}), createdAt: qd.createdAt,
  }
}

function parseRawOptions(raw: unknown): any[] | undefined {
  if (raw === undefined || raw === null) return undefined
  const coerced = typeof raw === 'string' ? parseOptionsIfString(raw) : raw
  if (coerced === undefined || coerced === null) return undefined
  if (!Array.isArray(coerced)) throw new Error('options must be a JSON array of {label, value?, description?} objects (or a JSON-encoded array)')
  for (const [i, opt] of coerced.entries()) {
    if (!opt || typeof opt !== 'object' || typeof opt.label !== 'string') throw new Error(`options[${i}] must be an object with a string label`)
    if (opt.value !== undefined && typeof opt.value !== 'string') throw new Error(`options[${i}].value must be a string when supplied`)
  }
  return coerced
}

/** Validate the model's authored tool arguments and freeze them into display-ready QuestionData. */
export function buildQuestion(tool: string, args: any, callId: string): QuestionData {
  const kind = questionKind(tool)
  const question = typeof args?.question === 'string' ? args.question.trim() : ''
  if (!question) throw new Error('question is required and must be a non-empty string')
  const context = typeof args?.details === 'string' && args.details.trim() ? args.details.trim() : undefined
  const multi = args?.multiSelect === true
  const raw = parseRawOptions(args?.options)
  const now = new Date().toISOString()
  if (kind === 'quiz') {
    if (!raw || raw.length < 2) throw new Error('A quiz needs options: a JSON array of at least two {label, value?} objects.')
    if (typeof args?.explanation !== 'string' || !args.explanation.trim()) throw new Error('explanation is required for a quiz — write why the correct answer is correct before committing correctAnswer.')
    const problems = quizInputProblems({ options: raw, correctAnswer: args.correctAnswer, multiSelect: multi })
    if (problems.length) throw new Error(problems.join('\n'))
    const display = questionDisplayOptions(raw, 'quiz', multi, callId)
    const resolved = resolveCorrect(args.correctAnswer, display.options)
    if (resolved.error || resolved.indices.length === 0) throw new Error(resolved.error || 'correctAnswer could not be resolved')
    return {
      id: randomUUID(), kind, ...(args.type === 'predict' || args.type === 'check' ? { questionType: args.type } : {}),
      question, ...(context ? { context } : {}), mode: multi ? 'multi-select' : 'single-select',
      options: display.options, ...(display.optionOrder ? { optionOrder: display.optionOrder } : {}),
      correctIndices: resolved.indices, explanation: args.explanation.trim(), createdAt: now,
    }
  }
  if (kind === 'explain') {
    const problems = explainInputProblems({ correctAnswer: typeof args?.correctAnswer === 'string' ? args.correctAnswer : '' })
    if (problems.length) throw new Error(problems.join('\n'))
    if (args.correctAnswer.trim().length === 0) throw new Error(problems.join('\n'))
    return {
      id: randomUUID(), kind, ...(args.type === 'predict' || args.type === 'check' ? { questionType: args.type } : {}),
      question, ...(context ? { context } : {}), mode: 'text', options: [],
      committedAnswer: args.correctAnswer.trim(), createdAt: now,
    }
  }
  if (raw && raw.length > 0) {
    if (raw.length < 2) throw new Error('options, when supplied, need at least two choices — or omit options for a free-form question.')
    const problems = askOptionProblems(raw)
    if (problems.length) throw new Error(problems.join('\n'))
  }
  const display = questionDisplayOptions(raw && raw.length ? raw : undefined, 'ask', multi, callId)
  return {
    id: randomUUID(), kind, question, ...(context ? { context } : {}),
    mode: display.options.length === 0 ? 'text' : (multi ? 'multi-select' : 'single-select'),
    options: display.options, ...(display.optionOrder ? { optionOrder: display.optionOrder } : {}), createdAt: now,
  }
}

export function questionRecordView(r: QuestionRecord): any {
  return {
    callId: r.callId, questionId: r.questionId, tool: r.tool, askedAt: r.askedAt,
    question: publicQuestion(r.question), ...(r.answer ? { answer: r.answer, answeredAt: r.answeredAt } : {}),
  }
}

export function pendingView(p: PendingQuestion | null | undefined): any {
  if (!p) return null
  return { callId: p.callId, tool: p.tool, questionId: p.questionId, askedAt: p.askedAt, question: publicQuestion(p.question) }
}

function abortError(message: string): Error {
  const err = new Error(message); err.name = 'AbortError'; return err
}

/** Persist a question and wait for the learner's submission. The answer is graded on the host. */
export async function poseQuestion(opts: { sessionId: string; tool: string; callId: string; args: any; signal?: AbortSignal; mode?: Mode }): Promise<any> {
  const { sessionId, tool, callId, signal } = opts
  const qd = buildQuestion(tool, opts.args, callId)
  const state = ensureSession(sessionId, opts.mode === 'practice' ? 'practice' : 'learn')
  const existing = state.pending
  if (existing) {
    if (runtime().waiters.has(existing.callId)) throw new Error('Another question from this session is already awaiting the learner. Wait for that answer instead of asking again.')
    const old = state.questions.find((q) => q.callId === existing.callId)
    if (old && !old.answer) {
      old.answer = dismissedAnswer(old.question.kind, old.question.question)
      old.answer.dismissed = true
      old.answer.tool = old.tool
      old.answeredAt = new Date().toISOString()
    }
    state.pending = null
  }
  const askedAt = new Date().toISOString()
  state.questions.push({ callId, questionId: qd.id, tool, question: qd, askedAt })
  state.pending = { callId, tool, questionId: qd.id, question: qd, askedAt }
  saveSession(state)

  return await new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(abortError('The learner did not answer before this turn was cancelled.')); return }
    const waiter = { sessionId, callId, questionId: qd.id, resolve, reject } as any
    const onAbort = () => {
      runtime().waiters.delete(callId)
      waiter.cleanup?.()
      reject(abortError('The learner did not answer before this turn was cancelled.'))
    }
    waiter.cleanup = () => signal?.removeEventListener('abort', onAbort)
    runtime().waiters.set(callId, waiter)
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

export function answerRelayText(record: QuestionRecord): string {
  const compact = record.answer?.dismissed ? { kind: record.answer.kind, dismissed: true } : compactAnswerForModel(record.answer)
  return [
    `[LearnHarness] The learner answered the pending ${record.tool} question (call ${record.callId}).`,
    `Answer record: ${JSON.stringify(compact)}`,
    record.tool === 'recall' || record.tool === 'explain'
      ? 'Grade their explanation strictly against your committed answer, then continue the lesson.'
      : 'Continue from this answer according to your teaching / practice instructions.',
  ].join('\n')
}

export interface SubmitAnswerResult { ok: boolean; error?: string; answer?: any; woken?: boolean }

/** Single host-owned mutation path for answers. Used by the HTTP route and by tests. */
export async function submitAnswer(sessionId: string, callId: string, req: AnswerRequest & { dismissed?: boolean }): Promise<SubmitAnswerResult> {
  const state = loadSession(sessionId)
  if (!state) return { ok: false, error: 'session not found' }
  const pending = state.pending
  if (!pending) return { ok: false, error: 'there is no pending question for this session' }
  if (callId && pending.callId !== callId) return { ok: false, error: 'this question is no longer pending' }
  const qd: QuestionData = pending.question
  let answer: any
  if (req?.dismissed === true) {
    answer = dismissedAnswer(qd.kind, qd.question)
    answer.dismissed = true
    answer.tool = pending.tool
  } else {
    if (!req || typeof req !== 'object') return { ok: false, error: 'invalid answer payload' }
    const r: AnswerRequest = {}
    if (req.dontKnow === true) r.dontKnow = true
    if (Array.isArray(req.values)) r.values = req.values.filter((v): v is string => typeof v === 'string')
    if (typeof req.other === 'string') r.other = req.other
    if (typeof req.text === 'string') r.text = req.text
    if (typeof req.thinking === 'string') r.thinking = req.thinking
    if (typeof req.readingThinking === 'string') r.readingThinking = req.readingThinking
    if (typeof req.confidence === 'number' && Number.isFinite(req.confidence)) r.confidence = req.confidence
    if (qd.kind === 'quiz' && !r.dontKnow) {
      const values = [...new Set(r.values ?? [])]
      if (values.length === 0) return { ok: false, error: 'select an answer (or choose I do not know)' }
      if (qd.mode === 'single-select' && values.length !== 1) return { ok: false, error: 'this question accepts exactly one option' }
      const known = new Set(qd.options.map((o) => o.value))
      if (values.some((v) => !known.has(v))) return { ok: false, error: 'selected value does not belong to this question' }
      r.values = values
    }
    if (qd.kind === 'explain' && !r.dontKnow && !r.text?.trim()) return { ok: false, error: 'write your explanation (or choose I do not know)' }
    if (qd.kind === 'ask' && !r.dontKnow) {
      if (qd.mode === 'text' ? !r.text?.trim() : ((r.values?.length ?? 0) === 0 && !r.other?.trim())) return { ok: false, error: 'please enter or choose an answer' }
    }
    try { answer = buildAnswer(qd, r, pending.tool) } catch (err: any) { return { ok: false, error: String(err?.message ?? err) } }
  }
  const record = state.questions.find((q) => q.callId === pending.callId)
  if (!record) return { ok: false, error: 'pending question record is missing' }
  record.answer = answer
  record.answeredAt = answer.answeredAt
  state.pending = null
  saveSession(state)

  const waiter = runtime().waiters.get(pending.callId)
  if (waiter) {
    runtime().waiters.delete(pending.callId)
    waiter.cleanup?.()
    waiter.resolve(answer)
    return { ok: true, answer, woken: false }
  }
  let woken = false
  try {
    const wake = runtime().wake
    if (wake) {
      woken = await wake(sessionId, answerRelayText({ ...record, answer }))
      runtime().lastWake = { sessionId, at: new Date().toISOString(), ok: woken }
    }
  } catch (err: any) {
    runtime().lastWake = { sessionId, at: new Date().toISOString(), ok: false, error: String(err?.message ?? err) }
  }
  return { ok: true, answer, woken }
}

export function sessionQuestionViews(state: SessionState): any {
  return { pending: pendingView(state.pending), questions: state.questions.map(questionRecordView) }
}
