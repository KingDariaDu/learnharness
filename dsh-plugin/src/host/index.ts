import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { answerRelayText, pendingView, questionRecordView, submitAnswer } from './questions.ts'
import { runtime } from './runtime.ts'
import { loadSession, loadSession as readSession, saveSession, defaultSettings } from './store.ts'
import { graphView, loadGraph } from './graph.ts'
import { promptSegmentInfo, writePromptOverride } from './prompts.ts'
import { artifactPath } from './aux-tools.ts'

export const name = 'learnharness-dsh'
export const VERSION = '0.1.0'
export const inject = ['connection', 'llm', 'agents', 'sessionController']

function json(status: number, value: any): Response {
  return new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })
}
async function readJson(request: Request): Promise<any> {
  try { const v = await request.json(); return v && typeof v === 'object' ? v : {} } catch { return null }
}
function errorText(err: any): string { return String(err?.message ?? err) }

/** Safe learner-facing projection: never includes correctIndices/committedAnswer on pending questions. */
export function publicState(state: any): any {
  const active = state.practice?.active ? { problem: { id: state.practice.active.problem.id, statement: state.practice.active.problem.statement, mode: state.practice.active.problem.mode, ...(state.practice.active.problem.target ? { target: state.practice.active.problem.target } : {}), createdAt: state.practice.active.problem.createdAt }, attempts: state.practice.active.attempts ?? [] } : null
  return {
    sessionId: state.sessionId, mode: state.mode, phase: state.phase,
    ...(state.title ? { title: state.title } : {}), ...(state.goal ? { goal: state.goal } : {}),
    ...(state.probeAssessment ? { probeAssessment: state.probeAssessment } : {}),
    ...(state.plan ? { plan: state.plan } : {}),
    practice: { active, concluded: (state.practice?.concluded ?? []).map((c: any) => ({ ...c, ...(c.outcome === 'dismissed' ? { modelSolution: '' } : {}) })) },
    settings: state.settings, pending: pendingView(state.pending), questions: state.questions.map(questionRecordView),
    artifacts: (state.artifacts ?? []).map((a: any) => ({ id: a.id, kind: a.kind, title: a.title, brief: a.brief, createdAt: a.createdAt })),
    updatedAt: state.updatedAt,
  }
}

function message(text: string): any { return { id: randomUUID(), role: 'user', content: [{ type: 'text', text }], source: { kind: 'user' } } }

export function apply(ctx: any, config: any = {}): void {
  const mount = (inner: any) => {
    const connection = inner.get?.('connection') ?? inner.connection
    if (!connection?.fetch?.register) return
    const getSvc = (n: string): any => {
      for (const c of [inner, ctx]) { try { const v = c?.get?.(n) ?? c?.[n]; if (v !== undefined) return v } catch {} }
      return undefined
    }
    const add = (route: any, label: string) => {
      try { if (typeof inner.effect === 'function') inner.effect(() => connection.fetch.register(route), 'learnharness-dsh: ' + label); else connection.fetch.register(route) }
      catch (err) { console.error('[learnharness-dsh] route registration failed (' + label + '):', err) }
    }

    // Deliver a late answer / practice message to an idle or cold session through DSH's own resume+prompt path.
    runtime().wake = async (sessionId: string, text: string): Promise<boolean> => {
      const sc = getSvc('sessionController')
      if (sc && typeof sc.prompt === 'function') {
        try {
          const signal = AbortSignal.timeout(20000)
          const result = await sc.prompt({ requestId: randomUUID(), sessionId, mode: 'queue', content: [{ type: 'text', text }] }, signal)
          if (result && result.accepted === true) return true
        } catch (err) { console.error('[learnharness-dsh] sessionController.prompt failed:', errorText(err)) }
      }
      const agents = getSvc('agents'); const live = agents?.get?.(sessionId)
      if (live && typeof live.followup === 'function') { live.followup(message(text)); return true }
      return false
    }

    const autoExtract = (sessionId: string) => {
      try {
        const st = loadSession(sessionId); if (!st?.settings?.autoExtract) return
        const timer = setTimeout(async () => {
          try { const mod = await import('./extract.ts'); await mod.extractSession(ctx, sessionId, { source: 'auto' }) }
          catch (err) { console.error('[learnharness-dsh] auto extraction failed:', errorText(err)) }
        }, 800)
        ;(timer as any)?.unref?.()
      } catch {}
    }

    add({ path: '/api/learnharness/health', methods: ['GET'], requestBody: 'buffered', fetch: async () => json(200, { ok: true, plugin: 'learnharness-dsh', version: VERSION }) }, 'health')

    add({ path: '/api/learnharness/state', methods: ['GET'], requestBody: 'buffered', fetch: async (request: Request) => {
      const url = new URL(request.url); const sessionId = url.searchParams.get('sessionId') || ''
      if (!sessionId) return json(400, { ok: false, error: 'sessionId is required' })
      const state = loadSession(sessionId)
      if (!state) return json(404, { ok: false, error: 'This LearnHarness session has not started yet. Send a message in a LearnHarness preset session first.' })
      return json(200, { ok: true, state: publicState(state) })
    } }, 'state')

    add({ path: '/api/learnharness/answer', methods: ['POST'], requestBody: 'buffered', fetch: async (request: Request) => {
      const body = await readJson(request); if (!body) return json(400, { ok: false, error: 'invalid JSON body' })
      const sessionId = typeof body.sessionId === 'string' ? body.sessionId : ''; const callId = typeof body.callId === 'string' ? body.callId : ''
      if (!sessionId || !callId) return json(400, { ok: false, error: 'sessionId and callId are required' })
      try {
        const { sessionId: _s, callId: _c, ...req } = body
        const result = await submitAnswer(sessionId, callId, req)
        if (!result.ok) return json(result.error === 'session not found' || result.error === 'there is no pending question for this session' ? 404 : 400, result)
        autoExtract(sessionId)
        return json(200, result)
      } catch (err) { return json(500, { ok: false, error: errorText(err) }) }
    } }, 'answer')

    add({ path: '/api/learnharness/settings', methods: ['POST'], requestBody: 'buffered', fetch: async (request: Request) => {
      const body = await readJson(request); if (!body) return json(400, { ok: false, error: 'invalid JSON body' })
      const state = typeof body.sessionId === 'string' ? loadSession(body.sessionId) : null
      if (!state) return json(404, { ok: false, error: 'session not found' })
      if (body.answerPlacement !== undefined) { if (body.answerPlacement !== 'sidebar' && body.answerPlacement !== 'inline') return json(400, { ok: false, error: 'answerPlacement must be sidebar or inline' }); state.settings.answerPlacement = body.answerPlacement }
      if (body.quizMechanics !== undefined) { if (body.quizMechanics !== 'choice' && body.quizMechanics !== 'free') return json(400, { ok: false, error: 'quizMechanics must be choice or free' }); state.settings.quizMechanics = body.quizMechanics }
      if (body.graphTools !== undefined) { if (typeof body.graphTools !== 'boolean') return json(400, { ok: false, error: 'graphTools must be boolean' }); state.settings.graphTools = body.graphTools }
      if (body.autoExtract !== undefined) { if (typeof body.autoExtract !== 'boolean') return json(400, { ok: false, error: 'autoExtract must be boolean' }); state.settings.autoExtract = body.autoExtract }
      saveSession(state); return json(200, { ok: true, state: publicState(state) })
    } }, 'settings')

    add({ path: '/api/learnharness/meta', methods: ['POST'], requestBody: 'buffered', fetch: async (request: Request) => {
      const body = await readJson(request); if (!body) return json(400, { ok: false, error: 'invalid JSON body' })
      const state = typeof body.sessionId === 'string' ? loadSession(body.sessionId) : null
      if (!state) return json(404, { ok: false, error: 'session not found' })
      if (body.title !== undefined) { if (typeof body.title !== 'string') return json(400, { ok: false, error: 'title must be a string' }); state.title = body.title.trim().slice(0, 160) }
      if (body.goal !== undefined) { if (typeof body.goal !== 'string') return json(400, { ok: false, error: 'goal must be a string' }); state.goal = body.goal.trim().slice(0, 2000) }
      saveSession(state); return json(200, { ok: true, state: publicState(state) })
    } }, 'meta')

    add({ path: '/api/learnharness/practice/submit', methods: ['POST'], requestBody: 'buffered', fetch: async (request: Request) => {
      const body = await readJson(request); if (!body) return json(400, { ok: false, error: 'invalid JSON body' })
      const state = typeof body.sessionId === 'string' ? loadSession(body.sessionId) : null
      if (!state) return json(404, { ok: false, error: 'session not found' })
      if (state.mode !== 'practice' || !state.practice.active) return json(409, { ok: false, error: 'no active practice problem' })
      const rawText = typeof body.text === 'string' ? body.text.trim() : ''
      const kind = body.kind === 'hint' || body.kind === 'answer' ? body.kind : 'thinking'
      let text = rawText
      if (kind === 'hint') text = 'I am stuck. Please give me the smallest next hint at the next rung — do not give the full solution.' + (rawText ? '\nMy current thinking:\n' + rawText : '')
      if (!text) return json(400, { ok: false, error: 'write your thinking or answer first' })
      state.practice.active.attempts.push({ at: new Date().toISOString(), text: rawText || (kind === 'hint' ? '(asked for a hint)' : rawText) }); saveSession(state)
      const wake = runtime().wake
      const woken = wake ? await wake(state.sessionId, text) : false
      return json(200, { ok: true, woken, ...(woken ? { state: publicState(state) } : { error: 'The message was saved, but the session could not be woken. Send it again in the chat composer.' }), state: publicState(state) })
    } }, 'practice submit')

    add({ path: '/api/learnharness/practice/dismiss', methods: ['POST'], requestBody: 'buffered', fetch: async (request: Request) => {
      const body = await readJson(request); if (!body) return json(400, { ok: false, error: 'invalid JSON body' })
      const state = typeof body.sessionId === 'string' ? loadSession(body.sessionId) : null
      if (!state) return json(404, { ok: false, error: 'session not found' })
      if (body.confirm !== true) return json(400, { ok: false, error: 'confirm must be true' })
      const active = state.practice.active; if (!active) return json(409, { ok: false, error: 'no active practice problem' })
      const conclusion = { at: new Date().toISOString(), problemId: active.problem.id, outcome: 'dismissed', verdict: 'Dismissed by the learner. The reveal was declined.', rung: null, missClass: null, retest: false, statement: active.problem.statement, modelSolution: '', attempts: active.attempts }
      state.practice.concluded.push(conclusion); state.practice.active = null; saveSession(state)
      const wake = runtime().wake
      const woken = wake ? await wake(state.sessionId, '[LearnHarness] The learner dismissed the active practice problem without concluding it. Treat that as full surrender of the problem. Do not reveal the solution; acknowledge briefly and wait for the learner.') : false
      return json(200, { ok: true, woken, ...(woken ? {} : { error: 'The dismissal was recorded, but the session could not be woken.' }), state: publicState(state) })
    } }, 'practice dismiss')

    add({ path: '/api/learnharness/prompts', methods: ['GET', 'POST'], requestBody: 'buffered', fetch: async (request: Request) => {
      if (request.method === 'GET') {
        const sessionId = new URL(request.url).searchParams.get('sessionId') || ''; const state = sessionId ? loadSession(sessionId) : null
        if (!state) return json(404, { ok: false, error: 'session not found' })
        try { return json(200, { ok: true, segments: promptSegmentInfo(state) }) } catch (err) { return json(500, { ok: false, error: errorText(err) }) }
      }
      const body = await readJson(request); if (!body) return json(400, { ok: false, error: 'invalid JSON body' })
      const state = typeof body.sessionId === 'string' ? loadSession(body.sessionId) : null; if (!state) return json(404, { ok: false, error: 'session not found' })
      const key = typeof body.key === 'string' ? body.key : ''; if (!key) return json(400, { ok: false, error: 'key is required' })
      try {
        if (body.reset === true) { writePromptOverride(key, null); delete state.settings.promptOverrides[key] }
        else {
          if (body.text !== undefined) { if (typeof body.text !== 'string') return json(400, { ok: false, error: 'text must be a string' }); writePromptOverride(key, body.text) }
          if (body.enabled !== undefined && typeof body.enabled !== 'boolean') return json(400, { ok: false, error: 'enabled must be boolean' })
          if (body.enabled === false) state.settings.promptOverrides[key] = false; else if (body.text !== undefined || body.enabled === true) state.settings.promptOverrides[key] = true
        }
        saveSession(state)
        return json(200, { ok: true, segments: promptSegmentInfo(state) })
      } catch (err) { return json(400, { ok: false, error: errorText(err) }) }
    } }, 'prompts get/save')

    add({ path: '/api/learnharness/graph', methods: ['GET'], requestBody: 'buffered', fetch: async () => {
      try { return json(200, { ok: true, graph: graphView(loadGraph()) }) } catch (err) { return json(500, { ok: false, error: errorText(err) }) }
    } }, 'graph')

    add({ path: '/api/learnharness/graph/extract', methods: ['POST'], requestBody: 'buffered', fetch: async (request: Request) => {
      const body = await readJson(request); if (!body) return json(400, { ok: false, error: 'invalid JSON body' })
      const state = typeof body.sessionId === 'string' ? loadSession(body.sessionId) : null; if (!state) return json(404, { ok: false, error: 'session not found' })
      if (state.mode !== 'learn') return json(409, { ok: false, error: 'auto extraction applies to learning sessions; practice sessions may add findings manually' })
      try { const mod = await import('./extract.ts'); const result = await mod.extractSession(ctx, state.sessionId, { source: 'manual' }); return json(200, { ok: true, ...result, graph: graphView(loadGraph()) }) }
      catch (err) { return json(500, { ok: false, error: errorText(err) }) }
    } }, 'graph extract')

    add({ path: '/api/learnharness/graph/findings', methods: ['POST'], requestBody: 'buffered', fetch: async (request: Request) => {
      const body = await readJson(request); if (!body) return json(400, { ok: false, error: 'invalid JSON body' })
      try {
        const mod = await import('./extract.ts'); const result = mod.addManualFindings(body)
        return json(200, { ok: true, ...result, graph: graphView(loadGraph()) })
      } catch (err) { return json(400, { ok: false, error: errorText(err) }) }
    } }, 'graph findings')

    add({ path: '/api/learnharness/artifact', methods: ['GET'], requestBody: 'buffered', fetch: async (request: Request) => {
      const url = new URL(request.url); const sessionId = url.searchParams.get('sessionId') || ''; const artifactId = url.searchParams.get('artifactId') || ''
      const state = sessionId ? loadSession(sessionId) : null; const artifact = state?.artifacts?.find((a: any) => a.id === artifactId)
      if (!artifact) return json(404, { ok: false, error: 'artifact not found' })
      try {
        const body = readFileSync(artifactPath(artifact))
        const html = artifact.kind === 'visual' ? false : true
        return new Response(body, { status: 200, headers: { 'content-type': html ? 'text/html; charset=utf-8' : 'image/svg+xml; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': html ? "sandbox allow-scripts; default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'" : "default-src 'none'; style-src 'unsafe-inline'; img-src data:" } })
      } catch (err) { return json(404, { ok: false, error: 'artifact file not found' }) }
    } }, 'artifact')
  }
  if (typeof ctx.inject === 'function') ctx.inject(['connection'], mount); else mount(ctx)
}
