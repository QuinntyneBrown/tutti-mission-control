// Reconstruct public aggregates from the study. The raw scheduler ledger stays private.
import { readFileSync } from 'node:fs'
import {
  rect,
  tag,
  text,
  ticks,
  alpha,
  fade,
  line,
  arc,
  ink,
  red,
  paper,
  muted,
  gold,
  dot,
  pop,
  ramp,
  hatch,
  brick
} from './paint.mjs'
import { page, rule, key, label, half, repeatGrid } from './instruments.mjs'
import { photo } from './captures.mjs'

const study = readFileSync(new URL('../../docs/research/mission-control/run.md', import.meta.url), 'utf8')
const bins = [...study.matchAll(/^\| (\d\d:\d\d) \| ([\d.]+) \| ([\d.]+) \|$/gm)].map(([, utc, gap, idle]) => ({
  utc,
  gap: +gap,
  idle: +idle
}))
const totals = (field) => bins.reduce((sum, row) => sum + Math.round(1000 * row[field]), 0) / 1000
const seconds = totals('gap'),
  unused = totals('idle')
if (bins.length !== 12 || seconds !== 10.501 || unused !== 34.094)
  throw Error('Review the source before changing the run chart')
const clock = (t) => Date.parse('2026-12-23T' + t + 'Z')
const workflowRows = [
  ...study.matchAll(/^\| ([A-Za-z ]+) \| (\d+) \| ([\d:.]+) \| ([\d:.]+) \| ([\d:.]+) \|/gm)
].map(([, name, count, submit, start, end]) => ({
  name,
  count: +count,
  submit: clock(submit),
  start: clock(start),
  end: clock(end)
}))
if (workflowRows.length !== 4 || workflowRows.reduce((n, j) => n + j.count, 0) !== 68)
  throw Error('Unexpected number of research jobs')

function lanes(v) {
  const { c, low } = page(v, 'Research machines   /   Configured slots')
  const x = 529,
    w = 1221
  const colors = [paper, muted, red]
  const k = pop(v.p, 0.012, 0.44)
  const rows = [2, 1, 2]
  let n = 0
  for (let i = 0; i < 3; i++) {
    const y = 340 + i * 222
    text('ABC'[i], 130, y + 37, 112, c, 750)
    tag(rows[i] + ' slot' + (i === 1 ? '' : 's'), 265, y + 19, 34, low)
    for (let j = 0; j < rows[i]; j++) {
      const yy = y - 49 + (rows[i] === 2 ? j * 60 : 30)
      const q = pop(v.p, 0.04 * n, 0.26 + 0.04 * n)
      rect(x, yy, w, 42, alpha(c, 0.13))
      rect(x, yy, w * q, 42, colors[i])
      n++
    }
  }
  fade(k, () => tag('5 configured', 1757, 204, 32, muted, 'right'))
  key(v, '1 job per slot    /    Up to 2 jobs on A or C', c, low, 0.65)
}
function polls(v) {
  const { c, low } = page(v, '08:14 – 09:14 UTC    /    First full hour', true)
  const k = pop(v.p, 0.07, 0.75)
  const count = Math.min(355, Math.floor(355 * k + 0.001))
  text(count, 101, 501, 303, c, 780)
  tag('Checks', 844, 483, 43, low)
  repeatGrid(355, 135, 619, 71, 23.5, (i, x, y) => {
    dot(x, y, 7.9, i < count ? ink : alpha(c, 0.18))
  })
  fade(pop(v.p, 0.45, 0.79), () => {
    tag('3 machines active', 124, 859, 36, c)
    text('355 / 355', 1784, 862, 82, brick, 690, 'right')
  })
  fade(pop(v.p, 0.68, 0.87), () => tag('5 slots occupied    /    351 checks', 125, 963, 32, low))
}
function gaps(v) {
  const end = v.scene === 'gapEnd'
  const { c, low } = page(
    v,
    end ? 'Handoffs    /    First full hour' : 'Fewer than three machines working    /    Seconds',
    end
  )
  const x = 157,
    w = 1622,
    y = 798,
    dx = w / 12
  const k = pop(v.p, 0.02, 0.42)
  text(seconds.toFixed(3) + ' s', 120, 317, 140, c, 750)
  tag('Cumulative gaps', 1759, 295, 32, low, 'right')
  for (let i = 0; i <= 3; i++) {
    const yy = y - i * 131
    tag(i, 126, yy + 10, 26, low, 'right')
    rule(x, yy, w, c, k)
  }
  for (const [i, { utc, gap }] of bins.entries()) {
    const xx = x + i * dx + 16
    const q = pop(v.p, 0.019 * i, 0.29 + 0.019 * i)
    const h = gap * 131 * q
    rect(xx, y - h, dx - 32, h, i === 4 ? red : c)
    tag(utc, xx + (dx - 32) / 2, y + 60, 27, low, 'center', 127, 0.005)
    if (i === 4)
      fade(pop(v.p, 0.39, 0.62), () => {
        tag('2.988 s', xx + (dx - 32) / 2, y - h - 22, 30, end ? brick : gold, 'center')
      })
  }
  tag('Five-minute intervals   /   UTC', 123, 973, 31, low)
  fade(pop(v.p, 0.5, 0.74), () => tag('Peak gap    /    08:34 – 08:39', 1784, 973, 31, c, 'right'))
}
function utilization(v) {
  const { c, low } = page(v, 'Occupied slot time   /   First full hour')
  const used = 18000 - unused
  const x = 540,
    y = 546,
    r = 342
  const k = pop(v.p, 0.01, 0.46)
  arc(x, y, r, alpha(c, 0.12), 45)
  arc(x, y, r, red, 45, (used / 18000) * k)
  text((used / 180).toFixed(2) + '%', x - 3, y + 36, 134, paper, 735, 'center', 584)
  tag('Occupied', x, y + 142, 33, muted, 'center')
  for (const [i, [a, n]] of [
    ['Configured', '18,000'],
    ['Occupied', '17,965.906'],
    ['Unused', '34.094']
  ].entries()) {
    const yy = 239 + i * 218
    rule(1044, yy, 741, c, k)
    tag(a, 1044, yy + 60, 31, low)
    const q = pop(v.p, i * 0.15 + 0.1, i * 0.15 + 0.31)
    fade(q, () => text(n, 1039, yy + 167, 104, i === 2 ? gold : c, 700))
  }
  tag('Slot-seconds', 1040, 979, 31, low)
}
function contact(v) {
  half(
    v,
    'Separate reads    /    Availability',
    '6',
    'Incomplete signals',
    [
      ['Job records', 'Work continued'],
      ['Peer status', 'Signal incomplete'],
      ['Outage', 'Unconfirmed']
    ],
    { light: true, emphasis: 1, footer: '355 checks    /    First hour' }
  )
}
function overlap(v) {
  if (v.p < 0.307) {
    photo({ ...v, p: v.p / 0.307, span: v.span * 0.307 })
    return
  }
  const q = ramp(v.p, 0.307, 1)
  const { c, low } = page(v, 'Two slots     /     Worked example', true)
  const x = 377,
    w = 1366,
    a = x + (w * 15) / 105,
    b = x + (w * 60) / 105
  const k = pop(q, 0.04, 0.47)
  const y = 339,
    h = 87
  for (const [i, seconds] of [60, 90].entries()) {
    const yy = y + 165 * i
    tag(seconds + ' s', 124, yy + 62, 46, c)
    rect(i ? a : x, yy, ((w * seconds) / 105) * k, h, i ? ink : red, 1)
  }
  const o = pop(q, 0.24, 0.52)
  fade(o, () => {
    hatch(a, 235, b - a, 437, alpha(c, 0.47), 18)
    for (const xx of [a, b]) line(xx, 214, xx, 670, c, 3, [8, 7])
    tag('45 s overlap', (a + b) / 2, 218, 32, c, 'center')
  })
  ticks(x, 700, w, 105, 30, low, 5, k)
  tag('0 s', x, 780, 31, low)
  tag('105 s', x + w, 780, 31, low, 'right')
  fade(pop(q, 0.5, 0.75), () => {
    text('150 slot-seconds', 119, 966, 87, c, 670)
    text('105 s elapsed', 1764, 966, 87, brick, 670, 'right')
  })
}
function runs(v) {
  const { c, low } = page(v, 'Four workflows    /    First starts and last finishes')
  const x = 628,
    w = 1124,
    t0 = clock('08:13:00'),
    end = clock('09:32:00')
  const at = (t) => x + ((t - t0) / (end - t0)) * w
  const k = pop(v.p, 0, 0.54)
  const hour = at(clock('09:14:00'))
  tag('Submitted', x, 219, 27, muted)
  tag('09:14 UTC', hour, 219, 27, gold, 'center')
  for (const [i, o] of workflowRows.entries()) {
    const y = 299 + i * 143
    const xx = at(o.submit),
      start = at(o.start),
      right = at(o.end)
    const q = pop(v.p, 0.05 * i, 0.35 + 0.05 * i)
    text(o.name, 113, y + 44, 45, paper, 590, 'left', 422)
    tag(o.count, 579, y + 40, 33, muted, 'right')
    rule(x, y + 17, w, c)
    hatch(xx, y, (start - xx) * q, 43, muted, 12)
    rect(start, y, (right - start) * q, 43, i === 3 ? red : paper)
    dot(start, y + 21, 9, i === 3 ? gold : red)
    if (i === 3) fade(k, () => tag('20m 26.706s', start - 25, y - 28, 26, gold, 'right'))
  }
  fade(pop(v.p, 0.47, 0.73), () => line(hour, 246, hour, 856, gold, 4))
  tag('Job count    /    Span includes handoffs', 118, 969, 28, low)
  fade(pop(v.p, 0.55, 0.78), () => tag('2 finished by 09:14', 1770, 969, 30, c, 'right'))
}
function span(v) {
  const { c, low } = page(v, 'Full run     /     Cumulative time', true)
  const data = [
    ['Elapsed', 4669.684, '77m 49.684s'],
    ['Three machines', 3926.099, '65m 26.099s'],
    ['Five slots', 3819.709, '63m 39.709s']
  ]
  for (const [i, [label, duration, stamp]] of data.entries()) {
    const y = 315 + i * 212,
      q = pop(v.p, i * 0.205, 0.253 + i * 0.205)
    text(label, 119, y, 62, c, 650)
    rect(122, y + 47, 1640, 34, alpha(c, 0.15))
    rect(122, y + 47, ((1640 * duration) / 4669.684) * q, 34, i === 1 ? red : c)
    fade(q, () => tag(stamp, 1760, y - 2, 49, c, 'right'))
  }
  tag('08:13:55.929 UTC', 120, 963, 32, low)
  tag('09:31:45.613 UTC', 1760, 963, 32, low, 'right')
}
function union(v) {
  const { c, low } = page(v, 'Verification     /     One machine, two jobs')
  const x = 596,
    w = 1103,
    y = 316
  const q = pop(v.p, 0.03, 0.39)
  const b = pop(v.p, 0.23, 0.58)
  tag('Job 1', 134, y + 40, 37, low)
  tag('Job 2', 134, y + 148, 37, low)
  rect(x, y, ((w * 60) / 105) * q, 54, paper)
  rect(x + (w * 15) / 105, y + 108, ((w * 90) / 105) * q, 54, muted)
  tag('Machine busy', 134, y + 348, 37, c)
  rect(x, y + 294, w * b, 68, red)
  tag('1 ms steps', 134, y + 501, 37, low)
  for (let i = 0; i < 134; i++) {
    const k = pop(v.p, 0.34 + i * 0.0026, 0.454 + i * 0.0026)
    rect(x + (i * w) / 134, y + 451, 5, 59 * k, paper)
  }
  fade(pop(v.p, 0.65, 0.83), () => tag('Same result    /    105 s', 1698, 963, 38, gold, 'right'))
  tag('Worked example', 136, 963, 32, low)
}
export const researchScenes = {
  lanes,
  polls,
  gaps,
  utilization,
  contact,
  overlap,
  runs,
  span,
  union,
  gapEnd: gaps
}
