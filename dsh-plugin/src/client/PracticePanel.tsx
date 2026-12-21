/** Practice mode: the active problem, attempts, actions and concluded problem records. */
import { React, h } from './runtime'
import type { ChangeEvent, CSSProperties, ReactNode } from 'react'
import { errorMessage, practiceDismiss, practiceSubmit } from './api'
import { useSessionState } from './state-store'
import type { PracticeActive, PracticeAttempt, PracticeConclusion } from './types'
import {
  Badge, Button, ErrorNote, Hint, Note, T, cardStyle, formatClock, formatDateTime,
  labelStyle, sectionTitle, textareaStyle, timeValue,
} from './ui'
import type { Tone } from './ui'

const OUTCOME_LABELS: Record<string, string> = {
  solved: '已独立解出',
  solvedWithHints: '在提示下解出',
  solved_with_hints: '在提示下解出',
  dismissed: '已放弃',
  notSolved: '未解出',
  unsolved: '未解出',
  revealed: '已查看参考解答',
  partial: '部分解出',
  failed: '未解出',
}

function outcomeLabel(outcome: unknown): string {
  if (typeof outcome !== 'string' || !outcome) return '未记录'
  return OUTCOME_LABELS[outcome] ?? outcome
}

function outcomeTone(outcome: unknown, dismissed: boolean): Tone {
  const value = typeof outcome === 'string' ? outcome : ''
  if (dismissed || value === 'dismissed') return 'neutral'
  if (value === 'solved' || value === 'solvedWithHints' || value === 'solved_with_hints') return 'success'
  return 'warn'
}

const smallText: CSSProperties = { fontSize: 12, lineHeight: 1.55, color: T.text3 }
const statementStyle: CSSProperties = {
  whiteSpace: 'pre-wrap', tabSize: 4, wordBreak: 'break-word', fontSize: 14.5, lineHeight: 1.65,
  color: T.text, background: T.base, border: '1px solid ' + T.borderSoft, borderRadius: 10,
  padding: '12px 14px', overflowX: 'auto', maxWidth: '100%', boxSizing: 'border-box',
}
const blockButtonStyle: CSSProperties = {
  display: 'flex', alignItems: 'flex-start', gap: 8, width: '100%', boxSizing: 'border-box',
  textAlign: 'left', background: 'transparent', border: 'none', padding: '10px 12px',
  cursor: 'pointer', color: 'inherit', font: 'inherit', minWidth: 0,
}
const summaryLineStyle: CSSProperties = {
  display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
  fontSize: 13, lineHeight: 1.5, color: T.text, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
}

function MetaCell(props: { label: string; value: string }) {
  return h('div', {
    style: {
      padding: '6px 8px', borderRadius: 8, border: '1px solid ' + T.borderSoft,
      background: T.base, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2,
    },
  },
    h('div', { style: { fontSize: 11, color: T.text3 } }, props.label),
    h('div', { style: { fontSize: 12.5, color: T.text, wordBreak: 'break-word', whiteSpace: 'pre-wrap' } }, props.value),
  )
}

function FieldBlock(props: { label: string; children?: ReactNode }) {
  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 } },
    h('div', { style: { fontSize: 11.5, fontWeight: 600, color: T.text2 } }, props.label),
    h('div', {
      style: {
        whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: 13, lineHeight: 1.6, color: T.text,
        padding: '8px 10px', borderRadius: 8, background: T.codeBg, border: '1px solid ' + T.borderSoft,
        maxHeight: 320, overflow: 'auto',
      },
    }, props.children),
  )
}

function AttemptList(props: { attempts: PracticeAttempt[]; label: string }) {
  const attempts = Array.isArray(props.attempts) ? props.attempts : []
  if (attempts.length === 0) return h('div', { style: { fontSize: 12.5, color: T.text3, lineHeight: 1.6 } }, '还没有提交过思路。')
  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 } },
    h('div', { style: { fontSize: 11.5, fontWeight: 600, color: T.text2 } }, props.label + '（' + attempts.length + '）'),
    h('ol', {
      style: {
        listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6,
        maxHeight: 220, overflow: 'auto',
      },
    },
      attempts.map((attempt, index) => h('li', {
        key: index,
        style: { padding: '6px 9px', borderRadius: 8, background: T.base, border: '1px solid ' + T.borderSoft, minWidth: 0 },
      },
        h('div', { style: { fontSize: 11, color: T.text3, marginBottom: 2 } },
          '第 ' + (index + 1) + ' 次' + (attempt.at ? ' · ' + formatClock(attempt.at) : '')),
        h('div', {
          style: {
            fontSize: 12.5, lineHeight: 1.55, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
            color: T.text, maxHeight: 120, overflow: 'auto',
          },
        }, typeof attempt.text === 'string' ? attempt.text : ''),
      )),
    ),
  )
}

function ConcludedCard(props: { item: PracticeConclusion; defaultOpen?: boolean }) {
  const item = props.item || {}
  const [open, setOpen] = React.useState(!!props.defaultOpen)
  const outcome = typeof item.outcome === 'string' ? item.outcome : ''
  const dismissed = item.dismissed === true || outcome === 'dismissed'
  const verdict = typeof item.verdict === 'string' ? item.verdict : ''
  const statement = typeof item.statement === 'string' ? item.statement : ''
  const attempts: PracticeAttempt[] = Array.isArray(item.attempts)
    ? item.attempts.filter((attempt) => attempt && typeof attempt.text === 'string')
    : []
  const solution = typeof item.modelSolution === 'string' ? item.modelSolution : ''
  const label = outcomeLabel(outcome)
  const tone = outcomeTone(outcome, dismissed)
  const rung = item.rung === null || item.rung === undefined || item.rung === '' ? '—' : String(item.rung)
  const missClass = item.missClass === null || item.missClass === undefined || item.missClass === '' ? '—' : String(item.missClass)
  const retest = item.retest === true ? '是' : item.retest === false ? '否' : '—'
  return h('div', {
    style: { boxSizing: 'border-box', border: '1px solid ' + T.border, borderRadius: 10, background: T.card, overflow: 'hidden', minWidth: 0 },
  },
    h('button', { type: 'button', 'aria-expanded': open, onClick: () => setOpen((value) => !value), style: blockButtonStyle },
      h('span', { 'aria-hidden': true, style: { flex: '0 0 auto', color: T.text3, fontSize: 12, lineHeight: '20px', width: 10 } }, open ? '▾' : '▸'),
      h('span', { style: { flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 } },
        h('span', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 } },
          h(Badge, { tone }, label),
          h('span', { style: { fontSize: 11.5, color: T.text3, marginLeft: 'auto', whiteSpace: 'nowrap' } }, formatClock(item.at)),
        ),
        h('span', { style: summaryLineStyle }, statement || '（题目文本缺失）'),
      ),
    ),
    open
      ? h('div', { style: { padding: '0 12px 12px 30px', display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 } },
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 6 } },
            h(MetaCell, { label: '结果（outcome）', value: label + (outcome && label !== outcome ? ' · ' + outcome : '') }),
            h(MetaCell, { label: '提示层级（rung）', value: rung }),
            h(MetaCell, { label: '错误类型（missClass）', value: missClass }),
            h(MetaCell, { label: '是否重测（retest）', value: retest }),
          ),
          h(FieldBlock, { label: '判定（verdict）' }, verdict || '—'),
          h(FieldBlock, { label: '题目' }, statement || '（题目文本缺失）'),
          h(AttemptList, { attempts, label: '你当时提交的作答' }),
          solution
            ? h(FieldBlock, { label: '参考解答（modelSolution）' }, solution)
            : dismissed
              ? h('div', { style: smallText }, '本题已放弃，未提供参考解答。')
              : null,
        )
      : null,
  )
}

type PracticeBusy = 'submit' | 'hint' | 'dismiss' | null

export function PracticePanel(props: { sessionId?: string; active?: boolean }) {
  const sessionId = typeof props.sessionId === 'string' ? props.sessionId : ''
  const { snapshot, store } = useSessionState(sessionId)
  const state = snapshot.state
  const practice = state && state.practice && typeof state.practice === 'object' ? state.practice : null
  const activeProblem: PracticeActive | null = practice && practice.active && typeof practice.active === 'object' ? practice.active : null
  const problem = activeProblem && activeProblem.problem && typeof activeProblem.problem === 'object' ? activeProblem.problem : null
  const activeId = problem && typeof problem.id === 'string' ? problem.id : ''
  const attempts: PracticeAttempt[] = activeProblem && Array.isArray(activeProblem.attempts)
    ? activeProblem.attempts.filter((attempt) => attempt && typeof attempt.text === 'string')
    : []
  const rawConcluded = practice && Array.isArray(practice.concluded) ? practice.concluded : []
  const sortedConcluded = React.useMemo(() => rawConcluded
    .filter((item): item is PracticeConclusion => !!item && typeof item === 'object')
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const ta = timeValue(a.item.at)
      const tb = timeValue(b.item.at)
      const va = Number.isFinite(ta) ? ta : 0
      const vb = Number.isFinite(tb) ? tb : 0
      if (vb !== va) return vb - va
      return b.index - a.index
    })
    .map((entry) => entry.item), [rawConcluded])

  const [text, setText] = React.useState('')
  const [busy, setBusy] = React.useState<PracticeBusy>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<{ tone: 'success' | 'info' | 'warn'; text: string } | null>(null)
  const previousActiveId = React.useRef(activeId)
  const uid = React.useId()

  React.useEffect(() => {
    if (previousActiveId.current === activeId) return
    previousActiveId.current = activeId
    setText('')
    setBusy(null)
    setError(null)
    setNotice(null)
  }, [activeId])

  async function after(response: { state?: unknown; error?: string }, message: string): Promise<void> {
    if (response && response.state && store) store.applyState(response.state as any)
    if (store) await store.refresh()
    if (response && typeof response.error === 'string' && response.error) {
      setNotice({ tone: 'warn', text: '已记录，但未能唤醒会话：' + response.error })
    } else {
      setNotice({ tone: 'success', text: message })
    }
  }

  async function submit(): Promise<void> {
    if (!sessionId || busy || !problem) return
    const value = text.trim()
    if (!value) { setError('请先写下你的思路或答案。'); return }
    setBusy('submit'); setError(null); setNotice(null)
    try {
      const response = await practiceSubmit(sessionId, value)
      await after(response, '已提交，老师会接着你的思路给出反馈。')
      setText('')
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setBusy(null)
    }
  }

  async function hint(): Promise<void> {
    if (!sessionId || busy || !problem) return
    setBusy('hint'); setError(null); setNotice(null)
    try {
      const response = await practiceSubmit(sessionId, text.trim(), 'hint')
      await after(response, '已请求提示，老师会给出下一步提示。')
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setBusy(null)
    }
  }

  async function dismiss(): Promise<void> {
    if (!sessionId || busy || !problem) return
    const confirmed = typeof window !== 'undefined' && typeof window.confirm === 'function'
      ? window.confirm('确定要放弃当前练习题吗？放弃后将结束本题，并且不会展示参考解答。')
      : true
    if (!confirmed) return
    setBusy('dismiss'); setError(null); setNotice(null)
    try {
      const response = await practiceDismiss(sessionId)
      await after(response, '已放弃本题。')
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setBusy(null)
    }
  }

  if (!state) {
    return h('div', { style: { fontSize: 12.5, color: T.text3, padding: '6px 2px' } }, '正在加载练习状态…')
  }

  if (!problem) {
    return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
      h('div', { style: { ...cardStyle, display: 'flex', flexDirection: 'column', gap: 8 } },
        h('h3', { style: sectionTitle }, '练习'),
        h(Hint, null,
          h('div', { style: { fontSize: 13.5, fontWeight: 600, color: T.text, marginBottom: 4 } }, '发送你想练习的主题，老师会先出一题'),
          h('div', null, '在对话输入区发送你想练习的主题（例如“二次函数配方法”），老师会先布置一道题，你可以在这里提交思路、要提示或放弃。'),
        ),
      ),
      sortedConcluded.length > 0
        ? h('div', null,
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 } },
              h('h3', { style: sectionTitle }, '练习记录'),
              h(Badge, { tone: 'neutral' }, String(sortedConcluded.length)),
            ),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
              sortedConcluded.map((item, index) => h(ConcludedCard, {
                key: (item.problemId || String(item.at) || '') + ':' + index,
                item,
                defaultOpen: index === 0,
              })),
            ),
          )
        : null,
    )
  }

  const statement = typeof problem.statement === 'string' && problem.statement.length > 0 ? problem.statement : '（题目文本缺失）'
  const target = Array.isArray(problem.target) ? problem.target.filter((entry): entry is string => typeof entry === 'string') : []
  const disabled = busy !== null

  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 } },
    h('section', { style: { ...cardStyle, display: 'flex', flexDirection: 'column', gap: 12 } },
      h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 } },
        h('h3', { style: sectionTitle }, '当前练习'),
        problem.mode ? h(Badge, { tone: 'neutral' }, String(problem.mode)) : null,
        target.map((entry, index) => h(Badge, { key: index, tone: 'neutral' }, entry)),
        problem.createdAt
          ? h('span', { style: { marginLeft: 'auto', fontSize: 11.5, color: T.text3, whiteSpace: 'nowrap' } }, '始于 ' + formatDateTime(problem.createdAt))
          : null,
      ),
      h('div', { style: statementStyle }, statement),
      h(AttemptList, { attempts, label: '作答记录' }),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
        h('label', { htmlFor: uid + '-practice', style: labelStyle }, '你的思路 / 答案'),
        h('textarea', {
          id: uid + '-practice', value: text, disabled,
          onChange: (event: ChangeEvent<HTMLTextAreaElement>) => { setText(event.target.value); setError(null) },
          rows: 4, placeholder: '写下你的思路或答案…',
          style: { ...textareaStyle, minHeight: 96 },
        }),
      ),
      error ? h(ErrorNote, { message: error }) : null,
      notice ? h(Note, { tone: notice.tone === 'warn' ? 'warn' : notice.tone }, notice.text) : null,
      h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
        h(Button, { variant: 'primary', disabled, onClick: () => { void submit() } }, busy === 'submit' ? '提交中…' : '提交思路 / 答案'),
        h(Button, { variant: 'secondary', disabled, onClick: () => { void hint() } }, busy === 'hint' ? '请求提示中…' : '给我一个提示'),
        h(Button, { variant: 'danger', disabled, onClick: () => { void dismiss() } }, busy === 'dismiss' ? '正在放弃…' : '放弃本题'),
      ),
      h('div', { style: smallText }, '「给我一个提示」只请求最小的一步提示，不会直接给出完整解答；「放弃本题」会结束当前练习。'),
    ),
    sortedConcluded.length > 0
      ? h('div', { style: { minWidth: 0 } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 } },
            h('h3', { style: sectionTitle }, '练习记录'),
            h(Badge, { tone: 'neutral' }, String(sortedConcluded.length)),
          ),
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
            sortedConcluded.map((item, index) => h(ConcludedCard, {
              key: (item.problemId || String(item.at) || '') + ':' + index,
              item,
              defaultOpen: index === 0,
            })),
          ),
        )
      : null,
  )
}
