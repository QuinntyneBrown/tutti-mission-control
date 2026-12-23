import {
  ink,
  red,
  paper,
  gold,
  muted,
  brick,
  fog,
  base,
  glow,
  rect,
  dot,
  arc,
  alpha,
  tau,
  line,
  tag,
  text,
  lift,
  fade,
  corner,
  pop,
  clamp,
  ticks,
  pivot,
  poly
} from './paint.mjs'

export function page(v, heading, light = false) {
  const c = light ? ink : paper,
    low = light ? fog : muted,
    bg = light ? paper : ink,
    accent = light ? brick : gold
  base(bg, v.p)
  corner(v, { light, title: heading ?? v.name })
  return { c, low, bg, accent }
}
export function rule(x, y, w, c, p = 1) {
  line(x, y, x + w * clamp(p), y, alpha(c, 0.24), 2)
}
export function key(v, words, color = paper, low = muted, start = 0.52) {
  const k = pop(v.p, start, start + 0.175)
  fade(k, () => {
    rect(110, 912, 9, 65, red)
    text(words, 151, 965, 52, color, 650, 'left', 1620, -0.038)
  })
}
export function label(v, words, c = paper) {
  lift(words, v.t / 0.83, 103, 326, 137, c, 720, 'left', 1710)
}
export function nextTo(x, y, c, s = 1) {
  pivot(x, y, s, () => {
    line(-65, 0, 62, 0, c, 7)
    line(25, -36, 63, 2, c, 7)
    line(25, 36, 63, -2, c, 7)
  })
}
export function event(v, list, { heading, light = false, question, foot, times, columns } = {}) {
  const { c, low, bg, accent } = page(v, heading, light)
  const pts = times || list.map((_, i) => (i * 0.75) / list.length + 0.05)
  const n = list.length
  const x0 = 126,
    w = 1664
  const gap = Math.min(190, (question ? 532 : 680) / n)
  const top = question ? 447 : n <= 2 ? 367 : 255
  if (question) label(v, question, c)
  const pos = pts.findLastIndex((k) => v.p >= k)
  const xy = columns || [x0 + 42, 812, 1756]
  for (const [i, row] of list.entries()) {
    const y = top + i * gap,
      k = pop(v.p, Math.max(0, pts[i] - 0.071), pts[i] + 0.092)
    const selected = pos === i,
      size = n > 3 ? 51 : 60
    if (selected) {
      rect(x0, y - 71, w, gap - 8, alpha(c, 0.07))
      rect(x0, y - 71, 9, gap - 8, red)
    }
    rule(x0, y - 72, w, c, pop(v.t, 0, 0.95))
    const baseline = y + (gap - 110) / 2
    fade(0.48 + 0.52 * k, () => text(row[0], xy[0], baseline, size, c, 610, 'left', xy[1] - xy[0] - 45, -0.04))
    fade(k, () => {
      text(
        row[1],
        xy[1] + 33 * (1 - k),
        baseline,
        size + 4,
        selected ? accent : c,
        710,
        'left',
        xy[2] - xy[1] - (row.length > 2 ? 318 : 29),
        -0.047
      )
      if (row.length > 2) tag(row[2], xy[2], baseline - 4, 30, low, 'right', 309)
    })
  }
  if (foot) key(v, foot, c, low, 0.71)
}

export function half(
  v,
  heading,
  big,
  measure,
  entries,
  { light = false, emphasis, footer, titleSize = 246 } = {}
) {
  const { c, low, accent } = page(v, heading, light)
  const x = 898,
    y0 = entries.length === 3 ? 275 : 352
  const step = entries.length === 3 ? 209 : 256
  const k = pop(v.t, 0.05, 0.76)
  lift(big, v.t / 0.76, 93, 588, titleSize, c, 760, 'left', 734)
  tag(measure, 111, 701, 40, low, 'left', 739)
  rect(110, 769, 193 * k, 10, red)
  for (const [i, [name, value]] of entries.entries()) {
    const y = y0 + i * step,
      q = pop(v.p, 0.085 + 0.188 * i, 0.257 + 0.188 * i)
    rule(x, y, 905, c, k)
    tag(name, x, y + 68, 29, low, 'left', 902)
    fade(q, () =>
      text(value, x + 48 * (1 - q), y + 161, 83, emphasis === i ? accent : c, 690, 'left', 890, -0.048)
    )
  }
  if (footer) key(v, footer, c, low, 0.69)
}
export function rail({ x = 120, y = 546, w = 1680, from, to, t, marks = 60, c = ink }) {
  line(x, y, x + w, y, alpha(c, 0.23), 4)
  const l = w * clamp(t)
  line(x, y, x + l, y, red, 8)
  ticks(x, y + 21, w, marks, 31, alpha(c, 0.57), 5)
  dot(x + l, y, 17, red)
  tag(from, x, y + 123, 34, c)
  tag(to, x + w, y + 123, 34, c, 'right')
}
export function locator(x, y, w, p, c = red) {
  const xx = x + p * w
  line(xx, y - 20, xx, y + 89, c, 4)
  poly(
    [
      [xx, y - 18],
      [xx - 15, y - 43],
      [xx + 15, y - 43]
    ],
    c
  )
}
export function halo(x, y, r, p, c, edge = red) {
  glow(x, y, r * 1.72, edge, 0.11)
  for (let i = 0; i < 80; i++) {
    const a = tau * (i / 80 - 0.25)
    const b = (i % 5 ? 0.94 : 0.89) * r
    line(
      x + Math.cos(a) * b,
      y + Math.sin(a) * b,
      x + Math.cos(a) * r,
      y + Math.sin(a) * r,
      i <= p * 80 ? edge : alpha(c, 0.37),
      i % 5 ? 2 : 5
    )
  }
  arc(x, y, r * 0.81, alpha(c, 0.13), 4)
}
export function repeatGrid(n, startX, startY, cols, gap, fn) {
  for (let i = 0; i < n; i++) fn(i, startX + (i % cols) * gap, startY + Math.floor(i / cols) * gap)
}
