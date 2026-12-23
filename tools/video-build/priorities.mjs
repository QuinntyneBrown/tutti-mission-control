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
  coal,
  green,
  gold,
  base,
  glow,
  dot,
  clip,
  pop,
  ease,
  tau,
  cross,
  corner,
  dial,
  fog,
  brick,
  pad
} from './paint.mjs'

function topic(v, n, label, light = false) {
  corner(v, { id: v.number === '01' && v.frame >= 900 ? pad(n) : v.number, title: label, light })
}
export function flat(v) {
  const t = v.t,
    x = 222,
    y = 539,
    w = 1512
  base(ink, v.p)
  topic(v, 2, 'Replay     /     Active jobs')
  const k = pop(t, 0, 0.73)
  const a = 55 / 105
  const b = ease(v.p, 0.015, 0.68)
  const play = x + w * Math.min(a, b * 0.745)
  const tied = pop(v.p, 0.45, 0.57)
  fade(k, () => {
    for (let i = 0; i < 3; i++) {
      const yy = y + 159 * (i - 1)
      tag(3 - i, x - 54, yy + 15, 45, i === 1 ? paper : muted, 'right')
      line(x, yy, x + w, yy, alpha(paper, 0.2), 2)
    }
    ticks(x, 769, w, 105, 27, alpha(paper, 0.53), 5, k)
    tag('10:00:00', x, 871, 35, muted)
    tag('10:01:45', x + w, 871, 35, muted, 'right')
    line(x, y, x + w * k, y, red, 11)
    line(play, 345, play, 763, paper, 4)
    dot(play, y, 31, paper)
    dot(play, y, 17, red)
    tag(
      '10:00:' + pad(Math.floor(Math.min(55, (105 * (play - x)) / w + 0.00001))) + ' UTC',
      play,
      296,
      47,
      paper,
      'center'
    )
    fade(tied, () => {
      glow(x + a * w, y, 240, red, 0.32)
      arc(x + a * w, y, 45 + 60 * ease(v.p, 0.45, 0.88), alpha(red, 1 - ease(v.p, 0.55, 0.93)), 5)
      tag('B failed', x + a * w - 59, 878, 40, gold, 'right')
      tag('C started', x + a * w + 59, 878, 40, green)
      line(x + a * w, 828, x + a * w, 897, alpha(paper, 0.4), 3)
    })
  })
}
export function below(v) {
  const spot = v.number === '01' || v.offsetOnly
  const p = spot ? 0 : ease(v.p, 0.2, 0.41)
  base(paper, v.p)
  topic(v, 2, spot ? 'Jump to fault     /     Desktop' : 'First view     /     Measured offsets', true)
  const k = pop(v.t, 0, 0.68)
  const value = spot ? '220' : '28'
  const n = spot ? 'Failure row' : 'Time axis'
  lift(value + ' px', v.t / 0.55, 87, 525, 278, ink, 800, 'left', 953, -0.077)
  fade(k, () => {
    tag(n, 108, 636, 47, ink)
    tag('Below the panel', 108, 711, 37, brick)
  })
  const x = 1202,
    y = 252,
    w = 570
  rect(x, y, w, 424, coal, 25)
  for (let i = 0; i < 5; i++) {
    const yy = y + 45 + i * 80
    dot(x + 55, yy, 10, muted)
    rect(x + 96, yy - 6, [363, 247, 315, 276, 356][i], 13, alpha(paper, 0.34), 6)
  }
  const yy = 676 + (spot ? 218 : 48 + 170 * p) * k
  line(1066, 676, 1833, 676, ink, 3, [11, 8])
  line(1144, 676, 1144, yy, red, 4)
  line(1128, yy, 1163, yy, red, 4)
  if (!spot) {
    fade(1 - p, () => ticks(1203, yy - 20, 557, 29, 24, ink, 4))
    fade(p, () => {
      tag('Job B     /     Failed', x + 16, yy - 18, 40, brick)
      tag('220 px', 1103, 843, 32, brick, 'right')
      line(x, yy, x + w, yy, red, 5)
      tag('Command    /    Claimed', 108, 926, 33, ink)
      tag('Run    /    Running', 108, 861, 33, ink)
    })
  } else {
    tag('Job B    /    Failed', x + 16, yy - 20, 41, brick)
    line(x, yy, x + w, yy, red, 6)
  }
}
export function machines(v) {
  base(ink, v.p)
  topic(v, 1, 'Study      /      Three machines')
  for (let i = 0; i < 3; i++) {
    const k = pop(v.t, 0.12 * i, 0.12 * i + 0.75)
    const x = 418 + 542 * i
    glow(x, 557, 405, red, 0.136 * k)
    arc(x, 557, 204, alpha(paper, 0.153), 3)
    arc(x, 557, 204, paper, 6, k, 0.25 * i - 0.25)
    const a = (0.18 + i * 0.343 + v.p * 0.46) * tau
    fade(k, () => {
      text('ABC'[i], x - 3, 634, 218, paper, 750, 'center')
      const u = x + 204 * Math.cos(a),
        y = 557 + 204 * Math.sin(a)
      dot(u, y, 33, ink)
      dot(u, y, 24, red)
      tag(['2 slots', '1 slot', '2 slots'][i], x, 893, 31, muted, 'center')
    })
    if (i < 2) line(x + 205, 557, x + 205 + 132 * k, 557, alpha(paper, 0.62), 4)
  }
}
export function research(v) {
  base(paper, v.p)
  topic(v, 1, '4 workflows    /    Research jobs', true)
  const q = pop(v.p, 0.05, 0.62)
  lift('68', v.t / 0.56, 91, 691, 463, ink, 800, 'left', 685)
  fade(q, () => {
    tag('Succeeded', 119, 819, 45, ink)
    tag('0 retries', 120, 907, 35, brick)
  })
  for (let j = 0; j < 68; j++) {
    const x = 940 + (j % 10) * 82,
      y = 282 + Math.floor(j / 10) * 82
    const k = pop(v.p, 0.002 + j * 0.0065, 0.15 + j * 0.0065)
    const color = j < 48 ? ink : j < 64 ? red : fog
    dot(x, y, 24 * k, color)
  }
  fade(q, () => {
    for (const [i, label] of ['48 investigations', '16 cross-checks', '4 reviews'].entries()) {
      const x = [869, 1260, 1610][i]
      dot(x, 913, 12, [ink, red, fog][i])
      text(label, x + 26, 925, 34, ink, 580, 'left', i === 2 ? 192 : 324, -0.026)
    }
  })
}
export function coverage(v) {
  base(ink, v.p)
  topic(v, 1, 'Source coverage    /    Proposed')
  const k = pop(v.t, 0, 0.7)
  const x = 472
  glow(x, 524, 530, red, 0.115)
  arc(x, 537, 284, alpha(paper, 0.18), 23)
  arc(x, 537, 284, red, 23, 0.5 * k)
  lift('0', v.t / 0.56, x - 8, 643, 300, paper, 760, 'center')
  tag('Reported active', x, 925, 32, paper, 'center')
  fade(k, () => {
    text('1 of 2', 903, 416, 177, paper, 750)
    tag('Current sources', 915, 497, 32, muted)
    line(914, 567, 1781, 567, alpha(paper, 0.28), 2)
  })
  const reports = [
    ['First', '2', '6 min', 'Stale'],
    ['Second', '0', '15 s', 'Current']
  ]
  reports.forEach(([name, value, age, state], i) => {
    const y = 663 + i * 109,
      c = i ? green : gold
    fade(pop(v.t, 0.12 + 0.15 * i, 0.7 + 0.15 * i), () => {
      text(name, 918, y, 52, paper, 560)
      text(value, 1192, y, 57, paper, 740)
      tag(age, 1302, y, 34, muted)
      tag(state, 1782, y, 34, c, 'right')
    })
  })
  if (v.number !== '01')
    fade(pop(v.p, 0.48, 0.63), () => {
      rect(917, 854, 6, 73, gold)
      text('Waiting', 956, 908, 47, muted, 520)
      text('No measurement', 1784, 908, 52, paper, 630, 'right')
    })
}
export function events(v) {
  base(ink, v.p)
  const focus = v.scene === 'select',
    fast = v.number === '01',
    shift = focus && !fast ? ease(v.p, 0.19, 0.34) : 0
  topic(v, 2, focus ? 'Jump to fault    /    Proposed' : 'Replay    /    Delivery order')
  const k = pop(v.t, 0, 0.58)
  const x = 514,
    y = 541
  arc(x, y, 287, alpha(paper, 0.19), 3)
  dial(x, y, 315, (55 / 60) * k)
  const a = -tau / 4 + ((tau * 55) / 60) * k
  line(x + 177 * Math.cos(a), y + 177 * Math.sin(a), x + 264 * Math.cos(a), y + 264 * Math.sin(a), red, 8)
  tag('10:00:55', x, y + 34, 87, paper, 'center', 495, -0.06)
  tag('UTC', x, y + 114, 31, muted, 'center')
  tag('2 active', x, 941, 33, paper, 'center')
  fade(k, () => {
    tag('2 events', 978, 303, 38, paper)
    tag('Sequence', 1778, 303, 29, muted, 'right')
    line(979, 349, 1780, 349, alpha(paper, 0.3), 2)
  })
  const at = 437 + 210 * shift
  if (focus) rect(923, at - 54, 887 * k, 170, coal, 12)
  if (focus) rect(919, at - 54, 10, 170, shift > 0.5 ? green : red)
  for (const [i, job] of ['B', 'C'].entries()) {
    const yy = at - 210 * shift + i * 210
    fade(pop(v.t, i * 0.065, 0.41 + i * 0.065), () => {
      text(job, 982, yy + 69, 96, paper, 740)
      text(i ? 'Started' : 'Failed', 1132, yy + 64, 81, i ? green : paper, 680)
      tag(10 + i, 1773, yy + 53, 44, muted, 'right')
    })
  }
  if (!fast)
    fade(pop(v.p, 0.62, 0.78), () => {
      tag(focus ? 'Selected    /    C' : 'No elapsed time between events', 976, 936, 32, paper, 'left', 809)
    })
}
export function wait(v) {
  base(paper, v.p)
  topic(v, 3, 'Time to start   /   405 seconds', true)
  const x = 118,
    w = 1683,
    a = (w * 285) / 405,
    y = 623
  const k = pop(v.p, 0, 0.39),
    b = pop(v.p, 0.27, 0.63)
  lift('285 s', k, 108, 486, 214, ink, 770, 'left', 853)
  tag('Blocked', x, 558, 37, ink)
  lift('120 s', b, x + a + 7, 484, 173, ink, 760, 'left', 482)
  fade(b, () => tag('Queued', x + a + 17, 558, 37, ink))
  rect(x, y, w, 86, alpha(ink, 0.095))
  rect(x, y, a * k, 86, red)
  rect(x + a, y, (w - a) * b, 86, ink)
  ticks(x, y + 103, w, 81, 35, fog, 9, pop(v.p, 0.035, 0.54))
  for (const [i, pos] of [x, x + a, x + w].entries()) {
    fade(i ? (i === 1 ? k : b) : 1, () => {
      line(pos, y - 14, pos, y + 104, ink, 3)
      tag(['10:00:00', '10:04:45', '10:06:45'][i], pos, 860, 36, ink, ['left', 'center', 'right'][i])
    })
  }
}
export function pin(v) {
  base(ink, v.p)
  const fixed = v.scene === 'holdEnd' || v.number === '01'
  topic(v, 4, fixed ? 'Inspect     /     Held sample' : 'Factory     /     Latest 100 jobs')
  const n = v.scene === 'hundred'
  const shift = n || fixed ? 0 : ease(v.p, 0.29, 0.48)
  const count = shift > 0.5 ? 90 : 91
  const step = 82,
    x = 179,
    y = 405
  fade(pop(v.t, 0, 0.42), () => {
    tag(n ? 'Failed jobs' : 'Failed review', 139, 260, 37, muted)
    text(n ? '5 of 100' : fixed ? 'Held at 91' : String(count), 1785, 280, 127, paper, 750, 'right')
  })
  if (v.number === '01')
    fade(pop(v.p, 0.36, 0.57), () => {
      dot(149, 925, 12, gold)
      tag('New report   /   Show latest', 192, 938, 35, gold)
    })
  // The five red marks in factory.png, in creation order and zero-based.
  const failed = n ? [10, 65, 92, 93, 94] : [90]
  clip(x - 39, y - 37, step * 20, step * 5, () => {
    for (let i = 0; i <= 100; i++) {
      if (i === 0 && shift > 0) continue
      const index = (i - shift + 100) % 100
      const row = Math.floor(index / 20)
      const xx = x + (index % 20) * step,
        yy = y + row * step
      const incoming = i === 100
      if ((incoming && shift === 0) || (i === 0 && shift === 1)) continue
      const q = pop(v.t, 0.013 * (i % 20) + row * 0.031, 0.013 * (i % 20) + row * 0.031 + 0.42)
      const failure = failed.includes(i)
      const unfiltered = n ? (i === 48 ? muted : i >= 98 ? gold : i >= 96 ? paper : green) : green
      const fill = failure
        ? red
        : incoming
          ? gold
          : n
            ? alpha(unfiltered, 1 - 0.82 * ease(v.p, 0.28, 0.54))
            : green
      fade(q * (incoming ? shift : i === 0 ? 1 - shift : 1), () => {
        rect(xx - 33, yy - 32, 66, 64, fill, 8)
        if (failure) cross(xx, yy, 14, ink, 7)
      })
    }
  })
  if (!n) {
    const px = x + 10 * step,
      py = y + 4 * step
    outline(px - 39, py - 38, 78, 76, paper, 5, 10)
    pointer(px + 3, py, 1.23)
    line(x + (10 - shift) * step, py + 56, x + (10 - shift) * step, 877, red, 4)
    const active = v.scene === 'holdEnd' || fixed
    if (v.number !== '01')
      tag(
        active
          ? 'Inspect    /    Sample held'
          : shift > 0.5
            ? 'Job 91    /    Test succeeded'
            : 'Job 91    /    Review failed',
        137,
        957,
        36,
        paper
      )
    tag(active ? '07:40 UTC' : shift > 0.5 ? 'Review at 90' : 'Review at 91', 1785, 957, 36, muted, 'right')
  } else {
    tag('Creation order', 145, 948, 31, muted)
    tag('Filter    /    Failed', 1778, 948, 31, paper, 'right')
  }
}
export function free(v) {
  base(ink, v.p)
  topic(v, 5, 'Accepting work     /     Reported slots')
  const k = pop(v.t, 0.02, 0.68)
  const x = 387
  arc(x, 516, 253, alpha(paper, 0.2), 4)
  arc(x, 516, 253, green, 17, k)
  lift('1', v.t / 0.57, x, 628, 319, paper, 760, 'center')
  tag('Reported free', x, 898, 36, paper, 'center')
  const cols = [802, 1070, 1395, 1786]
  for (const [i, c] of ['Machine', 'CPU', 'State', 'Free'].entries())
    tag(c, cols[i], 289, 31, muted, i ? 'right' : 'left')
  for (const [i, row] of [
    ['A', '13%', 'Open', '?'],
    ['B', '72%', 'Open', '1 / 1'],
    ['C', '0%', 'Paused', '—']
  ].entries()) {
    const y = 434 + i * 181,
      lit = i === 1
    fade(pop(v.t, 0.064 * i, 0.53 + 0.064 * i), () => {
      if (lit) rect(742, y - 103, 1077, 160, alpha(green, 0.16), 10)
      else line(757, y - 104, 1813, y - 104, alpha(paper, 0.22), 2)
      for (const [j, s] of row.entries()) {
        text(
          s,
          cols[j],
          y,
          64,
          lit ? green : j === 3 && i === 0 ? gold : paper,
          j === 0 || lit ? 695 : 550,
          j ? 'right' : 'left'
        )
      }
    })
  }
  tag('Fleet total unknown', 1781, 962, 31, muted, 'right')
}
export const priorities = { flat, below, machines, research, coverage, events, select: events, wait, pin, free }
