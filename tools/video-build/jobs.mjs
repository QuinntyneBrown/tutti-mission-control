import {
  rect,
  tag,
  text,
  ticks,
  alpha,
  fade,
  line,
  lift,
  arc,
  outline,
  pointer,
  ink,
  red,
  paper,
  muted,
  green,
  gold,
  dot,
  pop,
  ease,
  cross,
  hatch,
  fog,
  brick
} from './paint.mjs'
import { page, rule, key, label, nextTo, event, locator, halo } from './instruments.mjs'
import { pin } from './priorities.mjs'

function waitTotal(v) {
  page(v, 'Job C    /    Observed wait')
  const t = v.t
  const x = 475
  halo(x, 550, 316, pop(t, 0.02, 1.56), paper)
  tag('06:45', x, 597, 139, paper, 'center', 438, -0.067)
  lift('405 s', t / 0.68, 912, 570, 270, paper, 760, 'left', 885)
  fade(pop(v.p, 0.23, 0.5), () => tag('Before execution', 925, 686, 41, gold))
}
function queue(v) {
  const { c, low } = page(v, 'Job C     /     At five minutes')
  const x = 114,
    w = 1690,
    z = x + (w * 285) / 405
  const progress = ease(v.p, 0.04, 0.62)
  const at = Math.min(300, Math.floor(progress * 300 + 0.0001))
  const q = Math.max(0, at - 285)
  tag('Total wait', x, 330, 36, low)
  tag('In queue', z + 11, 330, 36, low)
  text(at + ' s', x - 5, 542, 202, c, 740)
  text(q + ' s', z + 10, 542, 202, paper, 740, 'left', 493)
  rect(x, 670, w, 52, alpha(paper, 0.12))
  rect(x, 670, (w * Math.min(at, 285)) / 405, 52, red)
  rect(z, 670, (w * q) / 405, 52, gold)
  locator(x, 670, w, at / 405, paper)
  ticks(x, 743, w, 81, 32, muted, 9)
  for (const [i, xx] of [x, z, x + w].entries()) {
    tag(['10:00:00', '10:04:45', '10:06:45'][i], xx, 846, 32, muted, ['left', 'center', 'right'][i])
  }
  key(v, '300 s elapsed    /    15 s in queue', c, low, 0.69)
}
function unknown(v) {
  const { c, low } = page(v, 'Missing event    /    Queue entry', true)
  const x = 114,
    w = 1694,
    a = (w * 285) / 405
  const k = ease(v.p, 0.095, 0.32)
  label(v, '405 seconds', ink)
  // Hold the labels in place. Hand each value over through clear space.
  tag('Blocked    /', x, 522, 38, ink)
  tag('Queued    /', x + w - 548, 522, 38, ink)
  fade(Math.abs(1 - 2 * k), () => {
    tag(k < 0.5 ? '285 s' : 'Unknown', x + 390, 522, 38, ink)
    tag(k < 0.5 ? '120 s' : 'Unknown', x + w, 522, 38, ink, 'right')
  })
  fade(1 - k, () => {
    rect(x, 597, a, 105, red)
    rect(x + a, 597, w - a, 105, ink)
    line(x + a, 568, x + a, 738, ink, 5)
  })
  fade(k, () => {
    rect(x, 597, w, 105, alpha(ink, 0.075))
    hatch(x, 597, w, 105, brick, 22)
    for (const j of [x, x + w]) line(j, 560, j, 737, ink, 6)
  })
  tag('First block', x, 796, 31, low)
  tag('Start', x + w, 796, 31, low, 'right')
  key(v, 'Attempt history    /    Retry, cancel, block again', c, low, 0.55)
}
function identity(v) {
  const { c, low } = page(v, 'Identity check    /    Before drawing a graph')
  for (const [i, a] of ['Task', 'Dependency', 'Executor'].entries()) {
    const x = 355 + i * 601,
      y = 495
    const q = pop(v.p, i * 0.18, i * 0.18 + 0.28)
    arc(x, y, 179, alpha(c, 0.3), 4)
    arc(x, y, 179, red, 10, q)
    if (i < 2) fade(q, () => nextTo(x + 300, y, muted, 0.85))
    fade(q, () => text('?', x - 3, y + 76, 212, c, 750, 'center'))
    text(a, x, 818, 73, c, 690, 'center')
  }
  key(v, 'A claim alone    /    Executor unknown', c, low, 0.68)
}
function pending(v) {
  const { c, low } = page(v, 'Open work     /     Example', true)
  const q = pop(v.p, 0.04, 0.49)
  const x = 126,
    y = 306
  for (let i = 0; i < 10; i++) {
    const yy = y + 55 * i,
      w = 748
    const k = pop(v.p, i * 0.02, 0.25 + i * 0.02)
    rect(x, yy, w * k, 20, alpha(c, 0.19))
    hatch(x, yy, w * k, 20, fog, 15)
    dot(x + w * k, yy + 10, 10, red)
  }
  tag('10 waiting', x, 236, 41, c)
  lift('0', q, 1157, 644, 434, c, 760, 'center')
  fade(q, () => tag('Starts', 1351, 639, 47, c))
  key(v, 'No completed durations', c, low, 0.43)
}
function reason(v) {
  event(
    v,
    [
      ['This attempt', 'Reason unknown'],
      ['Another attempt', 'No matching slot']
    ],
    {
      heading: 'Scheduler evidence    /    Example',
      question: 'Which attempt?',
      light: false,
      times: [0.12, 0.52],
      foot: 'Different attempt    /    Different evidence'
    }
  )
}
function savings(v) {
  const { c, low } = page(v, 'Capacity decision    /    Evidence limit', true)
  const k = pop(v.p, 0.21, 0.55)
  tag('Observed delay', 119, 322, 39, low)
  tag('Potential savings', 1066, 322, 39, low)
  lift('405 s', v.t / 0.77, 100, 650, 268, ink, 785, 'left', 740)
  nextTo(952, 550, red, 0.97)
  lift('?', k, 1125, 676, 385, brick, 750, 'left', 601)
  key(v, 'One shortage report    /    Savings unknown', c, low, 0.59)
}
function refresh(v) {
  const { c, low } = page(v, 'Refresh test     /     Two repetitions', true)
  const phase = ease(v.p, 0.16, 0.32) + ease(v.p, 0.57, 0.71) - ease(v.p, 0.38, 0.49)
  const x = 958,
    dx = 323
  const y = 570
  for (let i = 0; i < 3; i++) {
    const xx = x + (i - 1) * dx
    tag(90 + i, xx, 319, 43, low, 'center')
    rect(xx - 135, y - 134, 270, 268, green, 34)
  }
  const xx = x - phase * dx
  rect(xx - 135, y - 134, 270, 268, red, 34)
  cross(xx, y, 50, ink, 24)
  outline(x - 157, y - 157, 314, 314, ink, 7, 42)
  pointer(x + 18, y + 12, 1.9)
  const k = v.p > 0.44 ? 2 : 1
  tag('Pass 0' + k, 120, 972, 34, low)
  text(phase > 0.5 ? 'Test succeeded' : 'Review failed', 960, 947, 83, c, 680, 'center')
  tag('Pointer    /    91', 1790, 972, 34, c, 'right')
}
function twins(v) {
  const { c, low } = page(v, 'Anonymous entries    /    Illustrative pair')
  const k = pop(v.p, 0.22, 0.53)
  for (const [i, a] of ['Left entry', 'Right entry'].entries()) {
    const x = 123 + i * 911
    tag(a, x, 299, 34, low)
    rule(x, 367, 760, c)
    lift('Review', v.t / 0.68, x - 4, 556, 137, c, 700)
    fade(k, () => {
      text('Failed', x, 680, 64, gold, 690)
      tag('07:40 UTC    /    45 s', x, 791, 36, muted)
    })
  }
  key(v, 'Matching public fields    /    Identity unconfirmed', c, low, 0.6)
}
function hold(v) {
  const { c, low } = page(v, 'Inspect    /    Proposed')
  const held = v.p > 0.31,
    release = v.scene === 'release'
  const holdActive = !release ? held : v.p < 0.46
  const x = 472,
    y = 548
  const erased = release && v.p > 0.72
  const k = pop(v.t, 0.05, 0.65)
  halo(x, y, 301, holdActive ? 1 : v.p, c, holdActive ? green : red)
  text(erased ? '—' : release && !holdActive ? '—' : '91', x - 4, y + 81, 230, paper, 760, 'center')
  tag(erased ? 'Cleared' : holdActive ? 'Held' : 'Preview', x, 947, 38, holdActive ? green : paper, 'center')
  if (!release) {
    for (const [i, [a, b]] of [
      ['Entry', 'Review failed'],
      ['Created', '07:40 UTC'],
      ['View', 'Frozen order and filters']
    ].entries()) {
      const yy = 288 + i * 192,
        q = pop(v.p, 0.075 + i * 0.14, 0.27 + i * 0.14)
      rule(913, yy - 43, 846, c, k)
      tag(a, 915, yy + 17, 31, low)
      fade(q, () => text(b, 913, yy + 104, 70, c, 660, 'left', 843))
    }
    fade(pop(v.p, 0.62, 0.78), () => tag('Contact warnings    /    Live', 917, 943, 36, gold))
  } else {
    lift(
      erased ? 'Access ended' : holdActive ? 'New report' : 'Latest sample',
      v.t / 0.83,
      877,
      468,
      115,
      c,
      720,
      'left',
      913
    )
    if (holdActive) {
      rect(888, 582, 643, 144, red, 15)
      text('Show latest', 1209, 680, 68, ink, 690, 'center')
      pointer(1458 - 74 * ease(v.p, 0.21, 0.39), 748 - 84 * ease(v.p, 0.21, 0.39), 1.2)
    } else tag(erased ? 'Held data cleared' : 'Selection released', 889, 682, 40, erased ? gold : green)
  }
}
function denominator(v) {
  const { c, low } = page(v, 'All finished jobs    /    Factory fixture')
  const x = 493,
    y = 556,
    r = 283
  const k = pop(v.p, 0.012, 0.48)
  arc(x, y, r, alpha(paper, 0.13), 67)
  const vals = [112, 9, 3],
    colors = [green, red, gold]
  let elapsed = 0
  for (const [i, n] of vals.entries()) {
    const part = n / 124
    arc(x, y, r, colors[i], 67, Math.max(0, Math.min(k - elapsed, part) - 0.001), elapsed - 0.25)
    const yy = 332 + i * 171
    dot(1010, yy + 8, 18, colors[i])
    text(['Succeeded', 'Failed', 'Canceled'][i], 1070, yy + 32, 66, c, 555)
    fade(pop(v.p, i * 0.087, 0.27 + i * 0.087), () => text(n, 1767, yy + 32, 85, paper, 760, 'right'))
    rule(999, yy + 91, 770, c, k)
    elapsed += part
  }
  text('124', x - 5, y + 29, 154, c, 760, 'center')
  tag('Finished', x, y + 114, 32, muted, 'center')
  fade(pop(v.p, 0.56, 0.73), () => tag('4 open    /    128 submitted', 1006, 908, 39, gold))
}
function fractions(v) {
  const { c, low } = page(v, 'Same numerator     /     Two denominators', true)
  for (const [i, total] of [124, 128].entries()) {
    const q = pop(v.p, i * 0.32, i * 0.32 + 0.34)
    const y = 358 + 302 * i
    tag(i ? 'All submissions' : 'Finished jobs', 117, y - 112, 34, low)
    text('112 / ' + total, 112, y + 32, 108, c, 740)
    const w = 637
    rect(784, y - 40, w, 49, alpha(c, 0.17))
    rect(784, y - 40, ((w * 112) / total) * q, 49, i ? ink : red)
    fade(q, () => text((11200 / total).toFixed(1) + '%', 1794, y + 22, 98, ink, 710, 'right', 324))
  }
  key(v, '112 successes', c, low, 0.71)
}
function empties(v) {
  event(
    v,
    [
      ['No finished jobs', 'No rate'],
      ['No matches', 'Clear filter'],
      ['Empty history', 'No jobs yet'],
      ['Missing report', 'Check contact']
    ],
    {
      heading: 'Proposed     /    Empty states',
      times: [0.02, 0.37, 0.53, 0.69],
      columns: [170, 932, 1760]
    }
  )
}
export const jobs = {
  waitTotal,
  queue,
  unknown,
  identity,
  pending,
  reason,
  savings,
  refresh,
  twins,
  hold,
  release: hold,
  hundred: pin,
  denominator,
  fractions,
  empties,
  holdEnd: pin
}
