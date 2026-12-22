/** The pending-question card: quiz, explain and ask forms. No grading happens here. */
import { React, h } from './runtime'
import type { ChangeEvent, CSSProperties } from 'react'
import type { PendingQuestion, PublicQuestion } from './types'
import { Button, T, labelStyle, textareaStyle } from './ui'

export const CONFIDENCE_STOPS = [0, 30, 50, 70, 90, 100]
const DEFAULT_CONFIDENCE_INDEX = 2

const fieldsetStyle: CSSProperties = { border: 'none', padding: 0, margin: 0, minWidth: 0 }
const legendStyle: CSSProperties = { padding: 0, fontSize: 12, fontWeight: 600, color: T.text2, marginBottom: 6 }
const helpTextStyle: CSSProperties = { fontSize: 11.5, color: T.text3, lineHeight: 1.5 }

export function QuestionPrompt(props: { question: PublicQuestion; compact?: boolean }) {
  const q = props.question
  const context = typeof q.context === 'string' ? q.context : ''
  const questionText = typeof q.question === 'string' && q.question.length > 0 ? q.question : '（题目文本缺失）'
  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 } },
    context ? h('div', {
      style: {
        padding: '8px 10px', borderRadius: 8, borderLeft: '3px solid ' + T.border,
        background: T.codeBg, color: T.text2, fontSize: 12.5, lineHeight: 1.6,
        whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 200, overflow: 'auto',
      },
    }, context) : null,
    h('div', {
      style: {
        whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: T.text,
        fontSize: props.compact ? 13 : 15, fontWeight: props.compact ? 500 : 600, lineHeight: 1.55,
      },
    }, questionText),
  )
}

interface OptionInputProps {
  type: 'radio' | 'checkbox'
  name: string
  value: string
  checked: boolean
  disabled: boolean
  label: string
  description?: string
  onChange: (checked: boolean) => void
}

function OptionInput(props: OptionInputProps) {
  return h('label', {
    style: {
      display: 'flex', alignItems: 'flex-start', gap: 8, padding: '8px 10px', borderRadius: 8,
      border: '1px solid ' + (props.checked ? T.accent : T.border),
      background: props.checked ? T.ghostActive : T.bg,
      cursor: props.disabled ? 'not-allowed' : 'pointer', opacity: props.disabled ? 0.75 : 1,
      minWidth: 0, boxSizing: 'border-box',
    },
  },
    h('input', {
      type: props.type, name: props.name, value: props.value, checked: props.checked, disabled: props.disabled,
      onChange: (event: ChangeEvent<HTMLInputElement>) => props.onChange(event.target.checked),
      style: { margin: '2px 0 0', accentColor: T.accent, flex: '0 0 auto', cursor: props.disabled ? 'not-allowed' : 'pointer' },
    }),
    h('span', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 } },
      h('span', { style: { fontSize: 13.5, lineHeight: 1.5, color: T.text, whiteSpace: 'pre-wrap', wordBreak: 'break-word' } }, props.label),
      props.description ? h('span', { style: { fontSize: 12, lineHeight: 1.5, color: T.text3, whiteSpace: 'pre-wrap', wordBreak: 'break-word' } }, props.description) : null,
    ),
  )
}

export interface AnswerPayload {
  values?: string[]
  other?: string
  text?: string
  thinking?: string
  confidence?: number
  dontKnow?: boolean
  dismissed?: boolean
}

export interface QuestionFormProps {
  pending: PendingQuestion
  submitting: boolean
  error: string | null
  onSubmit: (payload: AnswerPayload) => void
  onSkip?: () => void
  /** Pin actions to the bottom of a height-limited inline dock; false for page-flow sidebars. */
  stickyActions?: boolean
}

interface FormOption { label: string; value: string; description: string }

export function QuestionForm(props: QuestionFormProps) {
  const { pending, submitting, error, onSubmit, onSkip } = props
  const q: PublicQuestion = pending && pending.question && typeof pending.question === 'object'
    ? pending.question
    : { id: '', kind: 'ask', question: '', mode: 'text', options: [] }
  const kind: 'quiz' | 'explain' | 'ask' = q.kind === 'quiz' || q.kind === 'explain' ? q.kind : 'ask'
  const rawOptions = Array.isArray(q.options) ? q.options : []
  const options: FormOption[] = rawOptions
    .filter((o) => o && (typeof o.label === 'string' || typeof o.value === 'string'))
    .map((o, i) => {
      const label = typeof o.label === 'string' && o.label.length > 0 ? o.label : String(o.value ?? ('选项 ' + (i + 1)))
      const value = typeof o.value === 'string' && o.value.length > 0 ? o.value : label
      return { label, value, description: typeof o.description === 'string' ? o.description : '' }
    })
  const isMulti = q.mode === 'multi-select'
  const isTextAsk = kind === 'ask' && (q.mode === 'text' || options.length === 0)
  const hasThinking = kind === 'quiz' || kind === 'explain'
  const uid = React.useId()

  const [selected, setSelected] = React.useState<string[]>([])
  const [text, setText] = React.useState('')
  const [other, setOther] = React.useState('')
  const [thinking, setThinking] = React.useState('')
  const [confidenceIndex, setConfidenceIndex] = React.useState(DEFAULT_CONFIDENCE_INDEX)
  const [localError, setLocalError] = React.useState<string | null>(null)

  function toggle(value: string, checked: boolean): void {
    setLocalError(null)
    setSelected((previous) => {
      if (isMulti) {
        if (checked) return previous.includes(value) ? previous : previous.concat([value])
        return previous.filter((entry) => entry !== value)
      }
      return checked ? [value] : previous
    })
  }

  function selectedValues(): string[] {
    return options.filter((option) => selected.includes(option.value)).map((option) => option.value)
  }

  function withThinking(payload: AnswerPayload): AnswerPayload {
    const value = thinking.trim()
    if (value) payload.thinking = value
    return payload
  }

  function handleQuiz(): void {
    const values = selectedValues()
    if (isMulti ? values.length === 0 : values.length !== 1) {
      setLocalError(isMulti ? '请至少选择一个选项（或点击“我不知道”）。' : '请先选择一个选项（或点击“我不知道”）。')
      return
    }
    const payload: AnswerPayload = { values, confidence: CONFIDENCE_STOPS[confidenceIndex] ?? 50 }
    onSubmit(withThinking(payload))
  }

  function handleExplain(): void {
    const value = text.trim()
    if (!value) { setLocalError('请先写下你的解释（或点击“我不知道”）。'); return }
    const payload: AnswerPayload = { text: value }
    onSubmit(withThinking(payload))
  }

  function handleAsk(): void {
    const payload: AnswerPayload = {}
    if (isTextAsk) {
      const value = text.trim()
      if (!value) {
        setLocalError(other.trim() ? '请先填写上面的回答；Other 是补充说明。' : '请先写下你的回答（或点击“跳过”）。')
        return
      }
      payload.text = value
      if (other.trim()) payload.other = other.trim()
    } else {
      const values = selectedValues()
      if (values.length === 0 && !other.trim()) {
        setLocalError('请选择一个选项，或在 Other 中填写你的回答（也可以点击“跳过”）。')
        return
      }
      if (values.length > 0) payload.values = values
      if (other.trim()) payload.other = other.trim()
    }
    onSubmit(payload)
  }

  function handleDontKnow(): void {
    setLocalError(null)
    onSubmit(withThinking({ dontKnow: true }))
  }

  const optionsFieldset = options.length > 0
    ? h('fieldset', { style: fieldsetStyle },
        h('legend', { style: legendStyle }, kind === 'ask'
          ? (isMulti ? '选择回答（可多选）' : '选择回答')
          : (isMulti ? '选择答案（可多选）' : '选择答案')),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
          options.map((option, index) => h(OptionInput, {
            key: option.value + ':' + index,
            type: isMulti ? 'checkbox' : 'radio',
            name: uid + '-option',
            value: option.value,
            checked: selected.includes(option.value),
            disabled: submitting,
            label: option.label,
            description: option.description || undefined,
            onChange: (checked: boolean) => toggle(option.value, checked),
          })),
        ),
      )
    : null

  const thinkingField = hasThinking
    ? h('div', null,
        h('label', { htmlFor: uid + '-thinking', style: labelStyle }, '思路（选填）'),
        h('textarea', {
          id: uid + '-thinking', value: thinking, disabled: submitting,
          onChange: (event: ChangeEvent<HTMLTextAreaElement>) => setThinking(event.target.value),
          rows: 2, placeholder: '写下你的思考过程（选填）',
          style: { ...textareaStyle, minHeight: 54 },
        }),
      )
    : null

  const confidence = CONFIDENCE_STOPS[confidenceIndex] ?? 50
  const confidenceField = kind === 'quiz'
    ? h('div', {
        style: {
          display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 10px', borderRadius: 8,
          background: T.base, border: '1px solid ' + T.borderSoft,
        },
      },
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 } },
          h('label', { htmlFor: uid + '-confidence', style: { ...labelStyle, marginBottom: 0 } }, '信心：你认为自己答对的概率'),
          h('span', { style: { fontWeight: 650, fontSize: 13, color: T.accent } }, confidence + '%'),
        ),
        h('input', {
          id: uid + '-confidence', type: 'range', min: 0, max: CONFIDENCE_STOPS.length - 1, step: 1,
          value: confidenceIndex, disabled: submitting,
          onChange: (event: ChangeEvent<HTMLInputElement>) => setConfidenceIndex(Number(event.target.value)),
          style: { width: '100%', accentColor: T.accent, cursor: submitting ? 'not-allowed' : 'pointer', margin: '2px 0' },
        }),
        h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, color: T.text3 } },
          CONFIDENCE_STOPS.map((stop, index) => h('span', { key: index }, stop + '%'))),
        kind === 'quiz' ? h('div', { style: helpTextStyle }, '选择“我不知道”时不会提交信心值。') : null,
      )
    : null

  const textField = kind === 'explain'
    ? h('div', null,
        h('label', { htmlFor: uid + '-text', style: labelStyle }, '你的解释'),
        h('textarea', {
          id: uid + '-text', value: text, disabled: submitting,
          onChange: (event: ChangeEvent<HTMLTextAreaElement>) => setText(event.target.value),
          rows: 4, placeholder: '用自己的话写下你的解释…', style: textareaStyle,
        }),
      )
    : kind === 'ask' && isTextAsk
      ? h('div', null,
          h('label', { htmlFor: uid + '-text', style: labelStyle }, '你的回答'),
          h('textarea', {
            id: uid + '-text', value: text, disabled: submitting,
            onChange: (event: ChangeEvent<HTMLTextAreaElement>) => setText(event.target.value),
            rows: 3, placeholder: '写下你的回答…', style: textareaStyle,
          }),
        )
      : null

  const otherField = kind === 'ask'
    ? h('div', null,
        h('label', { htmlFor: uid + '-other', style: labelStyle }, 'Other（其他，请填写）'),
        h('textarea', {
          id: uid + '-other', value: other, disabled: submitting,
          onChange: (event: ChangeEvent<HTMLTextAreaElement>) => setOther(event.target.value),
          rows: 2, placeholder: isTextAsk ? '其他补充（选填）' : '没有合适的选项？在这里写下你的回答',
          style: { ...textareaStyle, minHeight: 52 },
        }),
      )
    : null

  const primaryLabel = submitting ? '提交中…' : kind === 'quiz' ? '提交答案' : kind === 'explain' ? '提交解释' : '提交回答'
  const primaryAction = kind === 'quiz' ? handleQuiz : kind === 'explain' ? handleExplain : handleAsk
  const secondaryLabel = kind === 'ask' ? '跳过' : '我不知道'
  const secondaryAction = kind === 'ask' ? (onSkip ?? (() => {})) : handleDontKnow
  const shownError = localError ?? error

  // The inline dock limits its height in short windows, so validation and
  // submission stay pinned while the question scrolls. The sidebar card is in
  // page flow instead; a sticky row there would float over the history below.
  const actionFooterStyle: CSSProperties = {
    ...(props.stickyActions === false ? {} : { position: 'sticky', bottom: 0, zIndex: 1, background: T.card }),
    display: 'flex', flexDirection: 'column', gap: 8,
    paddingTop: 8, borderTop: '1px solid ' + T.borderSoft,
  }

  return h('div', { 'aria-busy': submitting, style: { display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 } },
    h(QuestionPrompt, { question: q }),
    kind === 'quiz'
      ? (optionsFieldset ?? h('div', { style: { fontSize: 12.5, color: T.text3 } }, '这道题没有提供可选项。'))
      : kind === 'ask' && !isTextAsk ? optionsFieldset : null,
    textField,
    otherField,
    thinkingField,
    confidenceField,
    h('div', { style: actionFooterStyle },
      shownError ? h('div', { role: 'alert', style: { color: T.error, fontSize: 12.5, lineHeight: 1.55, wordBreak: 'break-word' } }, shownError) : null,
      h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
        h(Button, { variant: 'primary', disabled: submitting, onClick: primaryAction }, primaryLabel),
        h(Button, { variant: 'secondary', disabled: submitting, onClick: secondaryAction }, secondaryLabel),
        submitting ? h('span', { role: 'status', style: { fontSize: 12, color: T.text3 } }, '正在提交…') : null,
      ),
    ),
  )
}
