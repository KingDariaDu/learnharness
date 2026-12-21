/** Module-local bridge from views to the DSH right-sidebar service bound in apply(). */

export type AnswerSidebarOpener = (sessionId: string) => void
let opener: AnswerSidebarOpener | null = null

export function setAnswerSidebarOpener(next: AnswerSidebarOpener): () => void {
  opener = next
  return () => { if (opener === next) opener = null }
}

/** Open (or reveal) the current session's answer-history tab. */
export function openAnswerSidebar(sessionId: string): boolean {
  if (!sessionId || !opener) return false
  try {
    opener(sessionId)
    return true
  } catch (error) {
    try { console.error('[learnharness-dsh] could not open the answer sidebar:', error) } catch {}
    return false
  }
}
