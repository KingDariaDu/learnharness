/** The LearnHarness workbench shown in the conversation's「学习」view. */
import { React, h } from './runtime'
import type { CSSProperties, ReactNode } from 'react'
import { artifactUrl } from './api'
import { useSessionState } from './state-store'
import type { Artifact, PendingQuestion, Plan, SessionState } from './types'
import { HistoryPanel } from './AnswerReveal'
import { PlanGraph } from './PlanGraph'
import { PracticePanel } from './PracticePanel'
import { GraphPanel } from './GraphPanel'
import { PromptsPanel } from './PromptsPanel'
import { SettingsPanel } from './SettingsPanel'
import { openAnswerSidebar } from './answer-sidebar'
import {
  Badge, Button, ErrorNote, Hint, T, cardStyle, formatClock, formatUnknown, modeLabel,
  phaseLabel, sectionTitle,
} from './ui'

const ROOT: CSSProperties = {
  boxSizing: 'border-box', width: '100%', maxWidth: 1120, margin: '0 auto',
  padding: '18px clamp(12px, 3vw, 24px) 28px', display: 'flex', flexDirection: 'column', gap: 14,
  color: T.text, fontFamily: 'inherit', fontSize: 13.5, lineHeight: 1.55, minWidth: 0,
}

const logoStyle: CSSProperties = {
  width: 28, height: 28, borderRadius: 8, background: T.accentFill, color: T.onAccent,
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11.5,
  fontWeight: 700, letterSpacing: '0.02em', flex: '0 0 auto',
}

const TABS: Array<{ id: 'learn' | 'practice' | 'graph' | 'prompts' | 'settings'; label: string }> = [
  { id: 'learn', label: '学习' },
  { id: 'practice', label: '练习' },
  { id: 'graph', label: '知识图谱' },
  { id: 'prompts', label: '提示词' },
  { id: 'settings', label: '设置' },
]
type TabId = typeof TABS[number]['id']

function BrandRow(props: { children?: ReactNode }) {
  return h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
    h('span', { 'aria-hidden': true, style: logoStyle }, 'LH'),
    h('h2', { style: { margin: 0, fontSize: 18, lineHeight: 1.3, fontWeight: 650, color: T.text, letterSpacing: '-0.01em' } }, 'LearnHarness'),
    props.children,
  )
}

function TopBar(props: { state: SessionState; lastUpdatedAt: number | null; busy: boolean; onRefresh: () => void }) {
  const { state, lastUpdatedAt, busy, onRefresh } = props
  const title = typeof state.title === 'string' && state.title.trim() ? state.title.trim() : (state.mode === 'practice' ? '未命名练习' : '未命名学习')
  return h('header', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 12 } },
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6, flex: '1 1 320px', minWidth: 0 } },
      h(BrandRow, null,
        h(Badge, { tone: 'info' }, modeLabel(state.mode)),
        h(Badge, { tone: 'neutral' }, '阶段：' + phaseLabel(state.phase)),
      ),
      h('div', { style: { fontSize: 15, fontWeight: 600, lineHeight: 1.45, color: T.text, wordBreak: 'break-word' } }, title),
    ),
    h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginLeft: 'auto' } },
      h('span', {
        title: '页面可见时每 2.5 秒自动刷新；切到后台会暂停。',
        style: { fontSize: 11.5, color: T.text3, whiteSpace: 'nowrap' },
      }, lastUpdatedAt ? '最近更新 ' + formatClock(lastUpdatedAt) : '尚未更新'),
      h(Button, { variant: 'secondary', disabled: busy, onClick: onRefresh }, busy ? '刷新中…' : '刷新'),
    ),
  )
}

function EmptyStart() {
  return h('div', {
    style: {
      ...cardStyle, padding: '30px 20px', display: 'flex', flexDirection: 'column',
      alignItems: 'center', gap: 8, textAlign: 'center',
    },
  },
    h('div', { style: { fontSize: 16, fontWeight: 650, color: T.text } }, '先发送一条消息开始学习'),
    h('div', { style: { fontSize: 13, color: T.text2, lineHeight: 1.6, maxWidth: 520 } },
      '在对话输入区发送一条消息，老师会先了解你的基础，再制定学习计划。这个页面会自动刷新，无需手动操作。'),
  )
}

const STEPS: Array<{ id: string; label: string }> = [
  { id: 'probe', label: '探底' },
  { id: 'plan', label: '计划' },
  { id: 'teach', label: '教学' },
]

function PhaseStepper(props: { phase?: unknown; mode?: unknown }) {
  const phase = typeof props.phase === 'string' ? props.phase : ''
  const current = STEPS.findIndex((step) => step.id === phase)
  const inPractice = phase === 'practice' || props.mode === 'practice'
  const items: ReactNode[] = []
  STEPS.forEach((step, index) => {
    const done = current >= 0 && index < current
    const active = current >= 0 && index === current
    items.push(h('li', {
      key: step.id,
      'aria-current': active ? 'step' : undefined,
      style: {
        display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 10,
        border: '1px solid ' + (active ? T.accent : T.borderSoft),
        background: active ? T.ghostActive : 'transparent', listStyle: 'none',
      },
    },
      h('span', {
        'aria-hidden': true,
        style: {
          width: 22, height: 22, borderRadius: '50%', display: 'inline-flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 11.5, fontWeight: 650, flex: '0 0 auto',
          background: done ? T.successBg : active ? T.accentFill : 'transparent',
          color: done ? T.success : active ? T.onAccent : T.text3,
          border: done || active ? '1px solid transparent' : '1px solid ' + T.border,
        },
      }, done ? '✓' : String(index + 1)),
      h('span', { style: { display: 'flex', flexDirection: 'column', lineHeight: 1.35 } },
        h('span', { style: { fontSize: 13.5, fontWeight: active ? 650 : 500, color: active ? T.text : done ? T.text2 : T.text3 } }, step.label),
        h('span', { style: { fontSize: 11, color: active ? T.text2 : T.text3, whiteSpace: 'nowrap' } }, done ? '已完成' : active ? '当前阶段' : '未开始'),
      ),
    ))
    if (index < STEPS.length - 1) {
      items.push(h('li', {
        key: 'sep-' + index, 'aria-hidden': true,
        style: { listStyle: 'none', color: T.text3, fontSize: 14, userSelect: 'none' },
      }, '→'))
    }
  })
  return h('section', { style: { ...cardStyle, display: 'flex', flexDirection: 'column', gap: 10 } },
    h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
      h('h3', { style: sectionTitle }, '学习阶段'),
      h('span', { style: { fontSize: 11.5, color: T.text3 } }, '探底 → 计划 → 教学'),
      inPractice ? h(Badge, { tone: 'info' }, '当前：练习') : null,
    ),
    h('ol', { style: { listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } }, items),
    inPractice
      ? h('div', { style: { fontSize: 12, color: T.text2, lineHeight: 1.55 } }, '当前为练习模式，不经过探底 → 计划 → 教学阶段。')
      : null,
  )
}

function AssessmentSection(props: { value: unknown }) {
  const text = formatUnknown(props.value)
  const [open, setOpen] = React.useState(false)
  if (!text.trim()) return null
  return h('section', { style: { ...cardStyle, display: 'flex', flexDirection: 'column', gap: 8 } },
    h('button', {
      type: 'button', 'aria-expanded': open, onClick: () => setOpen((value) => !value),
      style: {
        display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: 0, border: 'none',
        background: 'transparent', color: 'inherit', cursor: 'pointer', font: 'inherit', textAlign: 'left',
      },
    },
      h('span', { 'aria-hidden': true, style: { color: T.text3, fontSize: 12, width: 10, flex: '0 0 auto' } }, open ? '▾' : '▸'),
      h('span', { style: sectionTitle }, '探底评估'),
      h('span', { style: { marginLeft: 'auto', fontSize: 11.5, color: T.text3 } }, open ? '收起' : '展开查看'),
    ),
    open
      ? h('pre', {
          style: {
            margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
            fontSize: 12, lineHeight: 1.6, color: T.text, background: T.codeBg,
            border: '1px solid ' + T.borderSoft, borderRadius: 8, padding: '10px 12px',
            maxHeight: 300, overflow: 'auto',
          },
        }, text)
      : null,
  )
}

function PlanSection(props: { plan: Plan | null | undefined }) {
  const plan = props.plan
  const nodes = plan && Array.isArray(plan.nodes)
    ? plan.nodes.filter((node) => !!node && typeof node === 'object' && typeof node.id === 'string')
    : []
  const hasPlan = nodes.length > 0 && plan
  return h('section', { style: { ...cardStyle, display: 'flex', flexDirection: 'column', gap: 10 } },
    h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
      h('h3', { style: sectionTitle }, '学习计划'),
      hasPlan && typeof plan.version === 'number' ? h(Badge, { tone: 'neutral' }, 'v' + plan.version) : null,
    ),
    hasPlan
      ? h(PlanGraph, { plan })
      : h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
          h('div', { style: { fontSize: 13.5, fontWeight: 600, color: T.text } }, '等待老师制定计划'),
          h('div', { style: { fontSize: 12, color: T.text2, lineHeight: 1.6 } }, '完成探底后，老师会制定学习计划，并在这里画出知识点依赖图。'),
        ),
  )
}

function ArtifactCard(props: { sessionId: string; artifact: Artifact }) {
  const artifact = props.artifact
  const [open, setOpen] = React.useState(false)
  const isVisual = artifact.kind === 'visual'
  const title = typeof artifact.title === 'string' && artifact.title ? artifact.title : '演示 ' + artifact.id
  const url = artifactUrl(props.sessionId, artifact.id)
  return h('div', {
    style: {
      border: '1px solid ' + T.borderSoft, borderRadius: 10, background: T.base,
      padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0,
    },
  },
    h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
      h('div', { style: { flex: '1 1 200px', minWidth: 0 } },
        h('div', { style: { fontSize: 13, fontWeight: 600, color: T.text, wordBreak: 'break-word' } }, title),
        artifact.brief
          ? h('div', { style: { fontSize: 12, color: T.text2, lineHeight: 1.55, marginTop: 2, whiteSpace: 'pre-wrap', wordBreak: 'break-word' } }, artifact.brief)
          : null,
      ),
      h(Badge, { tone: 'neutral' }, isVisual ? '图示' : '演示'),
      h(Button, { variant: 'secondary', onClick: () => setOpen((value) => !value), style: { padding: '3px 10px', fontSize: 12 } }, open ? '收起预览' : '查看预览'),
    ),
    open
      ? isVisual
        ? h('img', {
            src: url, alt: title, loading: 'lazy',
            style: { display: 'block', maxWidth: '100%', height: 'auto', borderRadius: 8, border: '1px solid ' + T.borderSoft, background: '#fff' },
          })
        : h('iframe', {
            src: url, title: title + '（演示）', sandbox: 'allow-scripts', loading: 'lazy',
            style: { display: 'block', width: '100%', height: 360, border: '1px solid ' + T.borderSoft, borderRadius: 8, background: '#fff' },
          })
      : null,
  )
}

function ArtifactsSection(props: { sessionId: string; artifacts?: Artifact[] }) {
  const artifacts = Array.isArray(props.artifacts)
    ? props.artifacts.filter((artifact) => !!artifact && typeof artifact === 'object' && typeof artifact.id === 'string')
    : []
  if (artifacts.length === 0) return null
  return h('section', { style: { ...cardStyle, display: 'flex', flexDirection: 'column', gap: 8 } },
    h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
      h('h3', { style: sectionTitle }, '演示与图示'),
      h(Badge, { tone: 'neutral' }, String(artifacts.length)),
    ),
    artifacts.map((artifact, index) => h(ArtifactCard, {
      key: artifact.id + ':' + index, sessionId: props.sessionId, artifact,
    })),
  )
}

function panelStyle(visible: boolean): CSSProperties {
  return { display: visible ? 'flex' : 'none', flexDirection: 'column', gap: 14, minWidth: 0 }
}

export function LearnHarnessView(props: { sessionId?: string }) {
  const sessionId = typeof props.sessionId === 'string' ? props.sessionId : ''
  const { snapshot, store } = useSessionState(sessionId)
  const [tab, setTab] = React.useState<TabId>('learn')
  const [manualBusy, setManualBusy] = React.useState(false)
  const state = snapshot.state
  const pending: PendingQuestion | null = state && state.pending && typeof state.pending === 'object' ? state.pending : null
  const pendingCallId = pending && typeof pending.callId === 'string' ? pending.callId : ''

  const scrollToDock = React.useCallback((): void => {
    try {
      const target = document.querySelector('[data-lh-answer-dock="pending"]')
      if (target && typeof (target as HTMLElement).scrollIntoView === 'function') {
        (target as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    } catch {}
  }, [])

  React.useEffect(() => {
    if (!pendingCallId) return
    const timer = setTimeout(scrollToDock, 220)
    return () => clearTimeout(timer)
  }, [pendingCallId, scrollToDock])

  // A practice session has its own dedicated panel; open it by default once its state arrives.
  // This effect runs only when the mode changes, so the learner can still navigate back to 学习.
  React.useEffect(() => {
    if (state && state.mode === 'practice') setTab((current) => current === 'learn' ? 'practice' : current)
  }, [state?.mode, sessionId])

  async function manualRefresh(): Promise<void> {
    if (manualBusy) return
    setManualBusy(true)
    try {
      if (store) await store.refresh()
    } finally {
      setManualBusy(false)
    }
  }

  if (!sessionId) {
    return h('div', { style: ROOT },
      h('div', { style: { ...cardStyle, padding: '24px 18px', color: T.text2 } }, '无法确定当前会话，请重新打开这个会话。'))
  }

  if (!state) {
    return h('div', { style: ROOT },
      h(BrandRow, null),
      snapshot.status === 'error'
        ? h(ErrorNote, {
            message: '学习状态加载失败：' + (snapshot.error ?? '未知错误'),
            onRetry: () => { void store?.refresh() },
          })
        : snapshot.status === 'empty'
          ? h(EmptyStart, null)
          : h(Hint, null, '正在加载学习状态…'),
    )
  }

  const questionsCount = Array.isArray(state.questions) ? state.questions.length : 0

  const learnContent = h('div', { style: { display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 } },
    pending
      ? h('div', {
          role: 'status',
          style: {
            display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, padding: '10px 12px',
            borderRadius: 10, border: '1px solid ' + T.accent, background: T.ghostActive,
          },
        },
          h(Badge, { tone: 'info' }, '等待作答'),
          h('span', { style: { flex: '1 1 180px', minWidth: 0, fontSize: 12.5, color: T.text2, lineHeight: 1.55 } },
            '题卡已发送，请在输入区的「待作答」卡片中完成。',
            pending.question && typeof pending.question.question === 'string'
              ? h('span', {
                  style: {
                    display: 'block', color: T.text, fontWeight: 500, whiteSpace: 'nowrap',
                    overflow: 'hidden', textOverflow: 'ellipsis',
                  },
                }, pending.question.question)
              : null,
          ),
          h(Button, { variant: 'secondary', onClick: scrollToDock, style: { padding: '4px 10px', fontSize: 12 } }, '定位到题卡'),
        )
      : null,
    h(PhaseStepper, { phase: state.phase, mode: state.mode }),
    state.goal && typeof state.goal === 'string' && state.goal.trim()
      ? h('section', { style: { ...cardStyle, display: 'flex', flexDirection: 'column', gap: 6 } },
          h('h3', { style: sectionTitle }, '学习目标'),
          h('div', { style: { fontSize: 13, lineHeight: 1.6, color: T.text, whiteSpace: 'pre-wrap', wordBreak: 'break-word' } }, state.goal),
        )
      : null,
    h(AssessmentSection, { value: state.probeAssessment }),
    h(PlanSection, { plan: state.plan }),
    h(ArtifactsSection, { sessionId, artifacts: state.artifacts }),
    h('section', null,
      h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 8 } },
        h('h3', { style: sectionTitle }, '答题历史'),
        h(Badge, { tone: 'neutral' }, String(questionsCount)),
        h(Button, {
          variant: 'secondary', title: '在 DSH 右侧边栏打开本会话答题记录，聊天时也能随时查看',
          onClick: () => { openAnswerSidebar(sessionId) },
          style: { marginLeft: 'auto', padding: '3px 10px', fontSize: 12 },
        }, '在侧栏查看'),
      ),
      h(HistoryPanel, { questions: state.questions, pendingCallId: pendingCallId || null }),
    ),
  )

  return h('div', { style: ROOT },
    h(TopBar, {
      state, lastUpdatedAt: snapshot.lastUpdatedAt, busy: manualBusy,
      onRefresh: () => { void manualRefresh() },
    }),
    snapshot.error
      ? h(ErrorNote, {
          message: '状态刷新失败：' + snapshot.error + '（当前显示上次成功获取的数据）',
          onRetry: () => { void store?.refresh() },
        })
      : null,
    h('div', {
      role: 'tablist', 'aria-label': 'LearnHarness 面板',
      style: { display: 'flex', flexWrap: 'wrap', gap: 4, borderBottom: '1px solid ' + T.borderSoft, paddingBottom: 6 },
    },
      TABS.map((item) => {
        const selected = tab === item.id
        return h('button', {
          key: item.id, type: 'button', role: 'tab', id: 'lh-tab-' + item.id,
          'aria-selected': selected, 'aria-controls': 'lh-panel-' + item.id,
          onClick: () => setTab(item.id),
          style: {
            padding: '6px 12px', borderRadius: 8, border: '1px solid ' + (selected ? T.border : 'transparent'),
            background: selected ? T.ghostActive : 'transparent', color: selected ? T.text : T.text2,
            fontFamily: 'inherit', fontSize: 13, fontWeight: selected ? 650 : 500, cursor: 'pointer',
          },
        }, item.label)
      }),
    ),
    h('div', {
      role: 'tabpanel', id: 'lh-panel-' + tab, 'aria-labelledby': 'lh-tab-' + tab,
      style: { outline: 'none', minWidth: 0 },
    },
      h('div', { style: panelStyle(tab === 'learn') }, learnContent),
      h('div', { style: panelStyle(tab === 'practice') },
        h(PracticePanel, { key: sessionId + ':practice', sessionId, active: tab === 'practice' })),
      h('div', { style: panelStyle(tab === 'graph') },
        h(GraphPanel, { key: sessionId + ':graph', sessionId, active: tab === 'graph' })),
      h('div', { style: panelStyle(tab === 'prompts') },
        h(PromptsPanel, { key: sessionId + ':prompts', sessionId, active: tab === 'prompts' })),
      h('div', { style: panelStyle(tab === 'settings') },
        h(SettingsPanel, { key: sessionId + ':settings', sessionId })),
    ),
  )
}
