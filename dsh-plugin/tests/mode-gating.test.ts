import test from 'node:test'
import assert from 'node:assert/strict'
import { isLearnHarnessPreset, observeLearnHarnessPresence } from '../src/client/session-scope.ts'

test('only the two LearnHarness preset ids enable its UI', () => {
  assert.equal(isLearnHarnessPreset('learnharness'), true)
  assert.equal(isLearnHarnessPreset('learnharness-practice'), true)
  for (const value of ['', 'LearnHarness 学习', 'default', 'learnharness ', null, undefined, 0, {}, []]) {
    assert.equal(isLearnHarnessPreset(value as any), false)
  }
})

function fakePresence(initial: { id: string; preset: unknown }) {
  let current: { key: string } | undefined = { key: initial.id }
  const currentListeners = new Set<() => void>()
  const faces = new Map<string, { value: unknown; listeners: Set<() => void> }>()
  faces.set(initial.id, { value: initial.preset, listeners: new Set() })
  const changes: boolean[] = []
  const ctx: any = {
    uiSession: { adapter: { current: {
      getSnapshot: () => current,
      subscribe: (listener: () => void) => { currentListeners.add(listener); return () => currentListeners.delete(listener) },
    } } },
    sessions: { binding: (id: string) => { const face = faces.get(id); return face ? { session: { projections: { faceOf: (key: string) => {
      assert.equal(key, 'agentPreset')
      return { getSnapshot: () => face.value, subscribe: (listener: () => void) => { face.listeners.add(listener); return () => face.listeners.delete(listener) } }
    } } } } : undefined } },
  }
  const stop = observeLearnHarnessPresence(ctx, active => changes.push(active))
  return {
    changes, stop, faces, currentListeners,
    select(id: string | undefined, preset?: unknown) {
      if (id !== undefined && !faces.has(id)) faces.set(id, { value: preset, listeners: new Set() })
      current = id === undefined ? undefined : { key: id }
      for (const listener of [...currentListeners]) listener()
    },
    setPreset(id: string, preset: unknown) {
      const face = faces.get(id)!
      face.value = preset
      for (const listener of [...face.listeners]) listener()
    },
  }
}

test('presence follows main-session selection and preset projection changes, not unrelated sessions', () => {
  const f = fakePresence({ id: 'default-1', preset: 'general' })
  assert.deepEqual(f.changes, [])
  f.select('learn-1', 'learnharness')
  assert.deepEqual(f.changes, [true])
  // Changes in a non-active session's projection have no effect and are not subscribed.
  f.select('practice-1', 'learnharness-practice')
  assert.deepEqual(f.changes, [true])
  f.setPreset('learn-1', 'general')
  assert.deepEqual(f.changes, [true])
  // A blank session whose hero preset picker changes the projection in place.
  f.select('blank-1', null)
  assert.deepEqual(f.changes, [true, false])
  assert.equal(f.faces.get('practice-1')!.listeners.size, 0)
  f.setPreset('blank-1', 'learnharness')
  assert.deepEqual(f.changes, [true, false, true])
  f.setPreset('blank-1', 'general')
  assert.deepEqual(f.changes, [true, false, true, false])
  f.select('practice-1', 'learnharness-practice')
  assert.deepEqual(f.changes, [true, false, true, false, true])
  f.select('absent')
  assert.deepEqual(f.changes, [true, false, true, false, true, false])
  assert.equal(f.faces.get('practice-1')!.listeners.size, 0)
  assert.equal(f.currentListeners.size, 1)
  f.stop()
  assert.equal(f.currentListeners.size, 0)
  f.select('learn-1')
  assert.equal(f.changes.length, 6)
})
