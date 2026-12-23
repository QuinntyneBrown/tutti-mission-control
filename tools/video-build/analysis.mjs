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
  brick
} from './paint.mjs'
import { page, rule, key, label, nextTo } from './instruments.mjs'

function readings(v) {
  const swap = v.scene === 'reverse'
  const { c, low } = page(
    v,
    swap ? 'Same statistics    /    Different order' : 'Four samples    /    Active jobs',
    true
  )
  const x = 156,
    step = 286,
    y = 822
  const slide = swap ? ease(v.p, 0.12, 0.4) : 0
  const q = swap ? 1 : pop(v.t, 0, 0.52)
  const top = 247
  const w = 1108
  for (let i = 0; i <= 10; i += 2) {
    const yy = y - i * 56
    tag(i, 112, yy + 9, 26, low, 'right')
    rule(x, yy, w, c, q)
  }
  for (const [i, n] of [4, 9, 2, 5].entries()) {
    const k = swap ? 1 : pop(v.p, 0.015 + i * 0.046, 0.196 + i * 0.046)
    const xx = x + 104 + i * step + step * slide * (i === 1 ? 1 : i === 2 ? -1 : 0)
    const z = i === 2 ? Math.sin(slide * Math.PI) * -116 : 0
    const h = n * 56 * k
    const col = n === 9 ? red : c
    rect(xx - 83, y - h + z, 166, h, col)
    if (i === 2 && z < 0) line(xx, y + z, xx, y, alpha(c, 0.52), 2, [7, 5])
    fade(k, () => text(n, xx, y - h - 32 + z, 63, col, 750, 'center'))
  }
  tag('Sample order', x, 948, 31, low)
  for (const [i, [name, value]] of [
    ['Last', 5],
    ['Mean', 5],
    ['Peak', 9]
  ].entries()) {
    const yy = top + 239 * i
    const k = pop(v.p, i * 0.18 + 0.08, 0.25 + i * 0.18)
    tag(name, 1436, yy, 35, low)
    fade(k, () => text(value, 1430, yy + 145, 145, i === 2 ? brick : c, 710))
  }
  if (swap) fade(pop(v.p, 0.54, 0.74), () => tag('4   2   9   5', 1194, 949, 40, brick, 'right'))
}
function range(v) {
  const { c, low } = page(v, 'One time bucket     /     Minimum, maximum and last')
  const x = 495,
    y = 874,
    k = pop(v.p, 0, 0.28)
  for (const [name, n] of [
    ['High', 9],
    ['Last', 5],
    ['Low', 2]
  ]) {
    const yy = y - (n - 2) * 85
    tag(name, x - 102, yy + 13, 35, muted, 'right')
    text(n, x + 90, yy + 22, 64, paper, 680)
  }
  line(x, y, x, y - 7 * 85 * k, muted, 10)
  for (const yy of [y, y - 7 * 85 * k]) line(x - 30, yy, x + 30, yy, muted, 10)
  dot(x, y - 255, 27 * pop(v.p, 0.19, 0.37), red)
  fade(pop(v.p, 0.34, 0.53), () => {
    nextTo(844, 549, paper, 0.93)
    tag('Original samples', 1047, 302, 34, muted)
    for (const [i, n] of [4, 9, 2, 5].entries()) {
      const xx = 1086 + i * 213,
        yy = 868 - 56 * n
      const a = pop(v.p, 0.38 + i * 0.061, 0.52 + i * 0.061)
      line(xx, 866, xx, yy, alpha(paper, 0.2), 3, [8, 9])
      dot(xx, yy, 42 * a, n === 9 ? red : paper)
      fade(a, () => text(n, xx, yy + 16, 43, ink, 710, 'center'))
    }
    rule(1035, 869, 745, paper)
  })
  fade(pop(v.p, 0.68, 0.85), () => tag('Order available in raw data', 1046, 955, 28, muted))
}
function baseline(v) {
  const { c, low } = page(v, 'Multiple sources     /     Illustrative timing', true)
  const x = 243,
    w = 1512
  const k = pop(v.p, 0.04, 0.41)
  rect(x + 252, 224, w - 280, 604, alpha(c, 0.043))
  line(x + 252, 218, x + 252, 840, c, 3, [10, 8])
  tag('Window', x + 299, 280, 31, low)
  tag('Baseline', x + 171, 282, 29, low, 'right')
  for (let j = 0; j < 2; j++) {
    const y = 546 + j * 234,
      values = j ? [1, 1, 2, 3, 6, 3, 2] : [2, 5, 7, 3, 2, 1, 1]
    tag('AB'[j], 121, y - 45, 37, ink)
    for (let i = 0; i < values.length; i++) {
      const xx = x + 223 * i,
        yy = y - values[i] * 24
      const q = pop(v.p, i * 0.052, 0.21 + i * 0.052)
      if (i < values.length - 1) {
        line(xx, yy, xx + 223 * q, yy, c, 5)
        line(xx + 223, yy, xx + 223, mix(yy, y - values[i + 1] * 24, q), c, 5)
      }
      const high = values[i] === Math.max(...values)
      dot(xx, yy, 12 * q, high ? red : c)
      if (high) arc(xx, yy, 34, red, 5, pop(v.p, 0.43, 0.68))
    }
  }
  key(v, 'Different peak times    /    Combined peak requires aligned samples', c, low, 0.66)
}
function tail(v) {
  const { c, low } = page(v, 'Seven jobs     /     Five measured waits')
  const x = 190,
    w = 1515
  const samples = [2, 3, 4, 7, 120]
  const q = pop(v.p, 0.1, 0.32)
  for (const [i, n] of samples.entries()) {
    const xx = x + 176 + i * 298,
      yy = 413
    const k = pop(v.p, 0.12 + i * 0.061, 0.265 + i * 0.061)
    const accent = n === 120
    arc(xx, yy, 127, alpha(paper, 0.21), 3)
    arc(xx, yy, 127, accent ? red : paper, 7, k)
    fade(k, () => {
      text(n, xx - 3, yy + 19, 99, c, 730, 'center', 202)
      tag('Sec', xx, yy + 85, 27, muted, 'center')
    })
  }
  rule(132, 667, 1660, c, q)
  for (let i = 0; i < 2; i++) {
    const xx = 174 + 810 * i
    fade(pop(v.p, 0.54 + i * 0.153, 0.68 + i * 0.153), () => {
      arc(xx, 839, 30, gold, 5)
      text('1', xx, 852, 37, gold, 720, 'center')
      text(i ? 'Missing start' : 'Pending', xx + 77, 859, 66, paper, 570)
    })
  }
}
function median(v) {
  const { c, low } = page(v, 'Completed waits     /     Seconds', true)
  const x = 155,
    w = 1597,
    y = 707
  const q = pop(v.p, 0.05, 0.48)
  const k = pop(v.p, 0.17, 0.48)
  for (const [i, [name, value]] of [
    ['Median', '4 s'],
    ['Mean', '27.2 s'],
    ['Longest', '120 s']
  ].entries()) {
    const xx = x + 574 * i
    tag(name, xx, 282, 35, low)
    lift(value, (v.p - 0.123 * i) * 4.5, xx - 6, 468, 151, i === 2 ? brick : c, 740, 'left', 508)
  }
  ticks(x, y + 32, w, 120, 26, alpha(c, 0.43), 10, q)
  rule(x, y, w, c)
  for (const [i, n] of [2, 3, 4, 7, 120].entries()) {
    const xx = x + (w * n) / 120,
      yy = y - [0, 33, 66, 0, 0][i]
    if (i === 1 || i === 2) line(xx, y, xx, yy, alpha(c, 0.31), 2)
    dot(xx, yy, pop(v.p, 0.04 * i, 0.17 + 0.04 * i) * (i === 4 ? 16 : 11), i === 4 ? red : c)
  }
  fade(k, () => {
    const xx = x + (27.2 / 120) * w
    line(xx, 590, xx, 764, brick, 5, [13, 8])
    tag('Mean', xx, 561, 29, brick, 'center')
  })
  for (let i = 0; i <= 120; i += 30) tag(i, x + (w * i) / 120, 825, 30, c, 'center')
  key(v, 'Longest job    /    120 of 136 measured seconds', c, low, 0.64)
}
function cohort(v) {
  const { c, low } = page(v, 'Cohort choice     /     Illustrative job')
  const x = 590,
    w = 778
  rect(x, 257, w, 536, alpha(paper, 0.075))
  for (const j of [x, x + w]) line(j, 243, j, 827, paper, 3, [9, 8])
  tag('Selected interval', x + w / 2, 324, 32, paper, 'center')
  const k = pop(v.p, 0.065, 0.54)
  const y = 529
  line(290, y, 290 + 1313 * k, y, muted, 6)
  for (const [i, [label, xx]] of [
    ['Submitted', 290],
    ['Started', 981],
    ['Finished', 1603]
  ].entries()) {
    const q = pop(v.p, i * 0.131, 0.17 + i * 0.131)
    dot(xx, y, 29 * q, i === 1 ? green : paper)
    fade(q, () => {
      text(label, xx, 675, 59, paper, 680, 'center')
      tag(i === 1 ? 'Inside' : 'Outside', xx, 747, 29, i === 1 ? green : muted, 'center')
    })
  }
  key(v, 'Submitted in range    /    0                  Started in range    /    1', c, low, 0.57)
}
function mixChart(v) {
  const shift = v.scene === 'mixLast'
  const { c, low } = page(v, 'Task mix     /     Ten completed jobs', true)
  const p = shift ? ease(v.p, 0.055, 0.42) : 0
  const n = Math.round(p * 8) + 1
  const x = 145,
    w = 142,
    y = 748
  const k = pop(v.p, 0, 0.36)
  for (let i = 0; i < 10; i++) {
    const long = i >= 10 - n
    const val = long ? 20 : 2,
      xx = x + w * i + 30 * i
    const q = shift ? 1 : pop(v.p, 0.014 * i, 0.16 + 0.014 * i)
    rect(xx, y - 14 * val * q, 120, 14 * val * q, long ? red : ink)
    fade(q, () => text(val + ' s', xx + 60, y - 14 * val - 36, 34, c, 660, 'center'))
  }
  rule(123, y + 7, 1677, c)
  text(((n * 20 + (10 - n) * 2) / 10).toFixed(1) + ' s', 124, 341, 174, c, 765)
  tag('Mean duration', 694, 337, 40, low)
  fade(shift ? 1 : k, () => {
    text(10 - n + (n === 9 ? ' test' : ' tests'), 143, 922, 69, c, 670)
    text(n + (n === 1 ? ' review' : ' reviews'), 1783, 922, 69, brick, 670, 'right')
  })
}
function sameScale(v) {
  const { c, low } = page(v, 'Like-for-like comparison    /    Seconds')
  const x = 665,
    w = 1042
  for (let i = 0; i < 2; i++) {
    const y = 329 + 302 * i,
      n = i ? 20 : 2
    text(i ? 'Reviews' : 'Tests', 122, y + 79, 86, paper, 680)
    for (let j = 0; j < 2; j++) {
      const yy = y + j * 105,
        q = pop(v.p, 0.046 + j * 0.12 + i * 0.19, 0.223 + j * 0.12 + i * 0.19)
      tag('AB'[j], x - 59, yy + 23, 32, muted)
      rect(x, yy - 11, ((w * n) / 20) * q, 36, j ? red : paper)
      fade(q, () => text(n + ' s', x + (w * n) / 20 + 32, yy + 21, 37, paper, 580))
    }
  }
  ticks(x, 842, w, 20, 27, muted, 5)
  for (let i = 0; i <= 20; i += 5) tag(i, x + (w * i) / 20, 927, 34, paper, 'center')
  tag('Same durations', 123, 927, 35, gold)
}
export const analysis = {
  readings,
  reverse: readings,
  range,
  baseline,
  tail,
  median,
  cohort,
  mixFirst: mixChart,
  mixLast: mixChart,
  sameScale
}
