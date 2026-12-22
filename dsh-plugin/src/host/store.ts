import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

export type Mode = 'learn' | 'practice'
export type LearnPhase = 'probe' | 'plan' | 'teach'
export type Phase = LearnPhase | 'practice'

export type AnswerPlacement = 'sidebar' | 'inline'

export interface Settings {
  answerPlacement: AnswerPlacement
  quizMechanics: 'choice' | 'free'
  graphTools: boolean
  autoExtract: boolean
  promptOverrides: Record<string, boolean>
}

export interface QuestionRecord {
  callId: string
  questionId: string
  tool: string
  question: any
  askedAt: string
  answer?: any
  answeredAt?: string
}

export interface PendingQuestion { callId: string; tool: string; questionId: string; question: any; askedAt: string }

export interface PracticeProblem {
  id: string; statement: string; mode: string; target?: string[]; modelSolution: string; createdAt: string
}

export interface PracticeAttempt { at: string; text: string }

export interface PracticeConclusion {
  at: string; problemId: string; outcome: string; verdict: string; rung?: string | null;
  missClass?: string | null; retest: boolean; statement: string; modelSolution: string; attempts: PracticeAttempt[]
}

export interface PracticeState {
  active: { problem: PracticeProblem; attempts: PracticeAttempt[] } | null
  concluded: PracticeConclusion[]
}

export interface SessionState {
  version: 1
  sessionId: string
  mode: Mode
  phase: Phase
  title?: string
  goal?: string
  probeAssessment?: any
  plan?: { nodes: Array<{ id: string; title: string }>; edges: Array<{ from: string; to: string }>; version: number }
  questions: QuestionRecord[]
  pending?: PendingQuestion | null
  practice: PracticeState
  artifacts?: Array<{ id: string; kind: 'demo' | 'visual'; title: string; brief: string; file: string; createdAt: string }>
  settings: Settings
  transcript?: string
  extractedSeq?: number
  lastModel?: { provider: string; model: string; reasoningEffort?: string }
  createdAt: string
  updatedAt: string
}

export function dataDir(): string {
  if (process.env.LEARNHARNESS_DSH_DATA_DIR) return process.env.LEARNHARNESS_DSH_DATA_DIR
  const home = process.env.DSH_HOME || join(homedir(), '.dsh')
  return join(home, 'learnharness-dsh')
}

export function sessionFilePath(sessionId: string): string {
  return join(dataDir(), 'sessions', createHash('sha1').update(sessionId).digest('hex') + '.json')
}

export function defaultSettings(): Settings {
  return { answerPlacement: 'sidebar', quizMechanics: 'choice', graphTools: true, autoExtract: true, promptOverrides: {} }
}

export function newSessionState(sessionId: string, mode: Mode): SessionState {
  const now = new Date().toISOString()
  return {
    version: 1, sessionId, mode, phase: mode === 'practice' ? 'practice' : 'probe',
    questions: [], pending: null,
    practice: { active: null, concluded: [] },
    artifacts: [],
    settings: defaultSettings(), createdAt: now, updatedAt: now,
  }
}

const cache = new Map<string, SessionState>()

function normalize(sessionId: string, raw: any): SessionState {
  const base = newSessionState(sessionId, raw?.mode === 'practice' ? 'practice' : 'learn')
  return {
    ...base, ...raw, sessionId,
    questions: Array.isArray(raw?.questions) ? raw.questions : [],
    pending: raw?.pending ?? null,
    practice: { active: raw?.practice?.active ?? null, concluded: Array.isArray(raw?.practice?.concluded) ? raw.practice.concluded : [] },
    artifacts: Array.isArray(raw?.artifacts) ? raw.artifacts : [],
    ...(raw?.lastModel && typeof raw.lastModel.provider === 'string' && typeof raw.lastModel.model === 'string' ? { lastModel: raw.lastModel } : {}),
    settings: { ...defaultSettings(), ...(raw?.settings ?? {}), promptOverrides: { ...(raw?.settings?.promptOverrides ?? {}) } },
    phase: raw?.phase === 'practice' || raw?.phase === 'probe' || raw?.phase === 'plan' || raw?.phase === 'teach' ? raw.phase : (raw?.mode === 'practice' ? 'practice' : 'probe'),
  }
}

export function loadSession(sessionId: string): SessionState | null {
  if (!sessionId) return null
  // IMPORTANT: the host route bundle and the preset bundle each contain their own copy of this module.
  // Never serve from a module-local cache: the disk file is the single source of truth across bundles.
  const file = sessionFilePath(sessionId)
  if (!existsSync(file)) return null
  try {
    return normalize(sessionId, JSON.parse(readFileSync(file, 'utf8')))
  } catch { return null }
}

export function ensureSession(sessionId: string, mode: Mode): SessionState {
  const existing = loadSession(sessionId)
  if (existing) return existing
  const state = newSessionState(sessionId, mode)
  saveSession(state)
  return state
}

export function saveSession(state: SessionState): void {
  state.updatedAt = new Date().toISOString()
  const file = sessionFilePath(state.sessionId)
  mkdirSync(join(dataDir(), 'sessions'), { recursive: true })
  const tmp = file + '.' + process.pid + '.tmp'
  try {
    writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8')
    renameSync(tmp, file)
  } catch {
    try { writeFileSync(file, JSON.stringify(state, null, 2), 'utf8') } catch {}
  }
}

export function updateSession(sessionId: string, updater: (state: SessionState) => void): SessionState | null {
  const state = loadSession(sessionId)
  if (!state) return null
  updater(state)
  saveSession(state)
  return state
}

export function listSessions(): SessionState[] {
  const dir = join(dataDir(), 'sessions')
  if (!existsSync(dir)) return []
  const out: SessionState[] = []
  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.json')) continue
    try {
      const raw = JSON.parse(readFileSync(join(dir, name), 'utf8'))
      if (raw && typeof raw.sessionId === 'string') out.push(normalize(raw.sessionId, raw))
    } catch {}
  }
  return out.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
}

export function clearSessionCache(): void { cache.clear() }

export function safeJsonParse<T>(text: string, fallback: T): T {
  try { return JSON.parse(text) as T } catch { return fallback }
}
