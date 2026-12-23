// Issue 060. Use only invented, relative times.
import assert from 'node:assert/strict'
import test from 'node:test'
import { occupancy } from '../tools/research/occupancy.mjs'

test('research coverage clips at both boundaries, merges overlaps and preserves handoff gaps', () => {
  const jobs = [
    [0, 15000, 105000], [1, 43000, 100000], [2, 70000, 90000],
    [0, -10000, 60000], [1, 0, 40000], [2, 10000, 70000],
    [1, -5000, 0], [2, 100000, 100001]
  ]
  assert.deepEqual(occupancy({ windowMs: 100000, slots: [2, 1, 2], jobs }), {
    windowMs: 100000, allActiveMs: 77000, slotMs: 322000, capacityMs: 500000,
    machines: [
      { activeMs: 100000, slotMs: 145000, peak: 2 },
      { activeMs: 97000, slotMs: 97000, peak: 1 },
      { activeMs: 80000, slotMs: 80000, peak: 1 }
    ]
  })
})

test('a missing lane precludes simultaneous coverage and an exact handoff needs just one slot', () => {
  const result = occupancy({ windowMs: 10, slots: [1, 1], jobs: [[0, 1, 4], [0, 4, 8]] })
  assert.equal(result.allActiveMs, 0)
  assert.equal(result.slotMs, 7)
  assert.equal(result.machines[0].peak, 1)
  assert.equal(result.machines[1].activeMs, 0)
})

test('unknown, reversed or overbooked intervals cannot silently inflate research time', () => {
  const measure = jobs => occupancy({ windowMs: 100, slots: [1], jobs })
  for (const row of [[0, 10, null], [0, 3, 2], [1, 2, 3], [0, '3', 4], [-1, 0, 2]]) {
    assert.throws(() => measure([row]), /interval/)
  }
  assert.throws(() => measure([[0, 1, 4], [0, 3, 7]]), /capacity/)
  assert.throws(() => occupancy({ windowMs: 0, slots: [], jobs: [] }), /window/)
})
