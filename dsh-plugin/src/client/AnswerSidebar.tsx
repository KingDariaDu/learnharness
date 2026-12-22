/** DSH right-sidebar answer history for the current LearnHarness session. */
import { React, h } from './runtime'
import type { CSSProperties } from 'react'
import { useSessionState } from './state-store'
import type { PendingQuestion, QuestionRecord } from './types'
import { HistoryPanel } from './AnswerReveal'
import { ANSWER_STATUS_META, ANSWER_STATUS_ORDER, summarizeAnswers, filterAnswerRecords } from './answer-status'
import type { AnswerFilter } from './answer-status'
import { openAnswerSidebar } from './answer-sidebar'
import { LearnHarnessDock } from './Dock'
import { Button, ErrorNote, Hint, T, formatClock } from './ui'

export const ANSWER_TAB_ID = 'learnharness-dsh-answers'
export const ANSWER_TAB_KIND = 'learnharness-answers'
export const ANSWER_TAB_TITLE = '答题记录'

const ROOT: CSSProperties = {
  boxSizing: 'border-box', height: '100%', overflowY: 'auto', padding: 14,
  display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0,
  color: T.text, background: T.bg, fontFamily: 'inherit', fontSize: 13.5, lineHeight: 1.55,
}
const markStyle: CSSProperties = {
  width: 28, height: 28, borderRadius: 8, background: T.accentFill, color: T.onAccent,
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11.5,
  fontWeight: 700, letterSpacing: '0.02em', flex: '0 0 auto',
}
const tileBase: CSSProperties = {
  display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1,
  minWidth: 0, padding: '7px 9px', borderRadius: 9, border: '1px solid',
  fontFamily: 'inherit', cursor: 'pointer', textAlign: 'left',
}
const headerShortcutStyle: CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 5, height: 28, maxWidth: 180,
  padding: '0 9px', borderRadius: 8, border: '1px solid ' + T.borderSoft,
  background: 'transparent', color: T.text2, fontFamily: 'inherit', fontSize: 12,
  fontWeight: 500, lineHeight: 1, cursor: 'pointer', whiteSpace: 'nowrap', flex: '0 0 auto',
}

function recordsOf(state: { questions?: QuestionRecord[] } | null | undefined): QuestionRecord[] {
  return state && Array.isArray(state.questions)
    ? state.questions.filter((record) => !!record && typeof record === 'object' && typeof record.callId === 'string')
    : []
}
function pendingOf(state: { pending?: PendingQuestion | null } | null | undefined): PendingQuestion | null {
  return state && state.pending && typeof state.pending === 'object' && typeof state.pending.callId === 'string'
    ? state.pending as PendingQuestion : null
}

/** Persistent, session-scoped history tab registered under sidebar.right.pane.tab. */
export function AnswerHistoryPanel(props: { sessionId?: string }) {
  const sessionId = typeof props.sessionId === 'string' ? props.sessionId : ''
  const { snapshot, store } = useSessionState(sessionId)
  const [filter, setFilter] = React.useState<AnswerFilter>('all')
  const state = snapshot.state
  const records = recordsOf(state)
  const pending = pendingOf(state)
  const pendingCallId = pending?.callId ?? ''
  const placement: 'sidebar' | 'inline' = state?.settings?.answerPlacement === 'inline' ? 'inline' : 'sidebar'
  const counts = React.useMemo(() => summarizeAnswers(records, pendingCallId), [records, pendingCallId])
  const filtered = React.useMemo(() => filterAnswerRecords(records, filter, pendingCallId), [records, filter, pendingCallId])
  const answered = counts.all - counts.pending - counts.unanswered

  React.useEffect(() => {
    if (filter !== 'all' && counts[filter] === 0) setFilter('all')
  }, [filter, counts])

  const tiles: Array<{ id: AnswerFilter; label: string; count: number; tone: string }> = [
    { id: 'all', label: '全部', count: counts.all, tone: T.text2 },
    ...ANSWER_STATUS_ORDER.filter((key) => counts[key] > 0).map((key) => ({
      id: key as AnswerFilter, label: ANSWER_STATUS_META[key].label, count: counts[key], tone: ANSWER_STATUS_META[key].tone,
    })),
  ]

  return h('div', { style: ROOT, 'data-lh-answer-sidebar': '', 'aria-label': 'LearnHarness 答题记录' },
    h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 9 } },
      h('span', { 'aria-hidden': true, style: markStyle }, 'LH'),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: '1 1 150px' } },
        h('h2', { style: { margin: 0, fontSize: 17, lineHeight: 1.3, fontWeight: 650, color: T.text } }, '答题记录'),
        h('span', { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.45 } },
          state ? '本会话全部题卡 · 共 ' + counts.all + ' 题 · 已作答 ' + Math.max(0, answered) : '本会话全部答题情况'),
      ),
      state ? h(Button, {
        variant: 'secondary', disabled: snapshot.refreshing, onClick: () => { void store?.refresh() },
        style: { padding: '3px 9px', fontSize: 12, borderRadius: 7 },
        title: '立即刷新答题记录',
      }, snapshot.refreshing ? '刷新中…' : '刷新') : null,
    ),
    !sessionId
      ? h(Hint, null, '无法确定当前会话，请重新打开这个会话。')
      : snapshot.status === 'error' && !state
        ? h(ErrorNote, { message: '答题记录加载失败：' + (snapshot.error ?? '未知错误'), onRetry: () => { void store?.refresh() } })
        : snapshot.status === 'empty'
          ? h(Hint, null, '这个会话还没有 LearnHarness 答题记录。开始一个 LearnHarness 学习或练习会话后，全部题卡和作答会实时出现在这里。')
          : !state
            ? h(Hint, null, '正在读取本会话的答题记录…')
            : h(React.Fragment, null,
                snapshot.error ? h(ErrorNote, { message: '刷新失败：' + snapshot.error + '（显示上次成功数据）', onRetry: () => { void store?.refresh() } }) : null,
                placement === 'sidebar' ? h(LearnHarnessDock, { sessionId, surface: 'sidebar' }) : null,
                pending && placement === 'inline' ? h('div', {
                  role: 'status',
                  style: {
                    display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, padding: '9px 11px',
                    borderRadius: 10, border: '1px solid ' + T.accent, background: T.ghostActive,
                    color: T.text2, fontSize: 12.5, lineHeight: 1.55,
                  },
                },
                  h('span', { style: { color: T.accent, fontWeight: 600 } }, '待作答'),
                  h('span', { style: { flex: '1 1 150px', minWidth: 0 } }, '请在输入框上方的作答卡片完成，提交后这里会自动更新。'),
                ) : null,
                records.length === 0
                  ? h(Hint, null, '还没有答题记录。老师发送题卡后，你的作答会出现在这里。')
                  : h(React.Fragment, null,
                      h('div', {
                        role: 'group', 'aria-label': '按答题状态筛选',
                        style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(74px, 1fr))', gap: 6 },
                      }, tiles.map((tile) => {
                        const active = filter === tile.id
                        return h('button', {
                          key: tile.id, type: 'button', 'aria-pressed': active, 'data-lh-answer-filter': tile.id,
                          onClick: () => setFilter(tile.id),
                          title: '只看：' + tile.label,
                          style: Object.assign({}, tileBase, {
                            borderColor: active ? T.accent : T.borderSoft,
                            background: active ? T.ghostActive : 'transparent',
                            color: T.text,
                          }),
                        },
                          h('span', { style: { fontSize: 17, lineHeight: 1.25, fontWeight: 650, color: active ? T.accent : T.text } }, String(tile.count)),
                          h('span', { style: { fontSize: 11.5, lineHeight: 1.35, color: T.text2, whiteSpace: 'nowrap' } }, tile.label),
                        )
                      })),
                      filtered.length === 0
                        ? h(Hint, null, '当前筛选下没有题目。')
                        : h('div', { 'data-lh-answer-list': '' }, h(HistoryPanel, { questions: filtered, pendingCallId: pendingCallId || null })),
                      h('div', { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.55, paddingTop: 2 } },
                        '点击题目展开题干、你的作答、正确答案与解析。',
                        snapshot.lastUpdatedAt ? ' 最近更新 ' + formatClock(snapshot.lastUpdatedAt) + '。' : '',
                      ),
                    ),
              ),
  )
}

/** Compact always-available entry in a LearnHarness session's header. */
export function AnswerSidebarShortcut(props: { sessionId?: string }) {
  const sessionId = typeof props.sessionId === 'string' ? props.sessionId : ''
  const { snapshot } = useSessionState(sessionId)
  const state = snapshot.state
  const pending = pendingOf(state)
  const placement: 'sidebar' | 'inline' = state?.settings?.answerPlacement === 'inline' ? 'inline' : 'sidebar'
  const lastAutoOpened = React.useRef('')

  // Switching back to sidebar placement is another explicit request to reveal
  // the tab for a still-pending question (closing it manually stays respected).
  React.useEffect(() => {
    if (placement !== 'sidebar') lastAutoOpened.current = ''
  }, [placement])

  // In sidebar placement the answer form lives in this tab. When a new question
  // waits for input, reveal the tab once (wide panes keep the conversation visible).
  React.useEffect(() => {
    if (!sessionId || !state || !pending || placement !== 'sidebar') return
    const callId = pending.callId
    if (!callId || lastAutoOpened.current === callId) return
    const timer = setTimeout(() => {
      if (lastAutoOpened.current === callId) return
      lastAutoOpened.current = callId
      openAnswerSidebar(sessionId)
    }, 180)
    return () => clearTimeout(timer)
  }, [sessionId, pending?.callId, placement, !!state])

  if (!sessionId || !state) return null
  const records = recordsOf(state)
  const waiting = !!pending
  return h('button', {
    type: 'button', 'data-lh-answer-shortcut': '',
    onClick: () => { openAnswerSidebar(sessionId) },
    title: waiting ? '有待作答题卡；点击在右侧边栏查看全部答题情况' : '在右侧边栏查看本会话全部答题记录',
    'aria-label': '打开右侧答题记录（共 ' + records.length + ' 题）',
    style: headerShortcutStyle,
  },
    h('span', { 'aria-hidden': true, style: { width: 6, height: 6, borderRadius: '50%', background: waiting ? T.accent : T.success, flex: '0 0 auto' } }),
    h('span', null, '答题记录'),
    h('span', { style: { fontSize: 11.5, color: T.text3 } }, String(records.length)),
  )
}
