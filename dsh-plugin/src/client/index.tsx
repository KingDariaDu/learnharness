// LearnHarness for DSH - browser client entry. Registers the learner workbench, the
// above-composer answer card and fixed-copy safe tool cards (six keyed tool views).
import { h } from './runtime'
import { ErrorBoundary } from './ui'
import { LearnHarnessView } from './Workbench'
import { LearnHarnessDock } from './Dock'
import { SafeLearningTool } from './ToolView'
import { AnswerHistoryPanel, AnswerSidebarShortcut, ANSWER_TAB_ID, ANSWER_TAB_KIND, ANSWER_TAB_TITLE } from './AnswerSidebar'
import { setAnswerSidebarOpener } from './answer-sidebar'
import { isLearnHarnessPreset, observeLearnHarnessPresence } from './session-scope'

const SAFE_TOOL_KEYS = ['quiz', 'explain', 'probe', 'recall', 'problem', 'conclude']

// Session-scoped DSH slots also supply useProjection. Every LearnHarness surface
// is fail-closed: without a matching agentPreset it mounts no state store and
// starts no LearnHarness request. The learner tab and sidebar type are also
// registered only while the main-view session has a matching preset, because
// DSH 0.4's view tabs and right-sidebar guide are global registries.
interface SessionProps {
  sessionId?: string
  useProjection?: (key: string) => unknown
}

function isCurrentScopeLearnHarness(props: SessionProps): boolean {
  return typeof props.useProjection === 'function' && isLearnHarnessPreset(props.useProjection('agentPreset'))
}

function View(props: SessionProps) {
  if (!isCurrentScopeLearnHarness(props)) return null
  return h(ErrorBoundary, { fallbackLabel: '学习工作台' }, h(LearnHarnessView, props))
}

function Dock(props: SessionProps) {
  if (!isCurrentScopeLearnHarness(props)) return null
  return h(ErrorBoundary, { fallbackLabel: '待作答题卡' }, h(LearnHarnessDock, props))
}

function ToolView(props: { toolName?: unknown; phase?: unknown }) {
  return h(ErrorBoundary, { fallbackLabel: '学习工具卡片' }, h(SafeLearningTool, props))
}

function AnswerSidebarView(props: SessionProps) {
  if (!isCurrentScopeLearnHarness(props)) return null
  return h(ErrorBoundary, { fallbackLabel: '答题记录侧栏' }, h(AnswerHistoryPanel, props))
}

function HeaderAnswersShortcut(props: SessionProps) {
  if (!isCurrentScopeLearnHarness(props)) return null
  return h(ErrorBoundary, { fallbackLabel: '答题记录入口' }, h(AnswerSidebarShortcut, props))
}

const inject = ['slots', 'sidebarRightTabs', 'sidebarRight', 'sessions', 'uiSession']

function apply(ctx: any): void {
  // conversation.composer.dock is the ambient statistics row BELOW the card.
  // conversation.input.dock is the in-flow, full-width area ABOVE the composer;
  // put the actionable question card there, where it cannot cover the chat or
  // the composer controls. Dock and the other static surfaces above/below are
  // preset-checked per session before any of their state hooks mount.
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

  // The slot stays registered so an already-open body gets the preset gate too;
  // only LearnHarness-preset sessions can get a tab type, guide entry, or opener.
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

  ctx.effect(() => {
    let disposeSurface: (() => void) | undefined
    let wantedActive = false
    let scheduled = false
    let disposed = false

    const mountSurface = (): (() => void) => {
      const cleanups: Array<() => void> = []
      const cleanup = (): void => {
        while (cleanups.length > 0) {
          try { cleanups.pop()?.() } catch (error) {
            console.error('[learnharness-dsh] preset surface cleanup failed:', error)
          }
        }
      }
      try {
        cleanups.push(ctx.slots.inject('conversation.view', () => ctx.slots.register({
          name: 'conversation.view',
          id: 'learnharness',
          order: 30,
          label: () => '学习',
        }, View)))

        // Current-session answer history as a real DSH right-sidebar page. The tab
        // type is offered both in the guide and through explicit shortcuts, and
        // its guide data exists only for LearnHarness-preset sessions.
        cleanups.push(ctx.sidebarRightTabs.register({
          id: ANSWER_TAB_ID,
          kind: ANSWER_TAB_KIND,
          title: () => ANSWER_TAB_TITLE,
          guide: [{
            id: 'answers',
            order: 70,
            title: () => ANSWER_TAB_TITLE,
            description: () => '查看本会话全部题卡、作答与解析',
          }],
        }))
        return cleanup
      } catch (error) {
        cleanup()
        throw error
      }
    }

    const applyPresetState = (): void => {
      if (wantedActive === (disposeSurface !== undefined)) return
      if (!wantedActive) {
        const dispose = disposeSurface
        disposeSurface = undefined
        try { dispose?.() } catch (error) {
          console.error('[learnharness-dsh] preset surface cleanup failed:', error)
        }
        return
      }
      try { disposeSurface = mountSurface() } catch (error) {
        disposeSurface = undefined
        console.error('[learnharness-dsh] preset surface mount failed:', error)
      }
    }

    // DSH 0.4's ui-conversation refreshes every tracked binding when the
    // conversation.view slot changes. Right after a main-view switch the
    // previously tracked draft can already be gone from sessions.binding(),
    // so a synchronous register/unregister there throws inside DSH's own
    // restoreView(). Let the current-session transaction finish first; only the
    // latest desired state matters, and cleanup cancels a queued transition.
    const setPresetEnabled = (enabled: boolean): void => {
      wantedActive = enabled
      if (scheduled || disposed) return
      scheduled = true
      queueMicrotask(() => {
        scheduled = false
        if (!disposed) applyPresetState()
      })
    }

    let stopPresence: (() => void) | undefined
    try { stopPresence = observeLearnHarnessPresence(ctx, setPresetEnabled) } catch (error) {
      console.error('[learnharness-dsh] preset gate failed:', error)
    }
    return () => {
      disposed = true
      stopPresence?.()
      const dispose = disposeSurface
      disposeSurface = undefined
      dispose?.()
    }
  }, 'learnharness-dsh: preset-gated learner surfaces')
}

module.exports = { inject, apply }
