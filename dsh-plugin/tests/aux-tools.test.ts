import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = mkdtempSync(join(tmpdir(), 'learnharness-dsh-aux-'))
process.env.LEARNHARNESS_DSH_DATA_DIR = dir
const { createAuxTools, artifactPath } = await import('../src/host/aux-tools.ts')
const { loadSession } = await import('../src/host/store.ts')

let n = 0
function execFor(sessionId: string): any {
  return { signal: new AbortController().signal, agent: { session: { id: sessionId }, model: { current: () => ({ provider: 'test-provider', model: 'test-model' }) } } }
}
function streamOf(fragments: string[]): any {
  return async function* () { for (const text of fragments) yield { type: 'text-delta', text }; yield { type: 'finish', reason: { kind: 'stop' } } }
}

test('research uses ctx.web services and returns a sourced, capped brief', async () => {
  const calls: any[] = []
  const ctx: any = { web: {
    search: async (input: any) => { calls.push(['search', input]); return { content: 'Summary answer', sources: [{ url: 'https://example.test/a', title: 'Source A', snippet: 'Snippet A' }] } },
    fetch: async (input: any) => { calls.push(['fetch', input]); return { statusCode: 200, body: { content: 'Page body evidence' } } }
  } }
  const tools = createAuxTools(ctx, 'learn')
  const result = await tools.research.execute({ question: 'What is new?', context: 'Current lesson' }, execFor('aux-research'))
  assert.equal(result.ok, true); assert.match(result.text, /Summary answer/); assert.match(result.text, /Page body evidence/); assert.match(result.text, /https:\/\/example\.test\/a/); assert.deepEqual(result.sources, [{ title: 'Source A', url: 'https://example.test/a' }])
  assert.equal(calls[0][0], 'search'); assert.equal(calls[1][0], 'fetch'); assert.match(calls[0][1].query, /Current lesson/)
  await assert.rejects(() => createAuxTools({}, 'learn').research.execute({ question: 'q' }, execFor('aux-no-web')), /web search service is unavailable/)
})

test('demo and visual artifacts are persisted and exposed to their session', async () => {
  const prompts: string[] = []
  const ctx: any = { llm: { stream: (request: any) => { prompts.push(request.system); return streamOf([request.purpose === 'learnharness-artifact' && prompts.length === 1 ? '```html\n<!doctype html><html><body><button>Go</button><script>1</script></body></html>\n```' : '```svg\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="white"/></svg>\n```'])() } } }
  const tools = createAuxTools(ctx, 'learn')
  const demo = await tools.demo.execute({ title: 'Slider', brief: 'Show a slider.' }, execFor('aux-artifacts'))
  assert.equal(demo.ok, true); assert.match(demo.text, /interactive demo/i)
  const visual = await tools.visual.execute({ brief: 'A square. Keep proportions.' }, execFor('aux-artifacts'))
  assert.equal(visual.ok, true); assert.match(visual.text, /Created figure/)
  const state = loadSession('aux-artifacts')!; assert.equal(state.artifacts!.length, 2)
  const [d, v] = state.artifacts!
  assert.match(d.file, /^demo-.*\.html$/); assert.match(readFileSync(artifactPath(d), 'utf8'), /<script>/); assert.match(d.title, /Slider/)
  assert.match(v.file, /^visual-.*\.svg$/); assert.match(readFileSync(artifactPath(v), 'utf8'), /<svg/); assert.equal(v.title, 'A square')
  assert.equal(prompts.length, 2); assert.match(prompts[0], /single HTML file/); assert.match(prompts[1], /static SVG/)
})

test('auxiliary generation rejects invalid output and missing PDFs without writing artifacts', async () => {
  const ctx: any = { llm: { stream: streamOf(['<html><body>no script</body></html>']) } }
  const tools = createAuxTools(ctx, 'learn')
  await assert.rejects(() => tools.demo.execute({ title: 'Bad', brief: 'Brief' }, execFor('aux-invalid')), /no script/)
  await assert.rejects(() => tools.visual.execute({ brief: 'Bad' }, execFor('aux-invalid')), /valid SVG/)
  const state = loadSession('aux-invalid'); assert.ok(!state || state.artifacts!.length === 0)
  await assert.rejects(() => tools.pdf.execute({ path: join(dir, 'missing.pdf'), question: 'Read it' }, execFor('aux-pdf')), /Cannot open PDF/)
})

test('pdf reads real fixtures through pdfjs and reports a scanned PDF without text', async () => {
  const fixtures = fileURLToPath(new URL('../../tests/fixtures/', import.meta.url))
  const tools = createAuxTools({}, 'learn')
  const result = await tools.pdf.execute({ path: join(fixtures, 'sample-3page.pdf'), question: 'Read page two.' }, execFor('aux-pdf'))
  assert.equal(result.ok, true); assert.match(result.text, /PDF: .*sample-3page\.pdf \(3 page\(s\)\)/); assert.match(result.text, /--- page 1 ---/); assert.match(result.text, /--- page 2 ---/); assert.match(result.text, /--- page 3 ---/)
  const scanned = await tools.pdf.execute({ path: join(fixtures, 'scanned-ccitt.pdf'), question: 'Any text?' }, execFor('aux-pdf'))
  assert.equal(scanned.ok, true); assert.match(scanned.text, /no extractable text/i)
})

test.after(() => rmSync(dir, { recursive: true, force: true }))
