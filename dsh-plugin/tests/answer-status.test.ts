import test from 'node:test'
import assert from 'node:assert/strict'
import { answerStatus, filterAnswerRecords, summarizeAnswers } from '../src/client/answer-status.ts'

const question = { id: 'q', kind: 'quiz', question: 'Q?', mode: 'single-select', options: [] }
function rec(callId: string, answer?: any): any { return { callId, questionId: 'q', tool: 'quiz', askedAt: '2026-12-21T00:00:00Z', question, ...(answer ? { answer, answeredAt: '2026-12-21T00:00:01Z' } : {}) } }
const status = (callId: string, answer?: any, pendingId?: string | null) => answerStatus(rec(callId, answer), pendingId).key

test('answerStatus distinguishes pending, unanswered, graded, skipped and ungraded records', () => {
  assert.equal(status('a', undefined, 'a'), 'pending')
  assert.equal(status('a', undefined, null), 'unanswered')
  assert.equal(status('a', undefined, 'other'), 'unanswered')
  assert.equal(status('a', { kind: 'quiz', correct: true }), 'correct')
  assert.equal(status('a', { kind: 'quiz', correct: false }), 'wrong')
  assert.equal(status('a', { kind: 'quiz', dontKnow: true, correct: false }), 'dont-know')
  assert.equal(status('a', { kind: 'ask', dismissed: true }), 'skipped')
  assert.equal(status('a', { kind: 'ask', answers: [{ index: 1, label: 'A' }] }), 'ungraded')
  assert.equal(status('answered', { kind: 'quiz', correct: true }, 'answered'), 'correct')
})

test('summaries and filters use the same status classification', () => {
  const records = [
    rec('pending'),
    rec('unanswered'),
    rec('ok', { kind: 'quiz', correct: true }),
    rec('bad', { kind: 'quiz', correct: false }),
    rec('unknown', { kind: 'quiz', dontKnow: true }),
    rec('skip', { kind: 'ask', dismissed: true }),
    rec('explain', { kind: 'explain', committed: 'my reasoning' }),
    rec('ok2', { kind: 'quiz', correct: true }),
  ]
  assert.deepEqual(summarizeAnswers(records, 'pending'), { all: 8, pending: 1, unanswered: 1, correct: 2, wrong: 1, 'dont-know': 1, skipped: 1, ungraded: 1 })
  assert.deepEqual(filterAnswerRecords(records, 'correct', 'pending').map((r) => r.callId), ['ok', 'ok2'])
  assert.deepEqual(filterAnswerRecords(records, 'pending', 'pending').map((r) => r.callId), ['pending'])
  assert.deepEqual(filterAnswerRecords(records, 'all', 'pending').map((r) => r.callId), records.map((r) => r.callId))
  assert.notEqual(filterAnswerRecords(records, 'all') as any, records)
})

test('empty and malformed input summarize safely', () => {
  const empty = summarizeAnswers([], null)
  assert.equal(empty.all, 0)
  assert.equal(empty.correct, 0)
  assert.deepEqual(filterAnswerRecords(null as any, 'all', null), [])
})
