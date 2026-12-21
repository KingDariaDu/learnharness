/** Verdicts, graded-answer reveals, and the answer-history list. */
import { React, h } from './runtime'
import type { CSSProperties, ReactNode } from 'react'
import type { AnswerRecord, PublicQuestion, QuestionRecord } from './types'
import { Badge, T, formatClock, kindLabel, optionLetter, timeValue } from './ui'
import type { Tone } from './ui'
import { QuestionPrompt } from './AnswerForm'

export interface Verdict {
  label: string
  tone: Tone
}

export function verdictOf(answer: AnswerRecord | undefined | null): Verdict {
  if (!answer) return { label: '未作答', tone: 'neutral' }
  if (answer.dismissed) return { label: '已跳过', tone: 'neutral' }
  if (answer.dontKnow) return { label: '我不知道', tone: 'warn' }
  if (answer.correct === true) return { label: '正确', tone: 'success' }
  if (answer.correct === false) return { label: '错误', tone: 'error' }
  return { label: '未评分', tone: 'neutral' }
}

function LabeledText(props: { label: string; text: string; accent?: boolean }) {
  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 } },
    h('div', { style: { fontSize: 11.5, fontWeight: 600, color: T.text2 } }, props.label),
    h('div', {
      style: {
        whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: 13, lineHeight: 1.6, color: T.text,
        padding: '8px 10px', borderRadius: 8, background: props.accent ? T.codeBg : T.base,
        border: '1px solid ' + T.borderSoft, maxHeight: 320, overflow: 'auto',
      },
    }, props.text),
  )
}

export function AnswerReveal(props: { question: PublicQuestion; answer: AnswerRecord }) {
  const { question, answer } = props
  const verdict = verdictOf(answer)
  const kind = typeof answer.kind === 'string' && answer.kind ? answer.kind : (question.kind || 'ask')
  const answers = Array.isArray(answer.answers) ? answer.answers : []
  const optionList: Array<{ index: number; label: string }> = Array.isArray(answer.options) && answer.options.length > 0
    ? answer.options.map((option, i) => ({
        index: typeof option.index === 'number' && option.index > 0 ? option.index : i + 1,
        label: typeof option.label === 'string' ? option.label : String(option.label ?? ''),
      }))
    : Array.isArray(question.options)
      ? question.options.map((option, i) => ({ index: i + 1, label: String(option.label ?? option.value ?? '') }))
      : []
  const correctIndices = Array.isArray(answer.correctIndices) ? answer.correctIndices : null
  const selectedIndices = new Set(answers.map((item) => item.index).filter((index) => typeof index === 'number'))
  const selectedLines = answers.map((item, i) => {
    const index = typeof item.index === 'number' && item.index > 0 ? item.index : i + 1
    const label = typeof item.label === 'string' && item.label ? item.label : (typeof item.value === 'string' ? item.value : '（选项）')
    return { index, label }
  })
  const confidence = typeof answer.confidence === 'number' && Number.isFinite(answer.confidence) ? Math.round(answer.confidence) : null
  const blocks: ReactNode[] = []

  blocks.push(h('div', { key: 'head', style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 } },
    h(Badge, { tone: verdict.tone }, verdict.label),
    confidence !== null ? h(Badge, { tone: 'neutral' }, '信心 ' + confidence + '%') : null,
    answer.questionType === 'predict' ? h(Badge, { tone: 'neutral' }, '预测') : null,
    answer.questionType === 'check' ? h(Badge, { tone: 'neutral' }, '检验') : null,
    answer.answeredAt ? h('span', { style: { marginLeft: 'auto', fontSize: 11.5, color: T.text3 } }, formatClock(answer.answeredAt)) : null,
  ))

  if (kind === 'quiz' && optionList.length > 0 && correctIndices !== null) {
    const correctSet = new Set(correctIndices)
    blocks.push(h('div', { key: 'options', style: { display: 'flex', flexDirection: 'column', gap: 5 } },
      optionList.map((option) => {
        const isCorrect = correctSet.has(option.index)
        const isSelected = selectedIndices.has(option.index)
        const rowStyle: CSSProperties = {
          display: 'flex', alignItems: 'flex-start', gap: 8, padding: '6px 9px', borderRadius: 8, minWidth: 0,
          border: '1px solid ' + (isCorrect ? T.success : isSelected ? T.error : T.borderSoft),
          background: isCorrect ? T.successBg : isSelected ? T.errorBg : T.bg,
        }
        return h('div', { key: option.index, style: rowStyle },
          h('span', { style: { flex: '0 0 auto', fontWeight: 650, fontSize: 12.5, color: T.text2, minWidth: 14 } }, optionLetter(option.index)),
          h('span', { style: { flex: '1 1 auto', minWidth: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: 13, lineHeight: 1.5, color: T.text } }, option.label),
          isSelected ? h(Badge, { key: 's', tone: isCorrect ? 'success' : 'error' }, isCorrect ? '你的选择 ✓' : '你的选择') : null,
          isCorrect && !isSelected ? h(Badge, { key: 'c', tone: 'success' }, '正确答案') : null,
        )
      }),
    ))
  } else if (selectedLines.length > 0) {
    blocks.push(h('div', { key: 'selection', style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
      selectedLines.map((line, i) => h('span', {
        key: i,
        style: {
          display: 'inline-flex', alignItems: 'flex-start', gap: 4, padding: '4px 8px', borderRadius: 8,
          background: T.base, border: '1px solid ' + T.borderSoft, fontSize: 12.5, lineHeight: 1.5,
          color: T.text, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxWidth: '100%',
        },
      }, optionLetter(line.index) + '. ' + line.label)),
    ))
  }

  if (typeof answer.other === 'string' && answer.other) {
    blocks.push(h(LabeledText, { key: 'other', label: 'Other 回答', text: answer.other }))
  }
  if (typeof answer.text === 'string' && answer.text) {
    blocks.push(h(LabeledText, { key: 'text', label: kind === 'explain' ? '我的解释' : '我的回答', text: answer.text }))
  }
  if (answer.dismissed) {
    blocks.push(h('div', { key: 'dismissed', style: { fontSize: 12.5, color: T.text2 } }, '已跳过本题，没有提交作答。'))
  } else if (answer.dontKnow) {
    blocks.push(h('div', { key: 'dontknow', style: { fontSize: 12.5, color: T.text2 } }, '我选择了“我不知道”，没有给出答案。'))
  }
  if (typeof answer.committed === 'string' && answer.committed.trim()) {
    blocks.push(h(LabeledText, { key: 'committed', label: '参考答案', text: answer.committed, accent: true }))
  }
  if (typeof answer.explanation === 'string' && answer.explanation.trim()) {
    blocks.push(h(LabeledText, { key: 'explanation', label: '解析', text: answer.explanation, accent: true }))
  }
  const thinking = typeof answer.thinking === 'string' && answer.thinking
    ? answer.thinking
    : (typeof answer.note === 'string' && answer.note ? answer.note : '')
  if (thinking) blocks.push(h(LabeledText, { key: 'thinking', label: '我的思路', text: thinking }))
  if (typeof answer.readingThinking === 'string' && answer.readingThinking.trim()) {
    blocks.push(h(LabeledText, { key: 'reading', label: '阅读时的思考', text: answer.readingThinking }))
  }

  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 } }, blocks)
}

interface HistoryItemProps {
  record: QuestionRecord
  defaultOpen: boolean
  waiting: boolean
}

function HistoryItem(props: HistoryItemProps) {
  const { record, waiting } = props
  const [open, setOpen] = React.useState(props.defaultOpen)
  const answer = record.answer
  const q: PublicQuestion = record.question && typeof record.question === 'object'
    ? record.question
    : { id: record.questionId || '', kind: 'ask', question: '', mode: 'text', options: [] }
  const verdict = verdictOf(answer)
  const verdictTone: Tone = answer ? verdict.tone : (waiting ? 'info' : 'neutral')
  const verdictLabel = answer ? verdict.label : (waiting ? '等待作答' : '未作答')
  const questionText = typeof q.question === 'string' && q.question ? q.question : '（题目文本缺失）'
  const summaryStyle: CSSProperties = {
    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
    fontSize: 13, lineHeight: 1.5, color: T.text, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
  }
  return h('div', {
    style: { boxSizing: 'border-box', border: '1px solid ' + T.border, borderRadius: 10, background: T.card, overflow: 'hidden', minWidth: 0 },
  },
    h('button', {
      type: 'button', 'aria-expanded': open, onClick: () => setOpen((value) => !value),
      style: {
        display: 'flex', alignItems: 'flex-start', gap: 8, width: '100%', boxSizing: 'border-box',
        textAlign: 'left', background: 'transparent', border: 'none', padding: '10px 12px',
        cursor: 'pointer', color: 'inherit', font: 'inherit', minWidth: 0,
      },
    },
      h('span', { 'aria-hidden': true, style: { flex: '0 0 auto', color: T.text3, fontSize: 12, lineHeight: '20px', width: 10 } }, open ? '▾' : '▸'),
      h('span', { style: { flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 } },
        h('span', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 } },
          h(Badge, { tone: verdictTone }, verdictLabel),
          h(Badge, { tone: 'neutral' }, kindLabel(record.tool, q.kind)),
          h('span', { style: { fontSize: 11.5, color: T.text3, marginLeft: 'auto', whiteSpace: 'nowrap' } }, formatClock(record.answeredAt ?? record.askedAt)),
        ),
        h('span', { style: summaryStyle }, questionText),
      ),
    ),
    open ? h('div', { style: { padding: '0 12px 12px 30px', display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 } },
      h(QuestionPrompt, { question: q, compact: true }),
      answer
        ? h(AnswerReveal, { question: q, answer })
        : h('div', { style: { fontSize: 12.5, lineHeight: 1.6, color: T.text2 } },
            waiting ? '这道题正在等待作答：请在输入区的「待作答」卡片中完成。' : '这道题没有记录到作答。'),
    ) : null,
  )
}

export function HistoryPanel(props: { questions?: QuestionRecord[]; pendingCallId?: string | null }) {
  const records = Array.isArray(props.questions) ? props.questions : []
  const sorted = React.useMemo(() => records
    .map((record, index) => ({ record, index }))
    .sort((a, b) => {
      const ta = timeValue(a.record.answeredAt ?? a.record.askedAt)
      const tb = timeValue(b.record.answeredAt ?? b.record.askedAt)
      const va = Number.isFinite(ta) ? ta : 0
      const vb = Number.isFinite(tb) ? tb : 0
      if (vb !== va) return vb - va
      return b.index - a.index
    })
    .map((entry) => entry.record), [records])
  if (sorted.length === 0) {
    return h('div', { style: { fontSize: 12.5, color: T.text3, lineHeight: 1.6, padding: '2px 0' } },
      '还没有答题记录。老师发送题卡后，你的作答会出现在这里。')
  }
  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
    sorted.map((record, index) => h(HistoryItem, {
      key: record.callId || record.questionId || String(index),
      record,
      defaultOpen: index === 0,
      waiting: !record.answer && !!props.pendingCallId && record.callId === props.pendingCallId,
    })),
  )
}
