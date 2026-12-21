/** Pure per-session answer status classification shared by history surfaces. */
import type { QuestionRecord } from './types'

export type AnswerStatusKey = 'pending' | 'unanswered' | 'correct' | 'wrong' | 'dont-know' | 'skipped' | 'ungraded'
export type AnswerStatusTone = 'neutral' | 'info' | 'success' | 'error' | 'warn'
export interface AnswerStatus { key: AnswerStatusKey; label: string; tone: AnswerStatusTone }
export type AnswerFilter = 'all' | AnswerStatusKey
export type AnswerStatusCounts = Record<AnswerStatusKey, number> & { all: number }

/** Display order also puts what needs attention first. */
export const ANSWER_STATUS_ORDER: readonly AnswerStatusKey[] = ['pending', 'correct', 'wrong', 'dont-know', 'skipped', 'ungraded', 'unanswered']

const STATUS: Record<AnswerStatusKey, AnswerStatus> = {
  pending: { key: 'pending', label: '待作答', tone: 'info' },
  unanswered: { key: 'unanswered', label: '未作答', tone: 'neutral' },
  correct: { key: 'correct', label: '正确', tone: 'success' },
  wrong: { key: 'wrong', label: '错误', tone: 'error' },
  'dont-know': { key: 'dont-know', label: '我不知道', tone: 'warn' },
  skipped: { key: 'skipped', label: '已跳过', tone: 'neutral' },
  ungraded: { key: 'ungraded', label: '未评分', tone: 'neutral' },
}
export const ANSWER_STATUS_META = STATUS

export function answerStatus(record: QuestionRecord, pendingCallId?: string | null): AnswerStatus {
  const answer = record && record.answer
  if (!answer) {
    return pendingCallId && record && record.callId === pendingCallId ? STATUS.pending : STATUS.unanswered
  }
  if (answer.dismissed) return STATUS.skipped
  if (answer.dontKnow) return STATUS['dont-know']
  if (answer.correct === true) return STATUS.correct
  if (answer.correct === false) return STATUS.wrong
  return STATUS.ungraded
}

export function summarizeAnswers(records: readonly QuestionRecord[], pendingCallId?: string | null): AnswerStatusCounts {
  const counts: AnswerStatusCounts = { all: 0, pending: 0, unanswered: 0, correct: 0, wrong: 0, 'dont-know': 0, skipped: 0, ungraded: 0 }
  for (const record of Array.isArray(records) ? records : []) {
    counts.all++
    counts[answerStatus(record, pendingCallId).key]++
  }
  return counts
}

export function filterAnswerRecords(records: readonly QuestionRecord[], filter: AnswerFilter, pendingCallId?: string | null): QuestionRecord[] {
  const list = Array.isArray(records) ? records : []
  return filter === 'all' ? list.slice() : list.filter((record) => answerStatus(record, pendingCallId).key === filter)
}
