/** Theme tokens (with layered fallbacks), tiny accessible primitives, formatters. */
import { React, h } from './runtime'
import type { CSSProperties, MouseEvent, ReactNode } from 'react'

export const T = {
  text: 'var(--dsw-alias-label-primary, var(--dsw-alias-color-text-primary, #1f2328))',
  text2: 'var(--dsw-alias-label-secondary, var(--dsw-alias-color-text-secondary, #57606a))',
  text3: 'var(--dsw-alias-label-tertiary, var(--dsw-alias-color-text-tertiary, #6e7781))',
  base: 'var(--dsw-alias-bg-base, #ffffff)',
  bg: 'var(--dsw-alias-bg-layer-1, var(--dsw-alias-color-bg-primary, #ffffff))',
  card: 'var(--dsw-alias-card-fill, var(--dsw-alias-color-bg-secondary, #f6f8fa))',
  codeBg: 'var(--dsw-alias-markdown-code-block, var(--dsw-alias-color-bg-secondary, #f6f8fa))',
  border: 'var(--dsw-alias-border-l2, var(--dsw-alias-color-border-secondary, #d0d7de))',
  borderSoft: 'var(--dsw-alias-border-l1, var(--dsw-alias-color-border-subtle, #e5e7eb))',
  accent: 'var(--dsw-alias-link, var(--dsw-alias-color-accent-primary, #2563eb))',
  accentFill: 'var(--dsw-alias-button-info-fill, var(--dsw-alias-color-accent-primary, #2563eb))',
  onAccent: 'var(--dsw-alias-label-on-color, #ffffff)',
  ghostActive: 'var(--dsw-alias-button-ghost-active-fill, rgba(38, 49, 72, 0.06))',
  hover: 'var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06))',
  success: 'var(--dsw-alias-state-success-primary, #1a7f37)',
  successBg: 'var(--dsw-alias-state-success-tertiary, #dafbe1)',
  error: 'var(--dsw-alias-state-error-primary, #cf222e)',
  errorBg: 'color-mix(in srgb, var(--dsw-alias-state-error-primary, #cf222e) 10%, transparent)',
  warn: 'var(--dsw-alias-state-warn-label, var(--dsw-alias-state-warn-primary, #9a6700))',
  warnBg: 'var(--dsw-alias-state-warn-tertiary, #fff8c5)',
} as const

export const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", "Courier New", monospace'

export const cardStyle: CSSProperties = {
  boxSizing: 'border-box',
  border: '1px solid ' + T.border,
  borderRadius: 12,
  background: T.card,
  padding: '12px 14px',
  minWidth: 0,
}

export const inputStyle: CSSProperties = {
  boxSizing: 'border-box',
  width: '100%',
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid ' + T.border,
  background: T.base,
  color: T.text,
  fontFamily: 'inherit',
  fontSize: 13,
  lineHeight: 1.5,
  outlineColor: T.accent,
}

export const textareaStyle: CSSProperties = {
  ...inputStyle,
  display: 'block',
  resize: 'vertical',
  minHeight: 76,
}

export const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 12,
  fontWeight: 600,
  color: T.text2,
  marginBottom: 4,
}

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

export function buttonStyle(variant: ButtonVariant = 'secondary', disabled = false): CSSProperties {
  const base: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: '6px 12px',
    borderRadius: 8,
    border: '1px solid transparent',
    fontFamily: 'inherit',
    fontSize: 13,
    fontWeight: 500,
    lineHeight: 1.45,
    cursor: disabled ? 'not-allowed' : 'pointer',
    whiteSpace: 'nowrap',
    opacity: disabled ? 0.55 : 1,
    flex: '0 0 auto',
  }
  if (variant === 'primary') return { ...base, background: T.accentFill, color: T.onAccent, borderColor: 'transparent' }
  if (variant === 'ghost') return { ...base, background: 'transparent', color: T.text2, borderColor: 'transparent' }
  if (variant === 'danger') return { ...base, background: 'transparent', color: T.error, borderColor: T.border }
  return { ...base, background: T.bg, color: T.text, borderColor: T.border }
}

export interface ButtonProps {
  variant?: ButtonVariant
  disabled?: boolean
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
  title?: string
  style?: CSSProperties
  children?: ReactNode
  ariaLabel?: string
  id?: string
}

export function Button(props: ButtonProps) {
  const { variant = 'secondary', disabled = false, onClick, children, style, title, ariaLabel, id } = props
  return h('button', {
    type: 'button',
    id,
    disabled,
    onClick,
    title,
    'aria-label': ariaLabel,
    style: { ...buttonStyle(variant, disabled), ...(style ?? {}) },
  }, children)
}

export type Tone = 'neutral' | 'info' | 'accent' | 'success' | 'error' | 'warn'

const TONES: Record<Tone, { bg: string; color: string; border: string }> = {
  neutral: { bg: 'transparent', color: T.text2, border: T.border },
  info: { bg: T.ghostActive, color: T.accent, border: 'transparent' },
  accent: { bg: T.accentFill, color: T.onAccent, border: 'transparent' },
  success: { bg: T.successBg, color: T.success, border: 'transparent' },
  error: { bg: T.errorBg, color: T.error, border: 'transparent' },
  warn: { bg: T.warnBg, color: T.warn, border: 'transparent' },
}

export function Badge(props: { tone?: Tone; children?: ReactNode; title?: string }) {
  const { tone = 'neutral', children, title } = props
  const colors = TONES[tone]
  return h('span', {
    title,
    style: {
      display: 'inline-flex', alignItems: 'center', gap: 4, padding: '1px 8px', borderRadius: 999,
      fontSize: 11.5, lineHeight: '18px', fontWeight: 500, whiteSpace: 'nowrap',
      border: '1px solid ' + colors.border, background: colors.bg, color: colors.color,
    },
  }, children)
}

export function Note(props: { tone?: 'info' | 'success' | 'error' | 'warn'; children?: ReactNode }) {
  const { tone = 'info', children } = props
  const colors = TONES[tone]
  return h('div', {
    role: tone === 'error' ? 'alert' : undefined,
    style: {
      padding: '7px 10px', borderRadius: 8, background: colors.bg, color: colors.color,
      border: '1px solid ' + colors.border, fontSize: 12.5, lineHeight: 1.55, wordBreak: 'break-word',
    },
  }, children)
}

export function ErrorNote(props: { message: string; onRetry?: () => void }) {
  const { message, onRetry } = props
  return h('div', {
    role: 'alert',
    style: {
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, padding: '7px 10px',
      borderRadius: 8, background: T.errorBg, color: T.error, fontSize: 12.5, lineHeight: 1.55,
    },
  },
    h('span', { style: { flex: '1 1 200px', wordBreak: 'break-word' } }, message),
    onRetry ? h(Button, { variant: 'secondary', onClick: onRetry, style: { padding: '2px 10px', fontSize: 12 } }, '重试') : null,
  )
}

export function Hint(props: { children?: ReactNode; style?: CSSProperties }) {
  return h('div', {
    style: {
      padding: '12px 14px', borderRadius: 10, border: '1px dashed ' + T.border,
      color: T.text2, fontSize: 13, lineHeight: 1.6, background: 'transparent', ...(props.style ?? {}),
    },
  }, props.children)
}

export function timeValue(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value) { const parsed = Date.parse(value); return Number.isFinite(parsed) ? parsed : NaN }
  return NaN
}

function pad2(n: number): string { return n < 10 ? '0' + n : String(n) }

export function formatClock(value: unknown): string {
  const t = timeValue(value)
  if (!Number.isFinite(t)) return typeof value === 'string' ? value : ''
  const d = new Date(t)
  const now = new Date()
  const clock = pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds())
  if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()) return clock
  return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + clock
}

export function formatDateTime(value: unknown): string {
  const t = timeValue(value)
  if (!Number.isFinite(t)) return typeof value === 'string' ? value : ''
  const d = new Date(t)
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds())
}

export function formatUnknown(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  try {
    const text = JSON.stringify(value, null, 2)
    return typeof text === 'string' ? text : String(value)
  } catch {
    return String(value)
  }
}

export function phaseLabel(phase: unknown): string {
  switch (phase) {
    case 'probe': return '探底'
    case 'plan': return '计划'
    case 'teach': return '教学'
    case 'practice': return '练习'
    default: return typeof phase === 'string' && phase ? phase : '未知阶段'
  }
}

export function modeLabel(mode: unknown): string {
  return mode === 'practice' ? '练习' : '学习'
}

export function kindLabel(tool?: unknown, kind?: unknown): string {
  switch (tool) {
    case 'quiz': return '测验'
    case 'explain': return '解释'
    case 'probe': return '探底'
    case 'recall': return '回顾'
    case 'ask_user_question': return '问答'
    case 'problem': return '练习'
    case 'conclude': return '总结'
  }
  switch (kind) {
    case 'quiz': return '选择题'
    case 'explain': return '解释题'
    case 'ask': return '问答'
    default: return '题卡'
  }
}

export function optionLetter(index: number): string {
  return index >= 1 && index <= 26 ? String.fromCharCode(64 + index) : String(index)
}

export const sectionTitle: CSSProperties = { margin: 0, fontSize: 14, fontWeight: 650, color: T.text, lineHeight: 1.4 }

interface BoundaryProps { children?: ReactNode; fallbackLabel?: string }

class PanelBoundary extends React.Component<{ children?: ReactNode; fallbackLabel?: string }, { failed: boolean }> {
  constructor(props: { children?: ReactNode; fallbackLabel?: string }) { super(props); this.state = { failed: false } }
  static getDerivedStateFromError(): { failed: boolean } { return { failed: true } }
  componentDidCatch(error: unknown): void {
    try { console.error('[learnharness-dsh] client panel error:', error) } catch {}
  }
  render(): ReactNode {
    if (this.state.failed) {
      return h('div', { role: 'alert', style: { padding: '10px 12px', color: T.error, fontSize: 12.5 } },
        (this.props.fallbackLabel || 'LearnHarness 界面') + '渲染出错。请刷新页面重试。')
    }
    return this.props.children
  }
}

/** Deliberately tiny: an unexpected field shape must never take the host view down. */
export function ErrorBoundary(props: BoundaryProps) {
  return h(PanelBoundary, { fallbackLabel: props.fallbackLabel }, props.children)
}
