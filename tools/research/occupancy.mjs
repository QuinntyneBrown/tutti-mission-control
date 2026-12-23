// One occupied slot per job. Input uses lane numbers and relative milliseconds only.
import { readFileSync } from 'node:fs'

export function occupancy({ windowMs, slots, jobs }) {
  const positive = n => Number.isSafeInteger(n) && n > 0
  if (!positive(windowMs) || !Array.isArray(slots) || !slots.length || !slots.every(positive)) {
    throw new Error('Expected a positive window and fixed slot counts')
  }
  const capacityMs = windowMs * slots.reduce((a, b) => a + b, 0)
  if (!positive(capacityMs)) throw new Error('Window exceeds safe capacity precision')
  const events = []
  for (const row of jobs) {
    if (!Array.isArray(row) || row.length !== 3 || !row.every(Number.isSafeInteger) ||
        row[0] < 0 || row[0] >= slots.length || row[1] > row[2]) {
      throw new Error('Expected a completed job interval with a lane, start and end in milliseconds')
    }
    const lane = row[0]
    const begin = Math.max(0, row[1])
    const end = Math.min(windowMs, row[2])
    if (begin >= end) continue
    events.push([begin, lane, 1], [end, lane, -1])
  }
  // At a shared timestamp release slots before counting new work.
  events.sort((a, b) => a[0] - b[0] || a[2] - b[2])
  const machines = slots.map(() => ({ activeMs: 0, slotMs: 0, peak: 0 }))
  const active = slots.map(() => 0)
  let last = 0
  let allActiveMs = 0
  let allSlotsMs = 0
  for (const [time, lane, delta] of events) {
    const duration = time - last
    if (active.every(n => n > 0)) allActiveMs += duration
    if (active.every((n, lane) => n === slots[lane])) allSlotsMs += duration
    for (const [index, n] of active.entries()) {
      if (n > 0) machines[index].activeMs += duration
      machines[index].slotMs += n * duration
    }
    active[lane] += delta
    if (active[lane] > slots[lane]) throw new Error('Concurrent jobs exceed fixed slot capacity')
    machines[lane].peak = Math.max(machines[lane].peak, active[lane])
    last = time
  }
  const slotMs = machines.reduce((total, machine) => total + machine.slotMs, 0)
  return { windowMs, allActiveMs, allSlotsMs, slotMs, capacityMs, machines }
}

if (import.meta.main) {
  const summary = occupancy(JSON.parse(readFileSync(0, 'utf8')))
  console.log(JSON.stringify(summary, null, 2))
}
