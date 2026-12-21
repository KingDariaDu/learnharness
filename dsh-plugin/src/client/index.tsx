// LearnHarness for DSH - browser client entry. Registers the learner workbench, the
// above-composer answer card and fixed-copy safe tool cards (six keyed tool views).
import { h } from './runtime'
import { ErrorBoundary } from './ui'
import { LearnHarnessView } from './Workbench'
import { LearnHarnessDock } from './Dock'
import { SafeLearningTool } from './ToolView'
import { AnswerHistoryPanel, AnswerSidebarShortcut, ANSWER_TAB_ID, ANSWER_TAB_KIND, ANSWER_TAB_TITLE } from './AnswerSidebar'
import { setAnswerSidebarOpener } from './answer-sidebar'

const SAFE_TOOL_KEYS = ['quiz', 'explain', 'probe', 'recall', 'problem', 'conclude']

interface SessionProps { sessionId?: string }

function View(props: SessionProps) {
  return h(ErrorBoundary, { fallbackLabel: '学习工作台' }, h(LearnHarnessView, props))
}

function Dock(props: SessionProps) {
  return h(ErrorBoundary, { fallbackLabel: '待作答题卡' }, h(LearnHarnessDock, props))
}

function ToolView(props: { toolName?: unknown; phase?: unknown }) {
  return h(ErrorBoundary, { fallbackLabel: '学习工具卡片' }, h(SafeLearningTool, props))
}

function AnswerSidebarView(props: SessionProps) {
  return h(ErrorBoundary, { fallbackLabel: '答题记录侧栏' }, h(AnswerHistoryPanel, props))
}

function HeaderAnswersShortcut(props: SessionProps) {
  return h(ErrorBoundary, { fallbackLabel: '答题记录入口' }, h(AnswerSidebarShortcut, props))
}

const inject = ['slots', 'sidebarRightTabs', 'sidebarRight']

function apply(ctx: any): void {
  ctx.slots.inject('conversation.view', () => ctx.slots.register({
    name: 'conversation.view',
    id: 'learnharness',
    order: 30,
    label: () => '学习',
  }, View))

  // conversation.composer.dock is the ambient statistics row BELOW the card.
  // conversation.input.dock is the in-flow, full-width area ABOVE the composer;
  // put the actionable question card there, where it cannot cover the chat or
  // the composer controls.
  ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
    name: 'conversation.input.dock',
    id: 'learnharness-answer-dock',
    order: 80,
  }, Dock))

  ctx.slots.inject('tool.call.toolview', function* () {
    for (const key of SAFE_TOOL_KEYS) {
      yield ctx.slots.register({ name: 'tool.call.toolview', key }, ToolView)
    }
  })

  // Current-session answer history as a real DSH right-sidebar page. The tab
  // type is offered both in the sidebar guide and through explicit shortcuts.
  ctx.effect(() => ctx.sidebarRightTabs.register({
    id: ANSWER_TAB_ID,
    kind: ANSWER_TAB_KIND,
    title: () => ANSWER_TAB_TITLE,
    guide: [{
      id: 'answers',
      order: 70,
      title: () => ANSWER_TAB_TITLE,
      description: () => '查看本会话全部题卡、作答与解析',
    }],
  }), 'learnharness: answer sidebar tab')

  ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
    name: 'sidebar.right.pane.tab',
    key: ANSWER_TAB_ID,
  }, AnswerSidebarView))

  ctx.effect(() => setAnswerSidebarOpener((sessionId: string) => {
    if (!ctx.sidebarRight || typeof ctx.sidebarRight.openTabIn !== 'function') {
      throw new Error('DSH right sidebar is unavailable')
    }
    ctx.sidebarRight.openTabIn(sessionId, ANSWER_TAB_KIND)
  }), 'learnharness: answer sidebar opener')

  ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
    name: 'conversation.session.header.utilities',
    id: 'learnharness-answer-records',
    order: 40,
  }, HeaderAnswersShortcut))
}

module.exports = { inject, apply }
