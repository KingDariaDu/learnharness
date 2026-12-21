import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SessionState } from './store.ts'
import { dataDir } from './store.ts'

const here = dirname(fileURLToPath(import.meta.url))

export type AgentPhase = 'prober' | 'teacher' | 'practice'

export function promptDir(): string {
  const candidates = [process.env.LEARNHARNESS_PROMPT_DIR, join(here, 'prompts'), join(here, '..', 'prompts'), join(here, '..', '..', 'prompts'), join(here, '..', '..', '..', 'dsh-plugin', 'prompts')]
  for (const c of candidates) if (c && existsSync(join(c, 'teacher')) && existsSync(join(c, 'practice'))) return c
  return join(here, 'prompts')
}

const SHARED_WITHOUT_SAVED_EVIDENCE = (shared: string[]) => shared.filter(f => f !== '18-saved-session-evidence.md')

export function sourcePromptKeys(phase: AgentPhase): string[] {
  const dir = promptDir()
  const readDir = (sub: string): string[] => {
    try { return readdirSync(join(dir, sub)).filter(f => /^\d+-[\w.-]+\.md$/.test(f)).sort().map(f => sub + '/' + f) } catch { return [] }
  }
  const shared = SHARED_WITHOUT_SAVED_EVIDENCE(readDir('shared'))
  if (phase === 'practice') {
    const allow = new Set(['10-voice.md','15-accuracy.md','16-mental-model.md','17-learning-evidence.md','35-side-conversations.md','40-formatting.md'])
    return [...readDir('practice'), ...shared.filter(k => allow.has(k.split('/')[1]!))]
  }
  if (phase === 'prober') return [...readDir('prober'), ...shared]
  return [...readDir('teacher'), ...shared]
}

export function readPromptSource(key: string): string {
  try { return readFileSync(join(promptDir(), key), 'utf8') } catch { return '' }
}

export function readPromptOverride(key: string): string | null {
  const file = join(dataDir(), 'prompts', key)
  try { return existsSync(file) ? readFileSync(file, 'utf8') : null } catch { return null }
}

export function writePromptOverride(key: string, text: string | null): void {
  // Only source segment keys are writable.
  if (!sourcePromptKeys('prober').includes(key) && !sourcePromptKeys('teacher').includes(key) && !sourcePromptKeys('practice').includes(key)) throw new Error('unknown prompt segment: ' + key)
  const file = join(dataDir(), 'prompts', key)
  if (text === null) { try { rmSync(file) } catch {} ; return }
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text, 'utf8')
}

export function phaseForState(state: SessionState): AgentPhase {
  if (state.mode === 'practice') return 'practice'
  if (state.phase === 'probe') return 'prober'
  return 'teacher'
}

export function composePrompts(state: SessionState): string {
  const phase = phaseForState(state)
  const pieces: string[] = []
  for (const key of sourcePromptKeys(phase)) {
    let text = readPromptSource(key)
    const file = join(dataDir(), 'prompts', key)
    if (state.settings.promptOverrides?.[key] === true) {
      try { if (existsSync(file)) text = readFileSync(file, 'utf8') } catch {}
    }
    const trimmed = text.trim()
    if (trimmed) pieces.push(trimmed)
  }
  return pieces.join('\n\n---\n\n')
}

export function promptSegmentInfo(state: SessionState) {
  const phase = phaseForState(state)
  return sourcePromptKeys(phase).map(key => {
    const overrideExists = existsSync(join(dataDir(), 'prompts', key))
    const enabled = state.settings.promptOverrides?.[key] === true
    const def = readPromptSource(key)
    let override: string | undefined
    try { override = overrideExists ? readFileSync(join(dataDir(), 'prompts', key), 'utf8') : undefined } catch {}
    return { key, phase, default: def, override, enabled, overrideExists, effective: enabled && override !== undefined ? override : def }
  })
}
