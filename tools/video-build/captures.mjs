// The camera starts on the capture and travels to the relevant region in the original.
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
  outline,
  pointer,
  ink,
  red,
  paper,
  muted,
  black,
  green,
  gold,
  base,
  glow,
  dot,
  clip,
  pop,
  ease,
  pivot,
  mix,
  swipe,
  ramp,
  clamp
} from './paint.mjs'
import { below } from './priorities.mjs'
import { pictures } from './edit.mjs'

// Detail centers and magnifications are in the source image's coordinate space.
const focus = {
  'counts-all': [0.22, 0.21, 2.16, 'Two active    /    Zero waiting'],
  'counts-first': [0.2, 0.2, 2.13, 'Stale    /    6 min'],
  'counts-second': [0.2, 0.2, 2.15, 'Current    /    15 s'],
  review: [0.245, 0.198, 2.28, 'Jump to fault'],
  live: [0.72, 0.8, 1.92, 'Job events'],
  'grafana-samples': [0.68, 0.43, 1.49, 'One cell per sample'],
  'grafana-timeline': [0.5, 0.46, 1.2, 'Width encodes elapsed time'],
  'yamcs-archive': [0.29, 0.44, 1.32, 'One playhead'],
  'fprime-events': [0.35, 0.67, 1.46, 'Events with equal timestamps'],
  'open-mct-plot': [0.5, 0.86, 1.7, 'Fixed time range'],
  'open-mct-table': [0.43, 0.9, 1.68, 'Same time range'],
  'open-mct-rover': [0.51, 0.66, 1.5, 'Telemetry and log'],
  'openc3-playback': [0.52, 0.205, 1.84, 'Playback mode'],
  'aws-events': [0.57, 0.265, 1.27, 'Attempt 2    /    Events 95 and 96'],
  'github-status': [0.48, 0.21, 1.47, 'Component history'],
  'buildkite-waterfall': [0.475, 0.54, 1.52, 'Parallel steps'],
  'buildkite-detail': [0.58, 0.31, 1.22, '10 s dispatch    /    10 s run'],
  'argo-workflows': [0.545, 0.535, 1.36, 'Four branches'],
  'github-actions': [0.5, 0.73, 1.56, '3 of 3 complete'],
  'airflow-grid': [0.58, 0.721, 1.6, 'Repeated failures'],
  'airflow-graph': [0.535, 0.425, 1.44, 'Dependencies and outcomes'],
  'ray-progress': [0.88, 0.54, 1.66, 'Counts by task'],
  factory: [0.75, 0.78, 1.96, '124 finished'],
  'factory-mock': [0.35, 0.545, 1.92, 'Focus and selected job'],
  'source-selected': [0.27, 0.74, 1.76, '20 jobs    /    1 failed review'],
  'source-expired': [0.285, 0.723, 1.84, '8 jobs    /    0 matches'],
  'dsn-now': [0.73, 0.29, 1.5, 'Madrid 63    /    Voyager 1'],
  'argo-cd': [0.368, 0.35, 1.9, 'Degraded and synced'],
  'estrack-network': [0.49, 0.86, 1.96, '99.64%    /    Network'],
  'estrack-station': [0.49, 0.86, 1.96, '99.10%    /    New Norcia'],
  'datadog-map': [0.29, 0.49, 1.45, 'CPU by host'],
  'openc3-limits': [0.49, 0.785, 1.6, 'Limit history'],
  'honeycomb-histogram': [0.59, 0.46, 1.23, '1,280 ms'],
  'honeycomb-investigate': [0.64, 0.75, 1.64, 'Selection to investigation'],
  'perfetto-selection': [0.704, 0.4, 1.62, 'Selected interval'],
  'chrome-range': [0.4, 0.63, 1.57, '488.53 ms'],
  noaa: [0.51, 0.27, 1.57, 'Maximum    /    Latest    /    Prediction'],
  'dask-busy': [0.48, 0.48, 1.38, 'Busy intervals'],
  'dask-gaps': [0.52, 0.51, 1.39, 'Gaps between tasks']
}
const mobile = {
  'factory-phone': ['13.61 px', '20 columns', '76 px high', 'Measured minimum'],
  'factory-reflow': ['29.2 px', '10 columns', '310 px high', 'Measured minimum'],
  'dsn-phone': ['Details', 'Separate control', 'Three station rows', 'DSN Now'],
  'estrack-phone': ['5 px', 'Station label height', '22 px wide', 'ESTRACKnow'],
  'argo-phone': ['Filters', 'Crowded work area', 'Narrow first view', 'Argo CD'],
  'open-mct-phone': ['Plot', 'Outside first view', 'Tree and inspector', 'Open MCT'],
  'status-phone': ['30 days', 'Labeled period', '90 days on desktop', 'GitHub Status']
}

function credit(id, w = 1430) {
  const source = pictures[id]
  rect(101, 76, 12, 36, red)
  text(source.title, 137, 110, 44, paper, 640, 'left', w, -0.03)
  tag(source.kind, 1815, 106, 25, muted, 'right', 320)
}
function phone(id, img, u) {
  const [value, a, b, what] = mobile[id]
  const k = pop(u, 0, 0.26)
  glow(1420, 565, 800, red, 0.23)
  tag(what, 125, 348, 32, muted)
  lift(value, u / 0.26, 111, 584, 203, paper, 790, 'left', 988)
  rect(123, 660, k * 161, 9, red)
  fade(k, () => {
    text(a, 122, 774, 59, paper, 670, 'left', 970)
    text(b, 122, 852, 48, muted, 510, 'left', 970)
    tag('360 × 800   /   CSS pixels', 123, 983, 28, muted)
  })
  const h = 800 * (0.94 + 0.045 * u + 0.04 * k),
    w = (h * img.width) / img.height
  pivot(1430 + 95 * (1 - k), 549, 1, () => {
    rect(-w / 2 - 15, -h / 2 - 15, w + 30, h + 30, black, 28)
    outline(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32, alpha(paper, 0.42), 2.5, 28)
    g.drawImage(img, -w / 2, -h / 2, w, h)
    if (id.startsWith('factory-')) {
      fade(pop(u, 0.25, 0.56), () => {
        const h1 = id === 'factory-phone' ? 86 : 319
        outline(-w * 0.485, h * 0.063, w * 0.97, (h1 * h) / 800, gold, 4, 4)
      })
    }
  })
}
function still(v, id, u) {
  const img = v.images[id]
  const p = clamp(u),
    k = pop(p, 0, 0.193)
  base(ink, p)
  glow(1280, 630, 1060, red, 0.18)
  credit(id)
  if (mobile[id]) {
    phone(id, img, p)
    return
  }
  const [cx, cy, z, label] = focus[id]
  const f = ease(p, 0.29, 0.72),
    hero = v.number === '01'
  const clipW = hero ? 1735 : 1696,
    clipH = 750
  const scale = Math.min(clipW / img.width, clipH / img.height)
  const liftIn = (1 - k) * 49
  const maxW = img.width * scale,
    maxH = img.height * scale
  const s = scale * ((0.957 + 0.043 * k) * (1 + 0.023 * p) + (z - 1) * f)
  const w = img.width * s,
    h = img.height * s
  const bw = Math.min(clipW, w),
    bh = Math.min(clipH, h)
  const bx = (W - bw) / 2,
    by = (H - bh) / 2 + 3 + liftIn
  const left = bx - Math.max(0, Math.min(w - bw, w * mix(0.5, cx, f) - bw / 2))
  const top = by - Math.max(0, Math.min(h - bh, h * mix(0.5, cy, f) - bh / 2))
  rect(bx - 9, by - 9, bw + 18, bh + 18, alpha(black, 0.79), 10)
  outline(bx - 9, by - 9, bw + 18, bh + 18, alpha(paper, 0.23), 2, 10)
  clip(bx, by, bw, bh, () => {
    g.drawImage(img, left, top, w, h)
    if (id === 'review') {
      const x = left + 0.248 * w,
        y = top + 0.25 * h
      fade(pop(p, 0.35, 0.72), () => {
        outline(x - 0.046 * w, y - 0.024 * h, 0.092 * w, 0.048 * h, red, 5, 8)
        pointer(x + 0.018 * w + 120 * (1 - f), y + 0.009 * h + 70 * (1 - f), 0.85)
      })
    } else if (id.startsWith('counts-')) {
      fade(pop(p, 0.23, 0.59), () => {
        outline(left + 0.011 * w, top + 0.159 * h, 0.335 * w, 0.143 * h, red, 4, 9)
      })
    } else if (id === 'aws-events') {
      fade(pop(p, 0.42, 0.68), () => {
        outline(
          left + Math.max(0.006 * w, bx - left + 5),
          top + 0.203 * h,
          Math.min(bw - 10, w * 0.98),
          0.115 * h,
          red,
          5,
          3
        )
      })
    }
  })
  if (maxW < 800 && maxH > 500) {
    fade(0.8 * k, () => {
      ticks(112, 541, 217, 16, -24, muted, 4)
      ticks(1590, 541, 217, 16, -24, muted, 4)
    })
  }
  tag(label || v.name, 102, 998, 30, paper, 'left', 1350)
  tag('Study  /  ' + v.number, 1813, 998, 25, muted, 'right')
  rect(102, 942, 1712, 3, alpha(paper, 0.16))
  rect(102, 942, p * 1712, 4, red)
}
export function photo(v) {
  if (v.number === '03' && v.pictures[0] === 'review') {
    const q = ramp(v.p, 0.56, 0.62)
    const view = () => below({ ...v, t: Math.max(0, (v.p - 0.6) * v.span), offsetOnly: true })
    if (q < 1) still(v, 'review', Math.min(1, v.p / 0.6))
    if (q > 0) swipe(q, 1, view, 100)
    return
  }
  if (v.number === '09' && v.pictures[0] === 'factory-mock') {
    const q = ramp(v.p, 0.415, 0.451)
    if (q < 1) {
      base(ink, v.p)
      credit('factory')
      lift('24 / 24', v.t / 0.59, 107, 542, 264, paper, 745, 'left', 896)
      tag('Factory scan cases', 133, 661, 36, muted)
      text('Grid label', 1089, 413, 98, paper, 690)
      tag('aria-prohibited-attr', 1092, 516, 37, gold)
      fade(pop(v.p, 0.18, 0.27), () => {
        line(1094, 587, 1750, 587, alpha(paper, 0.33), 2)
        tag('Tab    /    Grid skipped', 1092, 694, 36, paper)
      })
      tag('Controlled study   /   2 themes', 130, 941, 30, muted)
    }
    if (q > 0) swipe(q, 1, () => still(v, 'factory-mock', ramp(v.p, 0.44, 1)), 97)
    return
  }
  const ids = v.pictures,
    at = v.p * ids.length
  const i = Math.min(ids.length - 1, Math.floor(at))
  const u = at - i
  still(v, ids[i], u)
  const length = (0.39 * ids.length) / v.span
  if (i + 1 < ids.length && u > 1 - length) {
    swipe(ramp(u, 1 - length, 1), i % 2 ? -1 : 1, () => still(v, ids[i + 1], 0), 87)
  }
}
export function inspection(v) {
  const img = v.images[v.p < 0.57 ? 'inspection-before' : 'inspection-after']
  const after = v.p >= 0.57
  base(ink, v.p)
  credit(v.p < 0.57 ? 'inspection-before' : 'inspection-after')
  const w = 1651,
    s = w / 796,
    x = (W - w) / 2,
    y = 310
  g.drawImage(img, x, y, w, 216 * s)
  const px = x + 416 * s,
    py = y + 151 * s
  pointer(px, py + 3, 1.28)
  const k = pop(v.t, 0.02, 0.62)
  line(px, py - 33, px, py - 33 - (py - 248) * k, gold, 4)
  fade(k, () => {
    dot(px, 215, 15, gold)
    tag('91', px + 40, 229, 38, gold)
  })
  const q = after ? pop(v.p, 0.57, 0.69) : 1
  if (after) {
    const cx = x + 378 * s
    outline(cx - 46, py - 25, 92, 50, red, 5, 6)
    line(cx, py + 30, cx, 821, red, 3)
    line(cx, 821, 141, 821, red, 3)
  }
  lift(after ? 'Test' : 'Review', q, 130, 941, 117, paper, 730)
  tag(after ? '07:42 UTC   /   30 s' : '07:40 UTC   /   45 s', 1788, 935, 37, muted, 'right')
  text(after ? 'Succeeded' : 'Failed', 642, 941, 82, after ? green : gold, 640)
}
export function mosaic(v) {
  base(ink, v.p)
  const k = pop(v.t, 0, 1.82)
  const z = mix(1.87, 1.03, k) + 0.045 * v.p
  pivot(
    W / 2,
    H / 2,
    z,
    () => {
      for (let i = 0; i < 48; i++) {
        const img = v.images[v.pictures[i]]
        const a = i % 8,
          b = Math.floor(i / 8),
          w = 247,
          h = 186
        const x = (a - 4) * w + (b % 2 ? -1 : 1) * 97 * (1 - k)
        const y = (b - 3) * h + 62 * (1 - pop(v.t, 0.032 * (a + b), 0.48 + 0.032 * (a + b)))
        const scale = Math.max((w - 8) / img.width, (h - 8) / img.height)
        clip(x, y, w - 8, h - 8, () => {
          g.drawImage(
            img,
            x + (w - 8 - img.width * scale) / 2,
            y + (h - 8 - img.height * scale) / 2,
            img.width * scale,
            img.height * scale
          )
        })
      }
    },
    mix(-0.125, -0.035, k) + 0.015 * v.p
  )
  rect(0, 0, W, H, alpha(ink, 0.42 + 0.32 * k))
  glow(W / 2, 530, 910, ink, 0.96)
  const detail = v.number === '08'
  const q = detail ? ease(v.p, 0.31, 0.43) : 0
  pivot(W / 2 - 415 * q, 530, 1 - 0.27 * q, () => {
    lift('48', (v.t - 0.15) / 0.7, -18, 127, 430, paper, 820, 'center')
    tag('Captures', 0, 269, 45, paper, 'center')
  })
  fade(q, () => {
    rect(886, 282, 7, 510, red)
    text('13', 987, 460, 149, paper, 740)
    tag('Tutti', 1268, 456, 43, paper)
    text('35', 987, 740, 149, paper, 740)
    tag('References', 1268, 732, 43, paper)
  })
}
export const captures = { photo, mosaic, inspection, fixture: photo }
