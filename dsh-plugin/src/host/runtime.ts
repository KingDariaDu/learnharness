/** Process-wide coordination shared by the separately bundled host and preset entrypoints. */
export interface AnswerWaiter {
  sessionId: string
  callId: string
  questionId: string
  resolve: (answer: any) => void
  reject: (error: any) => void
  cleanup?: () => void
}

export interface LearnHarnessRuntime {
  waiters: Map<string, AnswerWaiter>
  /** Deliver a late answer to an idle / cold session. Returns true when accepted. */
  wake?: (sessionId: string, text: string) => Promise<boolean>
  /** UI navigation hints set by the host route layer (optional, for tests/diagnostics). */
  lastWake?: { sessionId: string; at: string; ok: boolean; error?: string }
}

const KEY = Symbol.for('learnharness-dsh.runtime.v1')
export function runtime(): LearnHarnessRuntime {
  const g = globalThis as any
  if (!g[KEY]) g[KEY] = { waiters: new Map() } satisfies LearnHarnessRuntime
  return g[KEY] as LearnHarnessRuntime
}
