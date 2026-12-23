// Draw at delivery resolution. All positions are pixels, all text uses a baseline.
import { createCanvas, GlobalFonts, Path2D } from '@napi-rs/canvas'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const system = (what) => fileURLToPath(new URL('../../docs/design-system/' + what, import.meta.url))
const tokens = readFileSync(system('tokens/tokens.css'), 'utf8')
function color(key) {
  const value = tokens.match(new RegExp('--' + key + ':\\s*([^;]+);'))?.[1]
  if (value?.startsWith('var(')) return color(value.slice(6, -1))
  if (!/^#[a-f0-9]{6}$/i.test(value)) throw Error('Missing design token ' + key)
  return value
}
for (const [file, name] of [
  ['inter-latin-wght-normal', 'Tutti Inter'],
  ['jetbrains-mono-latin-500-normal', 'Tutti Mono']
]) {
  if (!GlobalFonts.registerFromPath(system('assets/fonts/' + file + '.woff2'), name)) throw Error(file)
}
export const W = 1920,
  H = 1080
export const ink = color('color-bg-canvas'),
  paper = color('color-fg-default'),
  red = color('color-brand')
export const muted = color('palette-gray-300'),
  silver = color('palette-gray-200'),
  coal = color('palette-gray-900')
export const neutral = color('color-info-solid'),
  warning = color('color-warning-fg')
export const green = color('color-success-fg'),
  gold = color('palette-amber-300'),
  coral = color('palette-signal-300')
export const black = color('palette-black'),
  fog = color('palette-gray-600'),
  brick = color('palette-signal-700')
export const canvas = createCanvas(W, H),
  g = canvas.getContext('2d')
export const tau = 2 * Math.PI,
  clamp = (x) => Math.max(0, Math.min(1, x))
export const ramp = (x, a = 0, b = 1) => clamp((x - a) / (b - a))
export const out = (x) => 1 - (1 - clamp(x)) ** 4
export const smooth = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v))
export const ease = (x, a = 0, b = 1) => smooth(ramp(x, a, b))
export const pop = (x, a = 0, b = 1) => out(ramp(x, a, b))
export const mix = (a, b, t) => a + (b - a) * t
export const pad = (n) => String(n).padStart(2, '0')
export const alpha = (color, value) =>
  color +
  Math.round(clamp(value) * 255)
    .toString(16)
    .padStart(2, '0')
export function local(fn) {
  g.save()
  try {
    fn()
  } finally {
    g.restore()
  }
}
export function fade(amount, fn) {
  if (amount <= 0) return
  local(() => {
    g.globalAlpha *= clamp(amount)
    fn()
  })
}
export function pivot(x, y, s, fn, angle = 0) {
  if (s <= 0) return
  local(() => {
    g.translate(x, y)
    g.rotate(angle)
    g.scale(s, s)
    fn()
  })
}
export function clip(x, y, w, h, fn) {
  if (w <= 0 || h <= 0) return
  local(() => {
    g.beginPath()
    g.rect(x, y, w, h)
    g.clip()
    fn()
  })
}
export function rect(x, y, w, h, c, r = 0) {
  if (!w || !h) return
  g.fillStyle = c
  if (!r) {
    g.fillRect(x, y, w, h)
    return
  }
  g.beginPath()
  g.roundRect(x, y, w, h, Math.min(r, Math.abs(w / 2), Math.abs(h / 2)))
  g.fill()
}
export function outline(x, y, w, h, c, width = 2, r = 0) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.strokeStyle = c
  g.lineWidth = width
  g.stroke()
}
export function path(coords) {
  g.beginPath()
  g.moveTo(...coords[0])
  for (const xy of coords.slice(1)) g.lineTo(...xy)
}
export function poly(coords, c) {
  path(coords)
  g.closePath()
  g.fillStyle = c
  g.fill()
}
export function line(x, y, x2, y2, c, width = 2, dash = []) {
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(x2, y2)
  g.lineWidth = width
  g.strokeStyle = c
  if (dash.length) g.setLineDash(dash)
  g.stroke()
  if (dash.length) g.setLineDash([])
}
export function dot(x, y, r, c) {
  if (r <= 0) return
  g.beginPath()
  g.arc(x, y, r, 0, tau)
  g.fillStyle = c
  g.fill()
}
export function arc(x, y, r, c, width = 2, length = 1, from = -0.25) {
  if (r <= 0 || length === 0) return
  g.beginPath()
  g.arc(x, y, r, tau * from, tau * (from + length), length < 0)
  g.strokeStyle = c
  g.lineWidth = width
  g.stroke()
}
export function gradient(x1, y1, x2, y2, ...colors) {
  const gr = g.createLinearGradient(x1, y1, x2, y2)
  colors.forEach((c, i) => gr.addColorStop(i / (colors.length - 1), c))
  return gr
}
export function glow(x, y, r, c, a = 0.2) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r)
  gr.addColorStop(0, alpha(c, a))
  gr.addColorStop(0.44, alpha(c, a * 0.34))
  gr.addColorStop(1, alpha(c, 0))
  rect(x - r, y - r, 2 * r, 2 * r, gr)
}
export function base(bg = ink, t = 0) {
  rect(0, 0, W, H, bg)
  if (bg === ink) {
    glow(1500 + 155 * t, 140, 1060, fog, 0.24)
    glow(40 - 100 * t, 1160, 1010, red, 0.105)
  } else if (bg === paper) {
    glow(20, 0, 1340, black, 0.075)
    glow(1800, 1300, 1120, red, 0.065)
  } else if (bg === red) {
    glow(1800, 1100, 1270, brick, 0.82)
  }
}
export function font(size, weight = 700, mono = false, spacing = mono ? 0.065 : -0.055) {
  g.font = weight + ' ' + size + 'px "' + (mono ? 'Tutti Mono' : 'Tutti Inter') + '"'
  g.letterSpacing = spacing * size + 'px'
}
export function text(
  label,
  x,
  y,
  size,
  col = paper,
  weight = 720,
  align = 'left',
  max = 0,
  spacing = -0.055,
  mono = false
) {
  label = String(label)
  font(size, weight, mono, spacing)
  if (max > 0 && g.measureText(label).width > max) {
    size *= max / g.measureText(label).width
    font(size, weight, mono, spacing)
  }
  g.fillStyle = col
  g.textAlign = align
  g.textBaseline = 'alphabetic'
  g.fillText(label, x, y)
}
export function tag(label, x, y, size = 30, c = muted, align = 'left', max = 0, tracking = 0.055) {
  text(String(label).toUpperCase(), x, y, size, c, 500, align, max, tracking, true)
}
export function lift(label, p, x, y, size, col = paper, weight = 800, align = 'left', max = 0, spacing = -0.066) {
  const k = out(p)
  if (!k) return
  clip(-W * 2, y - size * 1.06, W * 4, size * 1.35, () =>
    text(label, x, y + size * 1.35 * (1 - k), size, col, weight, align, max, spacing)
  )
}
export function ticks(x, y, w, n, height, c, major = 5, progress = 1) {
  for (let i = 0; i <= n * clamp(progress); i++) {
    const xx = x + (i * w) / n
    line(xx, y, xx, y + (i % major === 0 ? height : height * 0.43), c, i % major === 0 ? 3 : 1.7)
  }
}
export function dial(x, y, r, t, c = paper, strong = red, n = 60) {
  for (let i = 0; i < n; i++) {
    const a = tau * (i / n - 0.25),
      v = i % 5 === 0
    const q = r - (v ? 0.093 : 0.041) * r
    line(
      x + Math.cos(a) * q,
      y + Math.sin(a) * q,
      x + Math.cos(a) * r,
      y + Math.sin(a) * r,
      i < n * t ? strong : alpha(c, 0.3),
      v ? 5 : 2.5
    )
  }
}
export function cross(x, y, r, c, width = 6) {
  line(x - r, y - r, x + r, y + r, c, width)
  line(x - r, y + r, x + r, y - r, c, width)
}
export function pointer(x, y, s = 1) {
  pivot(x, y, s, () => {
    const shape = [
      [0, 0],
      [7, 62],
      [24, 47],
      [37, 74],
      [50, 67],
      [36, 40],
      [58, 38],
      [0, 0]
    ]
    poly(shape, paper)
    g.lineJoin = 'round'
    g.strokeStyle = ink
    g.lineWidth = 4
    g.stroke()
  })
}
// The wordmark paths and mark coordinates match the shared brand-lockup reference.
const letters = new Path2D(
  'M10 22 V64 A16 16 0 0 0 26 80 M2 40 H26 M44 40 V60 A18 18 0 0 0 80 60 M80 40 V80 M102 22 V64 A16 16 0 0 0 118 80 M136 22 V64 A16 16 0 0 0 152 80 M94 40 H152 M172 40 V80'
)
export function mark(x, y, r, fg = paper, bg = ink, p = 1) {
  const k = out(p)
  if (!k) return
  arc(x, y, r, fg, r * 0.25, k)
  for (let i = 0; i < 5; i++) {
    const angle = (i * 0.2 - 0.25 + 0.25 * (1 - k)) * tau
    const size = r * pop(p, i * 0.09, i * 0.09 + 0.42)
    dot(x + Math.cos(angle) * r, y + Math.sin(angle) * r, 0.45 * size, bg)
    dot(x + Math.cos(angle) * r, y + Math.sin(angle) * r, 0.3 * size, red)
  }
}
export function lockup(x, y, w, p = 1, fg = paper, bg = ink) {
  pivot(x, y, w / 290, () => {
    mark(36, 38, 22.5, fg, bg, p)
    clip(84, -6, 210 * pop(p, 0.15, 0.9), 90, () => {
      g.translate(100, -12)
      g.strokeStyle = fg
      g.lineCap = 'round'
      g.lineWidth = 10
      g.stroke(letters)
      dot(172, 23, 7 * pop(p, 0.5, 1), red)
    })
  })
}
export function corner(v, { light = false, id = v.number, title = v.section } = {}) {
  const c = light ? coal : paper,
    low = light ? fog : muted
  const bg = light ? paper : ink
  rect(102, 81, 13, 35, red)
  tag(id, 140, 111, 32, c, 'left', 150)
  line(211, 82, 211, 114, alpha(c, 0.4), 2)
  tag(title, 243, 110, 29, low, 'left', 1081, 0.063)
  if (v.number !== '01') {
    ticks(1376, 110, 294, 30, -21, alpha(c, 0.33), 5)
    const x = 1376 + 294 * v.p
    line(x, 80, x, 116, red, 5)
  }
  mark(1775, 99, 24, c, bg)
}
export function hatch(x, y, w, h, c, space = 19) {
  clip(x, y, w, h, () => {
    for (let i = x - h; i < x + w; i += space) line(i, y + h, i + h, y, c, 2)
  })
}
export function tickBar(x, y, w, value, total, color, height = 16, bg = alpha(paper, 0.15)) {
  rect(x, y, w, height, bg)
  rect(x, y, w * clamp(value / total), height, color)
}
export function swipe(q, dir, next, width = 136) {
  const k = smooth(q)
  if (!k) return
  if (k === 1) {
    next()
    return
  }
  const a = mix(-440, W + 475, k),
    b = a - 242,
    edge = dir > 0 ? (x) => x : (x) => W - x
  local(() => {
    path([
      [edge(-5), -4],
      [edge(a), -4],
      [edge(b), H + 4],
      [edge(-5), H + 4]
    ])
    g.closePath()
    g.clip()
    next()
  })
  const band = (x, w, c) =>
    poly(
      [
        [edge(a + x), -4],
        [edge(a + x + w), -4],
        [edge(b + x + w), H + 4],
        [edge(b + x), H + 4]
      ],
      c
    )
  band(-8, width, red)
  band(width - 8, 17, paper)
  band(width + 24, 6, red)
}
