/** Pure client-side gate: LearnHarness UI belongs only to its two DSH agent presets. */

export const LEARNHARNESS_AGENT_PRESETS = ['learnharness', 'learnharness-practice'] as const

/** The agentPreset projection is the preset's stable id, or null/undefined before selection. */
export function isLearnHarnessPreset(value: unknown): boolean {
  return value === 'learnharness' || value === 'learnharness-practice'
}

interface ObservableValue {
  getSnapshot(): unknown
  subscribe(listener: () => void): () => void
}

interface SessionFaceLike {
  projections?: { faceOf(key: string): ObservableValue }
}

export interface PresenceContext {
  uiSession: { adapter: { current: ObservableValue } }
  sessions: { binding(sessionId: string): { session?: SessionFaceLike } | undefined }
}

/**
 * Follow the DSH main-view session and its agentPreset projection without opening
 * history or retaining a session. Reports only actual preset eligibility changes.
 * Returns a synchronous subscription disposer; it does not report a final false.
 */
export function observeLearnHarnessPresence(ctx: PresenceContext, onChange: (active: boolean) => void): () => void {
  let active = false
  let disposed = false
  let face: ObservableValue | undefined
  let stopPreset: () => void = () => {}

  const sync = (): void => {
    if (disposed) return
    const current = ctx.uiSession.adapter.current.getSnapshot() as { key?: unknown } | undefined
    const sessionId = typeof current?.key === 'string' && current.key ? current.key : ''
    const binding = sessionId ? ctx.sessions.binding(sessionId) : undefined
    const projections = binding?.session?.projections
    const nextFace = projections && typeof projections.faceOf === 'function' ? projections.faceOf('agentPreset') : undefined
    if (nextFace !== face) {
      stopPreset()
      face = nextFace
      stopPreset = nextFace && typeof nextFace.subscribe === 'function' ? nextFace.subscribe(sync) : () => {}
    }
    let preset: unknown
    try { preset = face?.getSnapshot() } catch { preset = undefined }
    const next = isLearnHarnessPreset(preset)
    if (next !== active) {
      active = next
      onChange(active)
    }
  }

  const stopCurrent = ctx.uiSession.adapter.current.subscribe(sync)
  sync()
  return () => {
    if (disposed) return
    disposed = true
    stopCurrent()
    stopPreset()
    face = undefined
  }
}
