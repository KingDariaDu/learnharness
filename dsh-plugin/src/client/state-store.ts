/** A tiny per-session polling store shared by the workbench view and the composer dock. */
import { React } from './runtime'
import { errorMessage, fetchState } from './api'
import type { SessionState } from './types'

export type StateStatus = 'loading' | 'empty' | 'ready' | 'error'

export interface StateSnapshot {
  status: StateStatus
  state: SessionState | null
  error: string | null
  lastUpdatedAt: number | null
  refreshing: boolean
}

const INITIAL: StateSnapshot = { status: 'loading', state: null, error: null, lastUpdatedAt: null, refreshing: false }
const POLL_MS = 2500
const IDLE_POLL_MS = 5000

function documentVisible(): boolean {
  return typeof document === 'undefined' || document.visibilityState !== 'hidden'
}

export class SessionStateStore {
  readonly sessionId: string
  private snapshot: StateSnapshot = INITIAL
  private listeners = new Set<() => void>()
  private timer: ReturnType<typeof setTimeout> | null = null
  private inFlight: Promise<void> | null = null

  private onVisibility = (): void => {
    if (documentVisible()) void this.refresh(true)
  }

  constructor(sessionId: string) {
    this.sessionId = sessionId
  }

  getSnapshot = (): StateSnapshot => this.snapshot

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    if (this.listeners.size === 1) this.start()
    return () => {
      this.listeners.delete(listener)
      if (this.listeners.size === 0) this.stop()
    }
  }

  private start(): void {
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this.onVisibility)
    void this.refresh(true)
  }

  private stop(): void {
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', this.onVisibility)
    if (this.timer !== null) { clearTimeout(this.timer); this.timer = null }
  }

  private schedule(): void {
    if (this.timer !== null) { clearTimeout(this.timer); this.timer = null }
    if (this.listeners.size === 0) return
    const delay = this.snapshot.status === 'ready' ? POLL_MS : IDLE_POLL_MS
    this.timer = setTimeout(() => {
      this.timer = null
      if (this.listeners.size === 0) return
      if (!documentVisible()) { this.schedule(); return }
      void this.refresh(true)
    }, delay)
  }

  private publish(patch: Partial<StateSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch }
    for (const listener of Array.from(this.listeners)) {
      try { listener() } catch (error) {
        try { console.error('[learnharness-dsh] state listener failed:', error) } catch {}
      }
    }
  }

  /** Apply an authoritative state object returned by a POST response. */
  applyState(state: SessionState | null | undefined): void {
    if (!state) return
    this.publish({ status: 'ready', state, error: null, lastUpdatedAt: Date.now() })
  }

  /** Fetch now. Concurrent calls share the in-flight request. */
  refresh(silent = false): Promise<void> {
    if (this.inFlight) return this.inFlight
    if (silent && !documentVisible()) { this.schedule(); return Promise.resolve() }
    this.inFlight = this.run()
    return this.inFlight
  }

  private async run(): Promise<void> {
    this.publish({ refreshing: true })
    try {
      const state = await fetchState(this.sessionId)
      if (state === null) {
        this.publish({ status: 'empty', state: null, error: null, refreshing: false })
      } else {
        this.publish({ status: 'ready', state, error: null, refreshing: false, lastUpdatedAt: Date.now() })
      }
    } catch (error) {
      const message = errorMessage(error)
      if (this.snapshot.state) this.publish({ refreshing: false, error: message })
      else this.publish({ status: 'error', error: message, refreshing: false })
    } finally {
      this.inFlight = null
      this.schedule()
    }
  }
}

const stores = new Map<string, SessionStateStore>()

export function getStateStore(sessionId: string): SessionStateStore {
  let store = stores.get(sessionId)
  if (!store) { store = new SessionStateStore(sessionId); stores.set(sessionId, store) }
  return store
}

const NOOP_SUBSCRIBE = (): (() => void) => () => {}
const getInitialSnapshot = (): StateSnapshot => INITIAL

/** Subscribe a component to the shared per-session state store. */
export function useSessionState(sessionId: string | null | undefined): { snapshot: StateSnapshot; store: SessionStateStore | null } {
  const id = typeof sessionId === 'string' ? sessionId : ''
  const store = React.useMemo(() => (id ? getStateStore(id) : null), [id])
  const snapshot = React.useSyncExternalStore(
    store ? store.subscribe : NOOP_SUBSCRIBE,
    store ? store.getSnapshot : getInitialSnapshot,
    store ? store.getSnapshot : getInitialSnapshot,
  )
  return { snapshot, store }
}
