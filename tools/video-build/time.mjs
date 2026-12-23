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
  ink,
  red,
  paper,
  muted,
  green,
  gold,
  dot,
  pop,
  ease,
  mix,
  ramp,
  brick,
  pad
} from './paint.mjs'
import { page, rule, key, label, event, halo } from './instruments.mjs'
import { photo } from './captures.mjs'

function borrowed(v) {
  const { c, low } = page(v, 'All sources      /      Measured behavior', true)
  const k = pop(v.p, 0.04, 0.3),
    l = pop(v.p, 0.35, 0.64)
  const y = 517
  for (const [i, a] of ['First source', 'Second source'].entries()) {
    const x = 119 + 1264 * i
    tag(a, x, 303, 33, low)
    text(i ? '0' : '2', x - 6, 524, 215, ink, 770)
    tag(i ? '15 seconds' : '6 minutes', x, 638, 41, ink)
  }
  for (const [i, n] of [l, k].entries()) {
    const x = i ? 1297 : 535
    const x2 = i ? 1222 : 677
    line(x, 509, x2, 509, alpha(ink, 0.22), 4)
    dot(mix(x, x2, n), 509, 15, red)
  }
  rect(686, 286, 535, 428, ink, 32)
  fade(k, () => tag('Current', 952, 395, 42, green, 'center'))
  fade(l, () => text('2 active', 953, 541, 127, paper, 740, 'center', 463))
  fade(pop(v.p, 0.58, 0.77), () => tag('0 waiting', 953, 655, 37, gold, 'center'))
  key(v, 'Waiting readings    /    None', c, low, 0.72)
}
function expiry(v) {
  const { c } = page(v, 'Review    /    Age of the first report')
  const expired = v.p >= 0.59
  const value = v.p < 0.26 ? 118 + Math.floor(2 * ramp(v.p, 0, 0.25)) : expired ? 121 : 120
  const x = 502,
    y = 537
  halo(x, y, 326, (value % 60) / 60 || 1, c, expired ? red : green)
  tag('10:0' + Math.floor(value / 60) + ':' + pad(value % 60), x, 561, 77, c, 'center', 453, -0.04)
  tag('UTC', x, 632, 31, muted, 'center')
  tag('Age', 965, 323, 36, muted)
  text(value + ' s', 949, 547, 232, paper, 750, 'left', 832)
  rect(968, 606, 767, 4, alpha(paper, 0.19))
  text(expired ? 'Stale' : 'Current', 961, 746, 115, expired ? gold : green, 660)
  fade(pop(v.p, 0.31, 0.49), () => {
    tag(expired ? '1 of 2 current' : '2 of 2 current', 968, 887, 34, muted)
  })
}
function sources(v) {
  const { c, low } = page(v, 'Latest measurements     /     Six-minute replay', true)
  const p = pop(v.t, 0, 1.09),
    x = 157,
    w = 1592
  tag('First source', x, 266, 37, c)
  tag('Second source', x, 615, 37, c)
  for (const i of [0, 1]) {
    const y = 386 + 332 * i
    rule(x, y, w, c, p)
    ticks(x, y + 29, w, 60, 29, alpha(c, 0.38), 5)
    const points = i
      ? [
          [120, 1],
          [150, 6],
          [180, 2],
          [270, 0],
          [345, 0]
        ]
      : [[0, 2]]
    for (const [sec, n] of points) {
      const xx = x + (w * sec) / 360
      const k = pop(v.p, sec / 725, 0.185 + sec / 725)
      dot(xx, y, 45 * k, i ? ink : red)
      fade(k, () => text(n, xx, y + 17, 47, paper, 670, 'center'))
    }
    const start = x + (w * (i ? 345 : 0)) / 360
    const s = pop(v.p, 0.44 + 0.13 * i, 0.7 + 0.13 * i)
    line(start, y - 65, mix(start, x + w, s), y - 65, i ? ink : brick, 4)
    tag(i ? '15 s old' : '6 min old', x + w, y - 108, 35, i ? ink : brick, 'right')
  }
  line(x + w, 297, x + w, 815, red, 5)
  tag('10:00', x, 870, 29, c)
  tag('10:06', x + w, 870, 29, c, 'right')
  key(v, 'Active    /    1 current source', c, low, 0.68)
}
function missing(v) {
  event(
    v,
    [
      ['Known source set', '1 of 2 current'],
      ['Unknown set', '1 current report'],
      ['Read error', 'Retry'],
      ['No sample', 'Gap']
    ],
    {
      heading: 'Coverage     /     Proposed',
      question: 'Who should report?',
      light: false,
      times: [0.03, 0.27, 0.54, 0.77]
    }
  )
}
function late(v) {
  const { c, low } = page(v, 'Observation time     /     Second source', true)
  const a = ease(v.p, 0.23, 0.57)
  const pts = [
    [120, 1],
    [150, 6],
    [180, 2],
    [270, 0],
    [345, 0]
  ]
  const x = 222,
    y = 786,
    w = 1511
  for (let n = 0; n <= 6; n += 2) {
    tag(n, 141, y + 11 - 76 * n, 32, low, 'center')
    rule(x, y - 76 * n, w, c, pop(v.t, 0.02, 0.74))
  }
  for (const [i, [sec, num]] of pts.entries()) {
    const k = i === 1 ? a : pop(v.p, i * 0.024, i * 0.024 + 0.16)
    const xx = x + (w * (sec - 120)) / 225,
      yy = y - num * 76
    fade(k, () => {
      dot(xx, yy, 39, i === 1 ? red : ink)
      text(num, xx, yy + 15, 42, paper, 670, 'center')
      tag('10:' + pad(Math.floor(sec / 60)) + ':' + pad(sec % 60), xx, y + 108, 29, c, 'center', 176)
    })
  }
  fade(a, () => {
    tag('Late', x + (w * 30) / 225, 227, 35, brick, 'center')
    arc(x + (w * 30) / 225, y - 456, 58, red, 4)
  })
  fade(pop(v.p, 0.61, 0.77), () => {
    arc(x + w, y, 53, brick, 5)
    tag('Latest    /    0', 1746, 293, 41, ink, 'right')
  })
}
function quiet(v) {
  const { c, low } = page(v, 'State changes only    /    One job')
  const x = 130,
    w = 1651
  label(v, 'Running.', paper)
  const progress = ease(v.p, 0.045, 0.74)
  line(x, 516, x + w, 516, alpha(c, 0.15), 5)
  line(x, 516, x + w * progress, 516, green, 12)
  dot(x, 516, 24, green)
  dot(x + w * progress, 516, 14, green)
  tag('Start event', x, 602, 31, c)
  fade(pop(v.p, 0.25, 0.39), () => tag('No further change', x + w, 602, 31, c, 'right'))
  tag('Contact checks', x, 767, 31, low)
  for (let i = 0; i < 15; i++) {
    const xx = 572 + 82 * i
    const k = pop(v.p, 0.21 + i * 0.03, 0.33 + i * 0.03)
    if (i === 10 || i === 11) arc(xx, 753, 14 * k, gold, 4)
    else dot(xx, 753, 14 * k, muted)
  }
  key(v, 'One tracked job     /     Contact checked separately', c, low, 0.68)
}
function link(v) {
  const { c, low } = page(v, 'Proposed     /     One measurement', true)
  for (const [i, a] of ['Tile', 'Chart', 'Table'].entries()) {
    const x = 375 + i * 580,
      y = 530
    const k = pop(v.p, 0.01 + 0.135 * i, 0.23 + 0.135 * i)
    arc(x, y, 201, alpha(c, 0.21), 3)
    arc(x, y, 201, red, 9, k)
    if (i < 2) line(x + 201, y, x + 201 + 178 * k, y, c, 3)
    tag(a, x, 878, 38, c, 'center')
    fade(k, () => {
      text('0', x, y + 51, 143, c, 770, 'center')
      tag('10:05:45', x, y + 129, 26, low, 'center')
    })
  }
  key(v, 'Second source    /    Active jobs    /    UTC', c, low, 0.56)
}
function order(v) {
  const { c, low } = page(v, 'Event identity      /      Same instant', true)
  label(v, '10:00:55 UTC', c)
  const k = pop(v.p, 0.12, 0.4)
  for (let i = 0; i < 2; i++) {
    const x = 115 + 881 * i,
      q = pop(v.p, 0.075 + 0.19 * i, 0.31 + 0.19 * i)
    const y = 619
    rule(x, 463, 810, c, q)
    tag('Sequence ' + (i + 10), x, 546, 34, low)
    lift(i ? 'C started' : 'B failed', q, x, y + 120, 137, i ? ink : brick, 720, 'left', 797)
  }
  key(v, 'Elapsed time    /    0 seconds', c, low, 0.55)
}
function impact(v) {
  if (v.p < 0.23) {
    photo({ ...v, p: v.p / 0.23, span: v.span * 0.23 })
    return
  }
  const q = ramp(v.p, 0.23, 1)
  const { c, low } = page(v, 'GitHub incident     /     7 December     /     UTC')
  const x = 201,
    w = 1501
  const pos = (m) => x + (w * m) / 58
  for (let n = 0; n < 2; n++) {
    const y = 431 + n * 292
    const k = pop(q, 0.04 + n * 0.26, 0.33 + n * 0.26)
    const start = n ? 18 : 0,
      end = n ? 58 : 48
    tag(n ? 'Public updates' : 'Impact', 119, y - 133, 33, low)
    rule(x, y, w, c)
    if (!n) rect(pos(0), y - 14, (pos(48) - x) * k, 28, red)
    for (const [i, m] of [start, end].entries()) {
      const xx = pos(m)
      fade(k, () => {
        dot(xx, y, 20, n ? paper : red)
        tag(
          [
            ['19:11', '19:59'],
            ['19:29', '20:09']
          ][n][i],
          xx,
          y - 63,
          42,
          paper,
          'center'
        )
      })
    }
  }
  fade(pop(q, 0.52, 0.77), () => {
    for (const [a, b, minutes] of [
      [0, 18, 18],
      [48, 58, 10]
    ]) {
      line(pos(a), 867, pos(b), 867, gold, 4)
      for (const x of [pos(a), pos(b)]) line(x, 854, x, 881, gold, 4)
      tag('+' + minutes + ' min', pos((a + b) / 2), 955, 39, gold, 'center')
    }
  })
}
function arrival(v) {
  const { c, low } = page(v, 'Archive     /     Time fields', true)
  const x = 190,
    w = 1510
  tag('When observed', x, 346, 36, low)
  tag('When received', x + w, 346, 36, low, 'right')
  const k = pop(v.p, 0.09, 0.43)
  line(x, 563, x + w, 563, alpha(c, 0.25), 4, [15, 11])
  dot(x, 563, 44, ink)
  text('Recorded', x - 4, 752, 104, ink, 708)
  fade(k, () => {
    arc(x + w, 563, 65, red, 6)
    text('?', x + w, 594, 85, ink, 720, 'center')
    text('Unavailable', x + w, 752, 104, brick, 708, 'right')
  })
  key(v, 'Required for replay    /    Receipt cutoff', c, low, 0.58)
}
function recovery(v) {
  const { c } = page(v, 'AWS example    /    Attempt history')
  const p = pop(v.p, 0.06, 0.46)
  for (const [i, a] of ['Failed', 'Succeeded'].entries()) {
    const x = 117 + 820 * i
    tag('Attempt 0' + (i + 2), x, 403, 40, muted)
    lift(a, i ? p : pop(v.t, 0, 0.73), x - 4, 635, 154, i ? green : paper, 720, 'left', 848)
    rect(x, 730, 702 * (i ? p : 1), 11, i ? green : red)
  }
  key(v, 'One history     /     Both outcomes', c, muted, 0.59)
}
export const time = { borrowed, expiry, sources, missing, late, quiet, link, order, impact, arrival, recovery }
