// Acceptance Test
// Traces to: L2-017 AC3, L2-018 AC1-3, AC5-6
// Description: Verify 1-minute and 5-minute downsampled buckets, strict playhead clipping, missing/stale handling, tracked jobs replay and dashboard-filter source intersection.
import test from 'node:test'
import assert from 'node:assert/strict'
import { FRESHNESS_MS, resolveEffectiveSource, summarizeMetricSeries } from '../frontend/src/app/metric-tile/metric-summary.ts'

const M1 = '11111111-1111-1111-1111-111111111111'
const M2 = '22222222-2222-2222-2222-222222222222'
const NAMES = { [M1]: 'Alpha', [M2]: 'Beta' }
const REF = Date.UTC(2026, 11, 29, 4, 0, 50) // :50 inside the 04:00 minute bucket

let seq = 1
function obs(source, key, offsetSec, value, run = 'run-1', job = 'job-1') {
  const time = REF + offsetSec * 1000
  return {
    sequence: seq++,
    time,
    data: {
      source,
      id: `obs-${seq}`,
      at: new Date(time).toISOString(),
      run,
      job,
      key,
      value,
    },
  }
}

test('resolveEffectiveSource intersects dashboard scope, tile source and metric key scope without broadening', () => {
  assert.deepEqual(resolveEffectiveSource('', '', 'active'), { allowed: true, source: '' })
  assert.deepEqual(resolveEffectiveSource('', M1, 'active'), { allowed: true, source: M1 })
  assert.deepEqual(resolveEffectiveSource(M1, M1, 'active'), { allowed: true, source: M1 })
  assert.deepEqual(resolveEffectiveSource(M1, M2, 'active'), { allowed: false, source: '' })
  assert.deepEqual(resolveEffectiveSource(M1, '', 'active:' + M2), { allowed: false, source: '' })
  assert.deepEqual(resolveEffectiveSource('', M1, 'active:' + M2), { allowed: false, source: '' })
  assert.deepEqual(resolveEffectiveSource('', M1, 'active:' + M1), { allowed: true, source: M1 })
  assert.equal(FRESHNESS_MS, 120_000)
})

test('1-minute vs 5-minute buckets compute min, max and latest and strictly clip future observations', () => {
  // REF is 04:00:50Z; 1m bucket is [04:00:00Z, 04:01:00Z); 5m bucket is [04:00:00Z, 04:05:00Z)
  // Wait: put REF at 04:04:50Z so t=-150s (04:02:20Z) falls inside the same 5m bucket [04:00, 04:05) but a different 1m bucket!
  const ref = Date.UTC(2026, 11, 29, 4, 4, 50)
  const make = (offsetSec, count) => ({
    sequence: seq++,
    time: ref + offsetSec * 1000,
    data: { source: M1, id: `s-${seq}`, at: new Date(ref + offsetSec * 1000).toISOString(), run: 'r', job: 'j', key: 'active', value: { count } },
  })
  const samples = [
    make(-150, 9), // 04:02:20Z (inside 5m bucket, outside 1m bucket)
    make(-40, 2),  // 04:04:10Z
    make(-20, 7),  // 04:04:30Z
    make(-5, 4),   // 04:04:45Z
    make(1, 99),   // 04:04:51Z (FUTURE — must be clipped!)
  ]
  const [oneMin] = summarizeMetricSeries({
    samples, metrics: ['active'], start: ref - 600_000, referenceTime: ref,
    summaryMinutes: 1, measured: true, dashboardScope: '', machineNames: NAMES,
  })
  assert.equal(oneMin.min, 2)
  assert.equal(oneMin.max, 7)
  assert.equal(oneMin.latest, 4)
  assert.equal(oneMin.observedAt, ref - 5000)
  assert.equal(oneMin.status, 'Current')

  const [fiveMin] = summarizeMetricSeries({
    samples, metrics: ['active'], start: ref - 600_000, referenceTime: ref,
    summaryMinutes: 5, measured: true, dashboardScope: '', machineNames: NAMES,
  })
  assert.equal(fiveMin.min, 2)
  assert.equal(fiveMin.max, 9)
  assert.equal(fiveMin.latest, 4)
  assert.equal(fiveMin.observedAt, ref - 5000)
})

test('missing values remain null, stale sources are excluded and surfaced in contributions', () => {
  const [empty] = summarizeMetricSeries({
    samples: [], metrics: ['waiting'], start: REF - 300_000, referenceTime: REF,
    summaryMinutes: 1, measured: true, dashboardScope: '', machineNames: NAMES,
  })
  assert.equal(empty.latest, null)
  assert.equal(empty.min, null)
  assert.equal(empty.max, null)
  assert.equal(empty.status, 'No measurement')
  assert.deepEqual(empty.contributions, [])

  const partialSamples = [
    obs(M1, 'active', -20, { count: 3 }),
    obs(M2, 'active', -150, { count: 8 }), // stale (> 120s)
  ]
  const [partial] = summarizeMetricSeries({
    samples: partialSamples, metrics: ['active'], start: REF - 300_000, referenceTime: REF,
    summaryMinutes: 5, measured: true, dashboardScope: '', machineNames: NAMES,
  })
  assert.equal(partial.latest, 3)
  assert.equal(partial.status, 'Partial')
  const alpha = partial.contributions.find(c => c.source === M1)
  const beta = partial.contributions.find(c => c.source === M2)
  assert.equal(alpha.status, 'Current')
  assert.equal(alpha.value, 3)
  assert.equal(beta.status, 'Stale')
  assert.equal(beta.value, 8)

  const [allStale] = summarizeMetricSeries({
    samples: [obs(M2, 'active', -150, { count: 8 })], metrics: ['active'], start: REF - 300_000, referenceTime: REF,
    summaryMinutes: 5, measured: true, dashboardScope: '', machineNames: NAMES,
  })
  assert.equal(allStale.latest, null)
  assert.equal(allStale.status, 'Stale')
  assert.equal(allStale.contributions[0].status, 'Stale')
})

test('source intersection conflict returns No measurement and Outside dashboard filter', () => {
  const [conflict] = summarizeMetricSeries({
    samples: [obs(M1, 'active', -10, { count: 5 })],
    metrics: ['active'],
    start: REF - 300_000,
    referenceTime: REF,
    summaryMinutes: 1,
    measured: true,
    dashboardScope: M2,
    tileSource: M1,
    machineNames: NAMES,
  })
  assert.equal(conflict.latest, null)
  assert.equal(conflict.min, null)
  assert.equal(conflict.max, null)
  assert.equal(conflict.status, 'No measurement')
  assert.equal(conflict.coverage, 'Outside dashboard filter')
})

test('tracked jobs mode replays state transitions with simultaneous-instant grouping and playhead clipping', () => {
  const t0 = REF - 40_000
  const t1 = REF - 20_000
  const tFuture = REF + 5_000
  const samples = [
    { sequence: 1, time: t0, data: { source: M1, id: '1', at: new Date(t0).toISOString(), run: 'r1', job: 'j1', key: 'state', value: { status: 'Queued' } } },
    { sequence: 2, time: t0, data: { source: M1, id: '2', at: new Date(t0).toISOString(), run: 'r1', job: 'j2', key: 'state', value: { status: 'Blocked' } } },
    { sequence: 3, time: t1, data: { source: M1, id: '3', at: new Date(t1).toISOString(), run: 'r1', job: 'j1', key: 'state', value: { status: 'Running' } } },
    { sequence: 4, time: tFuture, data: { source: M1, id: '4', at: new Date(tFuture).toISOString(), run: 'r1', job: 'j2', key: 'state', value: { status: 'Running' } } },
  ]
  const [active, waiting] = summarizeMetricSeries({
    samples, metrics: ['active', 'waiting'], start: REF - 300_000, referenceTime: REF,
    summaryMinutes: 1, measured: false, dashboardScope: '', machineNames: NAMES,
  })
  assert.equal(active.status, 'Reported')
  assert.equal(active.latest, 1)
  assert.equal(active.min, 0)
  assert.equal(active.max, 1)
  assert.equal(waiting.status, 'Reported')
  assert.equal(waiting.latest, 1)
  assert.equal(waiting.min, 1)
  assert.equal(waiting.max, 2)
})
