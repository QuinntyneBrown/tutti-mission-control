import {
  rect,
  tag,
  text,
  alpha,
  fade,
  line,
  arc,
  outline,
  poly,
  ink,
  red,
  paper,
  muted,
  green,
  gold,
  neutral,
  warning,
  pop,
  ease,
  mix,
  cross,
  brick
} from './paint.mjs'
import { page, rule, key, nextTo, event, half } from './instruments.mjs'

function phone(v) {
  const { c, low } = page(v, 'Factory    /    360 CSS pixels')
  tag('100 jobs', 124, 336, 40, muted)
  const x = 154,
    y = 455
  for (let i = 0; i < 100; i++) {
    const xx = x + (i % 20) * 84,
      yy = y + Math.floor(i / 20) * 84
    const k = pop(v.t, (i % 20) * 0.019, 0.46 + (i % 20) * 0.019)
    const fail = [11, 66, 93, 94, 95].includes(i + 1)
    const col = fail ? red : i === 48 ? neutral : i >= 98 ? warning : i >= 96 ? paper : green
    rect(xx - k * 36, yy - k * 36, 72 * k, 72 * k, col, 6)
  }
  tag('20 columns', 1785, 336, 36, muted, 'right')
  fade(pop(v.p, 0.41, 0.72), () => tag('Smallest side     /     13.61 px', 126, 956, 38, paper))
}
function height(v) {
  const { c, low } = page(v, 'Height at 360 px    /    CSS trials', true)
  const x = 286
  const k = pop(v.p, 0.015, 0.42)
  const a = pop(v.p, 0.43, 0.76)
  const variants = [
    ['20 columns', 76],
    ['10 columns', 310],
    ['6 square', 886],
    ['6 adaptive', 812]
  ]
  const bottom = 805
  const h = bottom - 274
  for (const [i, [s, n]] of variants.entries()) {
    const xx = x + i * 450,
      q = i === 3 ? a : k
    const barH = (h * n) / 900
    rect(xx - 85, bottom - barH * q, 170, barH * q, n > 800 ? red : ink)
    text(s, xx, 892, 49, c, 630, 'center')
    fade(q, () => text(n, xx, bottom - barH * q - 36, 62, ink, 730, 'center'))
  }
  const yy = bottom - (h * 800) / 900
  line(106, yy, 1809, yy, brick, 3, [6, 7])
  tag('800 px screen', 126, yy - 38, 30, brick)
  tag('Grid height only', 1801, 991, 28, low, 'right')
}
function navigate(v) {
  const { c, low } = page(v, 'Keyboard proposal     /     Resize')
  const t = ease(v.p, 0.135, 0.38)
  const index = v.p < 0.55 ? 90 : v.p < 0.67 ? 91 : 97
  const x = 303,
    y = 259
  const gap = 61 - 24 * t
  const pt = (i) => [
    mix(x + (i % 10) * 61, x + 155 + (i % 6) * 37, t),
    mix(y + Math.floor(i / 10) * 61, y + Math.floor(i / 6) * 37, t)
  ]
  for (let i = 0; i < 100; i++) {
    const [xx, yy] = pt(i)
    rect(xx - gap * 0.4, yy - gap * 0.4, gap * 0.8, gap * 0.8, i === 90 ? red : alpha(c, 0.29), 4)
    if (i === 90) cross(xx, yy, gap * 0.17, ink, 3)
  }
  const [xx, yy] = pt(index)
  outline(xx - 0.53 * gap, yy - 0.53 * gap, 1.06 * gap, 1.06 * gap, gold, 4, 5)
  const n = t > 0.5 ? 6 : 10
  tag('Selected    /    91', 1073, 300, 37, muted)
  text(n + ' columns', 1065, 490, 105, c, 700, 'left', 740)
  tag('Focus', 1073, 668, 35, gold)
  text(index + 1, 1266, 678, 87, c, 700)
  const caption =
    v.p < 0.55
      ? 'Selection held'
      : v.p < 0.67
        ? 'Right   /   +1'
        : v.p < 0.83
          ? 'Down   /   +6'
          : 'Down   /   No entry'
  text(caption, 1071, 831, 59, paper, 620, 'left', 721)
}
function symbols(v) {
  const { c, low } = page(v, 'Status contrast    /    Dark panel')
  const values = [
    ['Succeeded', 7.37, green],
    ['Failed', 4.59, red],
    ['Canceled', 3.8, neutral],
    ['Running', 16.54, paper],
    ['Queued', 8.26, warning],
    ['Blocked', 8.26, warning]
  ]
  for (const [i, [name, ratio, col]] of values.entries()) {
    const xx = 267 + 275 * i,
      y = 465
    const k = pop(v.p, 0.014 * i, 0.19 + 0.014 * i)
    const q = i === 1 ? 1 : 1 - 0.8 * (ease(v.p, 0.38, 0.48) - ease(v.p, 0.59, 0.7))
    const s = pop(v.p, 0.66, 0.79)
    tag(name, xx, 286, 30, muted, 'center', 245)
    fade(q, () => rect(xx - 91 * k, y - 91 * k, 182 * k, 182 * k, col, 14))
    fade(k * (1 - s), () => text(ratio.toFixed(2), xx, 706, 61, c, 680, 'center'))
    fade(s, () => {
      if (i === 0) {
        line(xx - 38, y, xx - 11, y + 27, ink, 12)
        line(xx - 15, y + 30, xx + 40, y - 31, ink, 12)
      }
      if (i === 1) cross(xx, y, 33, ink, 12)
      if (i === 2) line(xx - 38, y, xx + 38, y, ink, 11)
      if (i === 3)
        poly(
          [
            [xx - 23, y - 36],
            [xx + 36, y],
            [xx - 23, y + 36]
          ],
          ink
        )
      if (i === 4) {
        arc(xx, y, 43, ink, 9)
        line(xx, y, xx, y - 29, ink, 8)
        line(xx, y, xx + 23, y + 6, ink, 8)
      }
      if (i === 5) for (const sign of [-1, 1]) rect(xx + sign * 21 - 9, y - 39, 18, 78, ink)
      if (i === 4) outline(xx - 111, y - 111, 222, 222, muted, 5, 18)
      if (i === 1) outline(xx - 119, y - 119, 238, 238, gold, 8, 22)
    })
  }
  if (v.p < 0.67) {
    tag('Unfiltered fill contrast    /    Ratio to panel', 117, 881, 33, c)
    fade(pop(v.p, 0.37, 0.49) * (1 - ease(v.p, 0.59, 0.67)), () =>
      tag('Failed filter    /    Others at 20% opacity', 117, 955, 29, gold)
    )
  } else {
    fade(pop(v.p, 0.66, 0.83), () => {
      text('Selected', 542, 713, 43, gold, 630, 'center')
      text('Focus', 1367, 713, 43, paper, 630, 'center')
      tag('Proposed     /     Distinct symbols', 117, 935, 32, c)
    })
  }
}
function owners(v) {
  half(
    v,
    'Research status    /    Future study',
    '0',
    'Participants observed',
    [
      ['Completed', 'Screen measurements'],
      ['Before recruitment', 'Privacy and access'],
      ['Pilot', 'Matched owner tasks']
    ],
    { light: true, emphasis: 0, footer: 'Familiar input methods' }
  )
}
function choice(v) {
  event(
    v,
    [
      ['Complete coverage', '0 active, 0 waiting'],
      ['Partial coverage', 'Total unknown'],
      ['Tied alert', 'First opening of B']
    ],
    {
      heading: 'Pilot    /    Moderator’s answer key',
      question: 'What counts as a hit?',
      times: [0.02, 0.27, 0.53],
      foot: 'Score finding the control separately'
    }
  )
}
function variant(v) {
  event(
    v,
    [
      ['Delay', 'Vary the reason'],
      ['Sample', 'Ask for a count first'],
      ['Capacity', 'Expire a report']
    ],
    {
      heading: 'Pilot    /    Three task families',
      question: 'Change one condition.',
      light: true,
      times: [0.02, 0.24, 0.59],
      foot: 'No hints before the first decision'
    }
  )
}
function balance(v) {
  const { c, low } = page(v, 'Pilot    /    Two designs, two matched cases')
  const labels = [
    ['A  /  X', 'B  /  Y'],
    ['A  /  Y', 'B  /  X'],
    ['B  /  X', 'A  /  Y'],
    ['B  /  Y', 'A  /  X']
  ]
  for (const [i, [a, b]] of labels.entries()) {
    const yy = 318 + i * 158,
      k = pop(v.p, 0.06 * i, 0.23 + 0.06 * i)
    fade(k, () => {
      tag(a, 145, yy, 44, i < 2 ? paper : gold)
      nextTo(491, yy - 17, muted, 0.65)
      tag(b, 651, yy, 44, i < 2 ? gold : paper)
    })
    rule(143, yy + 66, 725, paper, k)
  }
  const values = ['Wrong choices', 'Help or abandonment', 'Confident mistakes', 'Time if correct']
  values.forEach((x, i) =>
    fade(pop(v.p, 0.23 + i * 0.15, 0.39 + i * 0.15), () => {
      text(x, 1031, 318 + i * 158, 59, i === 3 ? green : paper, 650, 'left', 781)
    })
  )
}
function priority(v) {
  event(
    v,
    [
      ['First check', 'Privacy and access'],
      ['First comparison', 'Stale totals'],
      ['Reorder using', 'Error rates and harm']
    ],
    {
      heading: 'Proposed order     /     Reassess with owners',
      light: true,
      times: [0.04, 0.33, 0.63],
      foot: 'Keyboard access is a prerequisite'
    }
  )
}
function decision(v) {
  const { c, low } = page(v, 'Owner decision    /    Two separate scores')
  const k = pop(v.t, 0.05, 0.72)
  text('285 s', 123, 458, 195, paper, 740)
  tag('Blocked', 133, 559, 34, muted)
  text('120 s', 756, 458, 195, paper, 740)
  tag('In queue', 768, 559, 34, muted)
  fade(pop(v.p, 0.25, 0.51), () => {
    nextTo(1349, 397, red, 0.93)
    text('?', 1545, 481, 252, gold, 740)
    tag('More slots', 1503, 559, 34, gold)
  })
  line(127, 683, 127 + 1640 * k, 683, alpha(c, 0.25), 3)
  fade(pop(v.p, 0.45, 0.68), () => {
    text('Timing', 125, 846, 97, c, 710)
    text('Reason for delay', 1758, 846, 97, c, 710, 'right')
    tag('Measured', 130, 950, 33, green)
    tag('Unknown', 1758, 950, 33, gold, 'right')
  })
}
export const owner = { phone, height, navigate, symbols, owners, choice, variant, balance, priority, decision }
