/** Pending-question card for the inline composer dock or the answer sidebar. */
import { React, h } from './runtime'
import type { CSSProperties } from 'react'
import { errorMessage, submitAnswer } from './api'
import { useSessionState } from './state-store'
import type { AnswerRecord, PendingQuestion, PublicQuestion } from './types'
import { QuestionForm, QuestionPrompt } from './AnswerForm'
import type { AnswerPayload } from './AnswerForm'
import { AnswerReveal } from './AnswerReveal'
import { Badge, Button, T, kindLabel } from './ui'

interface DockResult { callId: string; tool: string; question: PublicQuestion; answer: AnswerRecord }

const inlineDockCard: CSSProperties = {
  boxSizing: 'border-box',
  // DSH's conversation.input.dock is a full-width, in-flow column above the
  // composer. Match the composer card's horizontal geometry so the question
  // reads as part of the input area instead of a floating panel.
  width: 'calc(100% - var(--dsh-composer-side-clearance, 16px) - var(--dsh-composer-side-clearance, 16px))',
  maxWidth: 'var(--dsh-composer-card-max-width, 912px)',
  margin: '0 auto', alignSelf: 'center', flex: 'none',
  // Keep the card inside short DSH windows: it scrolls internally instead of
  // growing upward behind the conversation header. Leave the header, some
  // transcript, and the composer seat (about 280px) room in the viewport.
  maxHeight: 'clamp(180px, calc(100vh - 280px), 700px)',
  overflowY: 'auto', overscrollBehavior: 'contain',
  border: '1px solid ' + T.border, borderRadius: 12,
  background: T.card, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0,
}

const sidebarDockCard: CSSProperties = {
  boxSizing: 'border-box', width: '100%', flex: 'none',
  border: '1px solid ' + T.border, borderRadius: 12,
  background: T.card, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0,
}

function dockAttrs(mode: 'pending' | 'result'): any {
  return { 'data-lh-answer-dock': mode }
}

function synthesizeAnswer(question: PublicQuestion, payload: AnswerPayload): AnswerRecord {
  const options = Array.isArray(question.options) ? question.options : []
  const answers = (Array.isArray(payload.values) ? payload.values : []).map((value) => {
    const index = options.findIndex((option) => (typeof option.value === 'string' && option.value ? option.value : option.label) === value)
    return index >= 0 ? { label: options[index].label, value, index: index + 1 } : null
  }).filter((item): item is { label: string; value: string; index: number } => item !== null)
  return {
    kind: question.kind || 'ask',
    questionText: typeof question.question === 'string' ? question.question : '',
    options: options.map((option, i) => ({ index: i + 1, label: typeof option.label === 'string' ? option.label : String(option.value ?? '') })),
    dontKnow: payload.dontKnow === true,
    answers,
    ...(payload.other ? { other: payload.other } : {}),
    ...(payload.text ? { text: payload.text } : {}),
    ...(payload.thinking ? { thinking: payload.thinking } : {}),
    ...(payload.confidence !== undefined ? { confidence: payload.confidence } : {}),
    ...(payload.dismissed ? { dismissed: true } : {}),
    answeredAt: new Date().toISOString(),
  }
}

export function LearnHarnessDock(props: { sessionId?: string; surface?: 'inline' | 'sidebar' }) {
  const sessionId = typeof props.sessionId === 'string' ? props.sessionId : ''
  const { snapshot, store } = useSessionState(sessionId)
  const state = snapshot.state
  const pending: PendingQuestion | null = state && state.pending && typeof state.pending === 'object' ? state.pending : null
  const pendingCallId = pending && typeof pending.callId === 'string' ? pending.callId : ''
  const [result, setResult] = React.useState<DockResult | null>(null)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const alive = React.useRef(true)

  React.useEffect(() => {
    alive.current = true
    return () => { alive.current = false }
  }, [])

  React.useEffect(() => {
    setError(null)
    if (!pendingCallId) return
    setResult((previous) => (previous && previous.callId !== pendingCallId ? null : previous))
  }, [pendingCallId])

  async function send(payload: AnswerPayload): Promise<void> {
    if (!sessionId || !pending || submitting || !pendingCallId) return
    const callId = pendingCallId
    const question = pending.question
    const tool = typeof pending.tool === 'string' ? pending.tool : ''
    setSubmitting(true)
    setError(null)
    try {
      const response = await submitAnswer(sessionId, { callId, ...payload })
      let answer: AnswerRecord = response.answer ?? synthesizeAnswer(question, payload)
      if (!alive.current) return
      setResult({ callId, tool, question, answer })
      if (store) {
        await store.refresh()
        const record = store.getSnapshot().state?.questions?.find((item) => item.callId === callId)
        if (record && record.answer && alive.current) {
          const fresh = record.answer
          setResult((previous) => (previous && previous.callId === callId ? { ...previous, answer: fresh } : previous))
        }
      }
    } catch (caught) {
      if (alive.current) setError(errorMessage(caught))
    } finally {
      if (alive.current) setSubmitting(false)
    }
  }

  if (!sessionId) return null

  // The host defaults to the sidebar placement. Each surface renders only when
  // it owns the answer area, so the form never appears twice in one session.
  const placement: 'sidebar' | 'inline' = state?.settings?.answerPlacement === 'inline' ? 'inline' : 'sidebar'
  const surface: 'sidebar' | 'inline' = props.surface === 'sidebar' ? 'sidebar' : 'inline'
  if (state && placement !== surface) return null
  const cardStyle = surface === 'sidebar' ? sidebarDockCard : inlineDockCard

  if (result && (!pending || pendingCallId === result.callId)) {
    const resultQuestion: PublicQuestion = result.question && typeof result.question === 'object'
      ? result.question
      : { id: '', kind: 'ask', question: '', mode: 'text', options: [] }
    const skipped = result.answer && result.answer.dismissed === true
    return h('div', Object.assign({ style: cardStyle, 'aria-busy': submitting }, dockAttrs('result')),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 } },
        h(Badge, { tone: skipped ? 'neutral' : 'success' }, skipped ? '已跳过' : '已提交'),
        h(Badge, { tone: 'neutral' }, kindLabel(result.tool, resultQuestion.kind)),
        h('span', { style: { marginLeft: 'auto' } },
          h(Button, { variant: 'ghost', onClick: () => setResult(null), style: { padding: '2px 8px', fontSize: 12 } }, '收起'),
        ),
      ),
      h(QuestionPrompt, { question: resultQuestion, compact: true }),
      h(AnswerReveal, { question: resultQuestion, answer: result.answer }),
    )
  }

  if (pending && pending.question) {
    return h('div', Object.assign({ style: cardStyle, 'aria-busy': submitting }, dockAttrs('pending')),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 } },
        h(Badge, { tone: 'info' }, '待作答'),
        h(Badge, { tone: 'neutral' }, kindLabel(pending.tool, pending.question.kind)),
        pending.question.questionType === 'predict' ? h(Badge, { tone: 'neutral' }, '预测') : null,
        pending.question.questionType === 'check' ? h(Badge, { tone: 'neutral' }, '检验') : null,
        submitting ? h('span', { role: 'status', style: { marginLeft: 'auto', fontSize: 12, color: T.text3 } }, '提交中…') : null,
      ),
      h(QuestionForm, {
        key: pendingCallId,
        pending,
        submitting,
        error,
        onSubmit: (payload: AnswerPayload) => { void send(payload) },
        onSkip: () => { void send({ dismissed: true }) },
        stickyActions: surface === 'inline',
      }),
    )
  }

  return null
}