/** Same-origin HTTP client for the exact-path LearnHarness host routes. */
import type {
  AnswerRecord, AnswerResponse, ExtractResponse, GraphResponse, GraphView,
  PracticeDismissResponse, PracticeSubmitResponse, PromptSegment, PromptsResponse,
  SessionState, SettingsPatch, SettingsResponse, StateResponse, SubmitAnswerInput,
} from './types'

export class ApiError extends Error {
  status: number | undefined
  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message || String(error)
  return String(error)
}

/** Resolve an API path against the page base (web origin or the desktop shell). */
export function apiUrl(path: string): string {
  const relative = path.replace(/^\/+/, '')
  if (typeof document === 'undefined') return path
  try {
    const base = new URL(document.baseURI)
    if ((base.protocol === 'http:' || base.protocol === 'https:') && (base.pathname === '/' || base.pathname === '')) {
      return base.origin + '/' + relative
    }
    return new URL(relative, base.href).href
  } catch {
    return path
  }
}

interface RequestInitLite {
  signal?: AbortSignal
}

async function request<T>(method: 'GET' | 'POST', path: string, body?: unknown, init?: RequestInitLite): Promise<T> {
  const headers: Record<string, string> = { accept: 'application/json' }
  if (body !== undefined) headers['content-type'] = 'application/json'
  let response: Response
  try {
    response = await fetch(apiUrl(path), {
      method,
      headers,
      cache: 'no-store',
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: init?.signal,
    })
  } catch (error) {
    if (error && (error as { name?: string }).name === 'AbortError') throw error
    throw new ApiError('无法连接 LearnHarness 服务：' + (error instanceof Error ? error.message : String(error)))
  }
  const raw = await response.text().catch(() => '')
  let data: any = null
  if (raw) {
    try { data = JSON.parse(raw) } catch { data = null }
  }
  if (!response.ok || (data && typeof data === 'object' && data.ok === false)) {
    const message = data && typeof data.error === 'string' && data.error ? data.error : '请求失败（HTTP ' + response.status + '）'
    throw new ApiError(message, response.status)
  }
  if (data === null || typeof data !== 'object') {
    throw new ApiError('LearnHarness 服务返回了无法识别的响应', response.status)
  }
  return data as T
}

function query(params: Record<string, string>): string {
  return Object.keys(params).map((key) => encodeURIComponent(key) + '=' + encodeURIComponent(params[key] ?? '')).join('&')
}

/** GET state; a 404 means this session has not started learning yet. */
export async function fetchState(sessionId: string, init?: RequestInitLite): Promise<SessionState | null> {
  try {
    const data = await request<StateResponse>('GET', '/api/learnharness/state?' + query({ sessionId }), undefined, init)
    return data.state ?? null
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

export function submitAnswer(sessionId: string, input: SubmitAnswerInput): Promise<AnswerResponse> {
  return request<AnswerResponse>('POST', '/api/learnharness/answer', { sessionId, ...input })
}

export function saveSettings(sessionId: string, patch: SettingsPatch): Promise<SettingsResponse> {
  return request<SettingsResponse>('POST', '/api/learnharness/settings', { sessionId, ...patch })
}

export function practiceSubmit(sessionId: string, text: string, kind?: 'thinking' | 'answer' | 'hint'): Promise<PracticeSubmitResponse> {
  return request<PracticeSubmitResponse>('POST', '/api/learnharness/practice/submit', { sessionId, text, ...(kind ? { kind } : {}) })
}

export function practiceDismiss(sessionId: string): Promise<PracticeDismissResponse> {
  return request<PracticeDismissResponse>('POST', '/api/learnharness/practice/dismiss', { sessionId, confirm: true })
}

export async function fetchGraph(): Promise<GraphView> {
  const data = await request<GraphResponse>('GET', '/api/learnharness/graph')
  return data.graph && typeof data.graph === 'object' ? data.graph : {}
}

export function extractGraph(sessionId: string): Promise<ExtractResponse> {
  return request<ExtractResponse>('POST', '/api/learnharness/graph/extract', { sessionId })
}

export async function fetchPrompts(sessionId: string): Promise<PromptSegment[]> {
  const data = await request<PromptsResponse>('GET', '/api/learnharness/prompts?' + query({ sessionId }))
  return Array.isArray(data.segments) ? data.segments : []
}

export function savePrompt(sessionId: string, body: { key: string; text?: string; enabled?: boolean; reset?: boolean }): Promise<PromptsResponse> {
  return request<PromptsResponse>('POST', '/api/learnharness/prompts', { sessionId, ...body })
}

export function artifactUrl(sessionId: string, artifactId: string): string {
  return apiUrl('/api/learnharness/artifact?' + query({ sessionId, artifactId }))
}

export function graphExtractSummary(data: ExtractResponse): string {
  if (typeof data.summary === 'string' && data.summary.trim()) return data.summary.trim()
  const numbers = (keys: string[]): string[] => keys.filter((k) => typeof data[k] === 'number').map((k) => k + ': ' + String(data[k]))
  const parts = numbers(['nodesAdded', 'nodesLinked', 'chainsAdded', 'chainsLinked', 'nodes', 'chains'])
  return parts.length ? parts.join('，') : ''
}

export type { AnswerRecord }
