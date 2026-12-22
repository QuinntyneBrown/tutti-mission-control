import assert from 'node:assert/strict'
import test from 'node:test'
import { transition } from './progress.mjs'

const allowed = {
  Backlog: [],
  Ready: [],
  Claimed: ['Running', 'Failed'],
  Running: ['Running', 'Succeeded', 'Failed'],
  Succeeded: [],
  Failed: [],
}

for (const [current, targets] of Object.entries(allowed)) {
  for (const next of Object.keys(allowed)) {
    if (targets.includes(next)) {
      test(`L2-003 allows ${current} -> ${next}`, () => {
        assert.equal(transition(current, next), next)
      })
    } else {
      test(`L2-003 rejects ${current} -> ${next}`, () => {
        assert.throws(() => transition(current, next), { name: 'Error' })
      })
    }
  }
}

test('L2-003 rejects missing states', () => {
  assert.throws(() => transition(), { name: 'Error' })
  assert.throws(() => transition('Running'), { name: 'Error' })
  assert.throws(() => transition(undefined, 'Running'), { name: 'Error' })
})

test('L2-003 rejects unknown or inexact status strings in either position', () => {
  for (const state of ['Unknown', '', 'running', ' Running', 'Running ']) {
    assert.throws(() => transition(state, 'Running'), { name: 'Error' })
    assert.throws(() => transition('Running', state), { name: 'Error' })
  }
})

test('L2-003 rejects non-string states in either position', () => {
  for (const state of [null, 1, false, {}, ['Running'], Object('Running'), Symbol('Running')]) {
    assert.throws(() => transition(state, 'Running'), { name: 'Error' })
    assert.throws(() => transition('Running', state), { name: 'Error' })
  }
})
