// Opening and closing camera moves. The instrument itself is ray-traced in Blender.
import {
  W,
  H,
  g,
  rect,
  tag,
  text,
  ticks,
  alpha,
  fade,
  line,
  lift,
  arc,
  mark,
  lockup,
  poly,
  ink,
  red,
  paper,
  muted,
  black,
  green,
  base,
  glow,
  dial,
  dot,
  gradient,
  pop,
  ease,
  pivot,
  mix,
  tau,
  cross
} from './paint.mjs'
import { lead } from './edit.mjs'

export function plateFor({ scene, number, localFrame }) {
  if (scene === 'intro') return ['macro', localFrame]
  if (scene === 'dial') return ['top', 21 + localFrame]
  if (scene === 'opener') {
    const shot = lead[number][0]
    const offset = { '02': 8, '03': 32, '04': 10, '05': 8, '06': 16, '07': 6, '08': 0, '09': 80 }[number]
    return [shot, localFrame + offset]
  }
}
function camera(v) {
  g.drawImage(v.plate, 0, 0, W, H)
}
function opener(v) {
  const { t, number, p } = v
  camera(v)
  const [, a, b] = lead[number]
  rect(0, 0, W, H, gradient(0, 0, 1520, 0, alpha(black, 0.86), alpha(ink, 0.56), alpha(ink, 0)))
  rect(0, 0, W, H, gradient(0, H, 0, 490, alpha(ink, 0.58), alpha(ink, 0)))
  const q = pop(t, 0, 0.61)
  const baseline = b ? 622 : 735
  line(110, baseline - 266, 110 + 118 * q, baseline - 266, red, 10)
  fade(q, () => tag('Tutti Mission Control     /     ' + number, 110, baseline - 196, 30, paper))
  const grow = 1 + 0.035 * p
  pivot(102, baseline, grow, () => {
    lift(a, (t - 0.04) / 0.64, 0, 0, 202, paper, 770, 'left', 1280)
    if (b) lift(b, (t - 0.17) / 0.64, 0, 175, 202, paper, 770, 'left', 1280)
  })
  fade(q, () => {
    tag('Study   /   23 Dec 2026', 110, 984, 25, muted)
    ticks(1352, 977, 456, 48, -28, alpha(paper, 0.78), 6, pop(t, 0, 1.5))
    rect(1352 + 456 * p, 939, 5, 48, red)
  })
}
function intro(v) {
  const { t, p } = v
  camera(v)
  rect(0, 0, W, H, gradient(0, 0, 1370, 0, alpha(black, 0.83), alpha(ink, 0.43), alpha(ink, 0)))
  const k = pop(t, 0.21, 0.77)
  fade(pop(t, 0.02, 0.73), () => lockup(105, 88, 231, 1))
  fade(k, () => {
    pivot(345, 577, 1 + 0.13 * (1 - k) + 0.024 * p, () => text('2', -9, 161, 597, paper, 800, 'center'))
    rect(139, 802, 97 * k, 9, red)
    tag('Active', 268, 823, 47, paper)
    fade(pop(t, 0.93, 1.58), () => {
      dot(153, 923, 13, green)
      tag('B', 194, 939, 45, paper)
      dot(303, 923, 13, green)
      tag('D', 344, 939, 45, paper)
    })
  })
}
function beat(v) {
  const { p, t } = v
  const fail = v.scene === 'fail',
    c = fail ? ink : paper
  base(fail ? red : ink, p)
  const k = pop(t, 0, 0.55)
  const x = 514,
    y = 537
  pivot(x, y, 1.21 - 0.22 * k + v.p * 0.035, () => {
    arc(0, 0, 344, alpha(c, 0.24), 3)
    arc(0, 0, 344, c, 14, k * 0.745, 0.12 + p * 0.13)
    for (let n = 0; n < 60; n++) {
      const a = (n * tau) / 60
      const d = 366 + (n % 5 ? 15 : 38)
      line(366 * Math.cos(a), 366 * Math.sin(a), d * Math.cos(a), d * Math.sin(a), alpha(c, 0.6), n % 5 ? 2 : 4)
    }
    text(fail ? 'B' : 'C', -13, 163, 461, c, 760, 'center')
    const status = fail ? ink : green
    dot(232, -244, 70, status)
    if (fail) cross(232, -244, 24, paper, 10)
    else
      poly(
        [
          [218, -273],
          [218, -215],
          [262, -244]
        ],
        ink
      )
  })
  fade(k, () => {
    tag('10:00:55  UTC', 1034, 415, 43, c)
    lift(fail ? 'Failed.' : 'Started.', t / 0.47, 1026, 633, 186, c, 780, 'left', 802)
    line(1034, 700, 1794, 700, alpha(c, 0.5), 2)
    tag(fail ? 'Event    10' : 'Event    11', 1034, 779, 33, c)
    tag('Same instant', 1794, 779, 30, c, 'right')
  })
}
function still(v) {
  base(paper, v.p)
  const k = pop(v.t, 0.04, 0.6)
  fade(k, () => {
    tag('Tutti Mission Control', 102, 122, 32, ink)
    mark(1770, 105, 30, ink, paper)
  })
  pivot(960, 540, 1.01 - 0.04 * v.p, () => {
    lift('Still two.', (v.t + 0.02) / 0.56, 0, 142, 407, ink, 800, 'center', 1700, -0.056)
  })
  const x = 102 + 1716 * ease(v.t, 0.04, 1.48)
  line(102, 878, 1818, 878, alpha(ink, 0.19), 3)
  line(102, 878, x, 878, red, 8)
  dot(x, 878, 17, red)
  fade(k, () => {
    tag('Active', 102, 972, 36, ink)
    tag('02', 1818, 972, 36, ink, 'right')
  })
}
function five(v) {
  base(red, v.p)
  const q = pop(v.t, 0, 0.6)
  pivot(576, 538, 1.14 - 0.15 * q + 0.044 * v.p, () => {
    arc(0, 0, 398, ink, 9, q)
    for (let i = 0; i < 5; i++) {
      const a = tau * (i / 5 - 0.25 + 0.22 * (1 - q))
      dot(398 * Math.cos(a), 398 * Math.sin(a), 44 * pop(v.t, 0.125 * i, 0.125 * i + 0.38), ink)
    }
    text('5', -17, 198, 562, ink, 800, 'center')
  })
  lift('Changes.', (v.t - 0.19) / 0.68, 1087, 589, 157, ink, 760, 'left', 762)
  fade(pop(v.t, 0.47, 0.91), () => tag('In priority order', 1094, 691, 31, ink))
}
function dialShot(v) {
  camera(v)
  rect(0, 0, W, H, gradient(0, 0, 0, 280, alpha(black, 0.55), alpha(ink, 0)))
  const k = pop(v.t, 0.05, 0.72)
  fade(k, () => {
    tag('Tutti', 94, 103, 30, paper)
    tag('Mission control', 1826, 103, 30, paper, 'right')
  })
}
function two(v) {
  base(ink, v.p)
  const t = v.t
  const a = pop(t, 0.05, 0.75)
  const b = pop(t, 1.05, 1.81)
  const c = pop(t, 1.47, 2.12)
  const q = pop(t, 0.87, 1.91)
  fade(a, () => {
    tag('Active', 960, 162, 41, paper, 'center')
    ticks(812, 241, 296, 24, -19, alpha(paper, 0.48), 4, a)
    pivot(960 - 525 * q, 579, mix(1, 0.73, q), () => {
      text('2', -18, 202, 583, paper, 790, 'center')
    })
  })
  fade(q, () => {
    line(782, 324, 782, 324 + 485 * q, alpha(paper, 0.35), 3)
    for (const [i, k] of [b, c].entries()) {
      const x = 1125 + 432 * i
      arc(x, 581, 175, alpha(paper, 0.18), 7)
      arc(x, 581, 175, green, 11, k)
      fade(k, () => {
        text('CD'[i], x - 4, 666, 240, paper, 750, 'center')
        const angle = (v.p * 1.13 + 0.125 * i) * tau
        const u = x + 175 * Math.cos(angle),
          z = 581 + 175 * Math.sin(angle)
        dot(u, z, 21, ink)
        dot(u, z, 11, green)
      })
    }
    tag('10:00:55 UTC', 960, 938, 32, muted, 'center')
  })
}
function sign(v) {
  const { t, p } = v
  base(ink, p)
  const k = pop(t, 0.11, 1.33)
  const w = 685
  glow(960, 551, 710, red, 0.12 - 0.07 * k)
  for (let i = 1; i < 4; i++) {
    const q = pop(t, 0.09 * i, 0.09 * i + 1.64)
    arc(960, 540, 260 + (180 + i * 160) * q, alpha(paper, (1 - q) * 0.23), 2)
  }
  pivot(960, 519, 1.07 - 0.07 * k, () => {
    lockup(-w * 0.5, -147, w, k)
    fade(pop(t, 0.56, 1.54), () => tag('Mission Control', 0, 135, 41, paper, 'center', 780, 0.23))
  })
  if (v.number !== '01') {
    fade(pop(t, 0.48, 1.22), () => {
      tag(v.number + '    /    ' + v.title, 960, 888, 27, muted, 'center', 1490)
    })
  }
  rect(0, 0, W, H, alpha(ink, ease(t, v.span - 0.42, v.span)))
}
export const studio = { opener, intro, fail: beat, start: beat, still, five, dial: dialShot, two, sign }
