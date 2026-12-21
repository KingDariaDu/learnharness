/** Fixed-copy safe tool cards. Arguments and result payloads are never read or rendered. */
import { h } from './runtime'
import type { CSSProperties } from 'react'
import { T } from './ui'

interface ToolCopy {
  label: string
  text: (phase: string) => string
}

const TOOL_COPY: Record<string, ToolCopy> = {
  quiz: {
    label: '学习题卡',
    text: (phase) => phase === 'preparing' ? '正在准备题卡…' : phase === 'result' ? '题卡已结束，可在「学习」中查看记录' : '学习题卡已发送，请在输入区作答',
  },
  explain: {
    label: '解释题卡',
    text: (phase) => phase === 'preparing' ? '正在准备解释题…' : phase === 'result' ? '解释题卡已结束，可在「学习」中查看记录' : '解释题卡已发送，请在输入区作答',
  },
  probe: {
    label: '探底题卡',
    text: (phase) => phase === 'preparing' ? '正在准备探底问题…' : phase === 'result' ? '探底问题已结束' : '探底题卡已发送，请在输入区作答',
  },
  recall: {
    label: '回顾题卡',
    text: (phase) => phase === 'preparing' ? '正在准备回顾题…' : phase === 'result' ? '回顾题已结束' : '回顾题卡已发送，请在输入区作答',
  },
  problem: {
    label: '练习题',
    text: (phase) => phase === 'preparing' ? '正在准备练习题…' : phase === 'result' ? '练习题已结束，可在「学习」→「练习」中查看记录' : '练习题已布置，请在「学习」→「练习」中作答',
  },
  conclude: {
    label: '阶段总结',
    text: (phase) => phase === 'preparing' ? '正在整理总结…' : phase === 'result' ? '阶段总结已结束' : '阶段总结进行中…',
  },
}

const dotBase: CSSProperties = {
  width: 7, height: 7, borderRadius: '50%', flex: '0 0 auto', display: 'inline-block', marginTop: 6,
}

/** Only toolName and phase are consumed. Never touch block.args or block.result. */
export function SafeLearningTool(props: { toolName?: unknown; phase?: unknown }) {
  const name = typeof props.toolName === 'string' ? props.toolName : ''
  const copy = Object.prototype.hasOwnProperty.call(TOOL_COPY, name) ? TOOL_COPY[name] : null
  const phase = props.phase === 'preparing' || props.phase === 'start' || props.phase === 'result' ? props.phase : 'start'
  const label = copy ? copy.label : 'LearnHarness'
  const text = copy
    ? copy.text(phase)
    : (phase === 'preparing' ? '正在准备…' : phase === 'result' ? '学习工具调用已结束' : '学习工具调用进行中')
  return h('div', {
    style: {
      display: 'flex', alignItems: 'flex-start', gap: 8, padding: '7px 10px', borderRadius: 8,
      border: '1px solid ' + T.borderSoft, background: T.card, color: T.text2,
      fontSize: 12.5, lineHeight: 1.5, minWidth: 0,
    },
  },
    h('span', {
      'aria-hidden': true,
      style: {
        ...dotBase,
        background: phase === 'result'
          ? 'var(--dsw-alias-state-success-primary, #2da44e)'
          : phase === 'preparing' ? T.text3 : T.accent,
      },
    }),
    h('span', { style: { fontWeight: 600, color: T.text, flex: '0 0 auto' } }, label),
    h('span', { 'aria-hidden': true, style: { color: T.text3, flex: '0 0 auto' } }, '·'),
    h('span', { style: { minWidth: 0, wordBreak: 'break-word' } }, text),
  )
}
