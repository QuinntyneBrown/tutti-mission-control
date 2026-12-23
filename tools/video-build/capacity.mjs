import {
  rect,
  tag,
  text,
  alpha,
  fade,
  line,
  lift,
  arc,
  ink,
  red,
  paper,
  muted,
  coal,
  green,
  gold,
  dot,
  pop,
  ease,
  brick
} from './paint.mjs'
import { page, key, event, halo } from './instruments.mjs'

function idle(v) {
  const { c, low } = page(v, 'Machine C     /     Example')
  const q = pop(v.t, 0.16, 0.81)
  const x = 512,
    y = 542
  halo(x, y, 337, 0, c, red)
  tag('CPU', x, y - 89, 39, low, 'center')
  lift('0%', v.t / 0.6, x - 9, y + 97, 198, paper, 740, 'center', 446)
  fade(q, () => {
    dot(1042, 401, 25, green)
    text('Online', 1117, 432, 98, paper, 640)
    line(1007, 521, 1745, 521, alpha(paper, 0.25), 3)
  })
  fade(pop(v.p, 0.36, 0.67), () => {
    tag('Accepting work?', 1011, 658, 44, gold)
  })
}
function capacity(v) {
  const { c, low } = page(v, 'Configured capacity   /   Five slots', true)
  const q = pop(v.p, 0, 0.25),
    a = pop(v.p, 0.18, 0.4),
    b = pop(v.p, 0.42, 0.64)
  const groups = [0, 0, 1, 2, 2]
  const dx = 315
  for (let i = 0; i < 5; i++) {
    const group = groups[i],
      x = 279 + i * dx + group * 51
    const y = 497
    const k = pop(v.p, i * 0.023, 0.16 + i * 0.023)
    fade(k, () => {
      rect(x - 133, y - 134, 266, 268, ink, 27)
      rect(x - 114, y - 115, 228, 230, coal, 18)
      text('ABC'[group], x, y + 34, 100, paper, 690, 'center')
    })
    fade(a, () => {
      if (group === 2) {
        rect(x - 135, y - 137, 270, 273, alpha(paper, 0.72), 24)
        line(x - 109, y - 112, x + 109, y + 112, ink, 7)
      } else {
        arc(x, y, 91, i === 2 ? green : gold, 10)
      }
    })
    fade(b, () => tag(['? free', '? free', '1 free', 'Paused', 'Paused'][i], x, 714, 33, ink, 'center'))
  }
  fade(q, () => tag('2  /  Reporting source', 197, 271, 29, low))
  tag('1  /  Peer', 961, 271, 29, low, 'center')
  tag('2  /  Peer', 1734, 271, 29, low, 'right')
  fade(a, () => text('3 accepting', 137, 914, 85, c, 690))
  fade(b, () => text('1 reported free', 1782, 914, 85, brick, 690, 'right'))
}
function match(v) {
  event(
    v,
    [
      ['Reported opening', '1 slot'],
      ['Job constraints', 'Check match'],
      ['Execution target', 'Confirm machine']
    ],
    {
      heading: 'Before dispatch    /    Proposed',
      question: 'Can this job start?',
      times: [0.07, 0.29, 0.53],
      foot: 'CPU load    /    Separate measure'
    }
  )
}
function restore(v) {
  const { c, low } = page(v, 'Report expiry    /    Test fixture')
  const p = v.p
  const missing = p < 0.48
  const pts = [-0.07, -0.05, -0.02, 0.48]
  const x = 172,
    w = 1579
  for (const [i, j] of ['59 s', '60 s', '61 s', 'Return'].entries()) {
    const xx = x + (w * i) / 3,
      k = pop(p, pts[i] - 0.07, pts[i] + 0.05)
    if (i) line(xx - w / 3, 699, xx, 699, alpha(paper, 0.24), 4)
    dot(xx, 699, 20 * k, i === 2 ? red : paper)
    tag(j, xx, 787, 33, low, 'center')
  }
  const phase = 2 + ease(p, 0.39, 0.52)
  arc(x + (w * phase) / 3, 699, 39, red, 6)
  text(missing ? '0 matches' : '1 failure', 117, 441, 191, paper, 760, 'left', 1131)
  tag(
    missing ? 'Second source    /    8 jobs' : 'First source    /    20 jobs',
    130,
    536,
    37,
    missing ? gold : muted
  )
  text('Failed', 1790, 427, 95, missing ? gold : paper, 680, 'right')
  tag('Filter', 1784, 522, 31, muted, 'right')
  key(v, '2 trials    /    Same result', c, low, 0.69)
}
function reset(v) {
  event(
    v,
    [
      ['Report expired', 'Clear old values'],
      ['Change source', 'Choose explicitly'],
      ['Filter', 'Reset scope']
    ],
    {
      heading: 'Proposed     /    Report handoff',
      question: 'Source unavailable',
      times: [0.02, 0.22, 0.42],
      light: true,
      foot: 'Overlapping reports    /    No combined total'
    }
  )
}
export const capacityScenes = { idle, capacity, match, restore, reset }
