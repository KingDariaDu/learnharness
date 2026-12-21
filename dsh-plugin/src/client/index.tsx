// LearnHarness for DSH - browser client entry. Registers the learner workbench, the
// composer-dock answer card and fixed-copy safe tool cards (six keyed tool views).
import { h } from './runtime'
import { ErrorBoundary } from './ui'
import { LearnHarnessView } from './Workbench'
import { LearnHarnessDock } from './Dock'
import { SafeLearningTool } from './ToolView'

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

const inject = ['slots']

function apply(ctx: any): void {
  ctx.slots.inject('conversation.view', () => ctx.slots.register({
    name: 'conversation.view',
    id: 'learnharness',
    order: 30,
    label: () => '学习',
  }, View))

  ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
    name: 'conversation.composer.dock',
    id: 'learnharness-answer-dock',
    order: 60,
  }, Dock))

  ctx.slots.inject('tool.call.toolview', function* () {
    for (const key of SAFE_TOOL_KEYS) {
      yield ctx.slots.register({ name: 'tool.call.toolview', key }, ToolView)
    }
  })
}

module.exports = { inject, apply }
