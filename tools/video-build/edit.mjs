// Read only the generated data literal. All framing decisions refer to the original capture.
import { readFileSync } from 'node:fs'

const gallery = readFileSync(new URL('../../docs/research/mission-control/captures.js', import.meta.url), 'utf8')
export const pictures = Object.fromEntries(JSON.parse(gallery.slice(gallery.indexOf('['), gallery.lastIndexOf(']') + 1))
  .map(entry => [entry.id.replace(/^tutti-/, ''), entry]))

const cue = (scene, title, ...pictures) => ({ scene, title, pictures })
const photo = (title, ...files) => cue('photo', title, ...files)
export const story = {
  '01': [
    cue('intro', 'Two jobs running'),
    cue('flat', 'A failure below the fold', 'review'),
    cue('machines', 'The study'),
    cue('coverage', 'Freshness, events and delay'),
    cue('pin', 'Selection and capacity'),
    cue('two', 'C and D')
  ],
  '02': [
    photo('A current reading?', 'counts-all'),
    photo('The six-minute reading', 'counts-first'),
    photo('A measured zero', 'counts-second'),
    cue('borrowed', 'Where the tile got its numbers'),
    cue('expiry', 'The boundary at two minutes'),
    cue('sources', 'Age by source'),
    cue('coverage', 'A partial total'),
    cue('missing', 'Error, absence and zero'),
    cue('late', 'Late observations'),
    photo('Samples and intervals', 'grafana-samples', 'grafana-timeline'),
    cue('quiet', 'A state can persist'),
    cue('link', 'A path to the observation')
  ],
  '03': [
    cue('flat', 'The hidden failure'),
    cue('events', 'Two changes at the same instant'),
    cue('order', 'Delivery sequence'),
    photo('Jump to fault', 'review'),
    cue('below', 'The missing row'),
    photo('A cursor and an event list', 'yamcs-archive', 'fprime-events'),
    cue('select', 'One clock, two choices'),
    photo('Keep the selection', 'open-mct-plot', 'open-mct-table', 'open-mct-rover'),
    photo('A visible playback mode', 'openc3-playback'),
    photo('A failed second attempt', 'aws-events'),
    cue('impact', 'Impact and announcements', 'github-status'),
    cue('arrival', 'What was known then?'),
    cue('recovery', 'Recovery leaves a record')
  ],
  '04': [
    cue('waitTotal', 'One long wait'),
    photo('The Live view', 'live'),
    cue('wait', 'Blocked and queued'),
    cue('queue', 'At five minutes'),
    cue('unknown', 'Without a queue entry'),
    photo('Phases on one scale', 'buildkite-waterfall', 'buildkite-detail'),
    photo('Parallel branches', 'argo-workflows', 'github-actions'),
    photo('One cause, several blocks', 'airflow-grid', 'airflow-graph'),
    cue('identity', 'The executor matters'),
    cue('pending', 'Ten open waits'),
    photo('A changing denominator', 'ray-progress'),
    cue('reason', 'Match the scheduler report'),
    cue('savings', 'Time saved remains unknown')
  ],
  '05': [
    cue('inspection', 'Position 91', 'inspection-before', 'inspection-after'),
    cue('pin', 'One place to the left'),
    cue('refresh', 'Same pointer, different record'),
    cue('twins', 'Public lookalikes'),
    cue('hold', 'Hold the sample'),
    cue('release', 'Show latest'),
    photo('Two counts of failure', 'factory'),
    cue('hundred', 'Choose the sample first'),
    cue('denominator', 'Nine of 124 finished jobs'),
    cue('fractions', 'Two success rates'),
    cue('empties', 'Four empty states'),
    cue('holdEnd', 'A dated selection')
  ],
  '06': [
    cue('idle', 'An idle processor'),
    cue('free', 'A peer that accepts work'),
    cue('capacity', 'Five configured slots'),
    cue('match', 'The right executor'),
    photo('A chosen report', 'source-selected'),
    photo('One second past expiry', 'source-expired'),
    cue('restore', 'The failure returns'),
    cue('reset', 'An explicit source switch'),
    photo('Three fixed stations', 'dsn-now'),
    photo('Synced and degraded', 'argo-cd'),
    photo('Same month, different scope', 'estrack-network', 'estrack-station'),
    photo('A fleet at scale', 'datadog-map'),
    photo('A record after recovery', 'openc3-limits')
  ],
  '07': [
    cue('readings', 'The peak was nine'),
    cue('reverse', 'Reverse the middle pair'),
    cue('range', 'A range and a last value'),
    cue('baseline', 'The reading before the window'),
    cue('tail', 'Seven jobs, five observations'),
    cue('median', 'One long wait'),
    photo('Comparable distributions', 'honeycomb-histogram', 'honeycomb-investigate'),
    cue('cohort', 'Who enters the sample?'),
    photo('A measured interval', 'perfetto-selection', 'chrome-range'),
    cue('mixFirst', 'Nine tests, one review'),
    cue('mixLast', 'Nine reviews, one test'),
    photo('Different time horizons', 'noaa'),
    cue('sameScale', 'One scale for both groups')
  ],
  '08': [
    cue('machines', 'Three computers'),
    cue('research', 'All 68 succeeded'),
    cue('mosaic', 'The evidence library', ...Object.keys(pictures)),
    cue('fixture', 'A compiled dashboard', 'live', 'factory'),
    cue('lanes', 'Five execution slots'),
    cue('polls', '355 snapshots'),
    cue('gaps', 'Between checks'),
    cue('utilization', 'Occupied slot time'),
    cue('contact', 'Six incomplete signals'),
    cue('overlap', 'An overlap of 45 seconds', 'dask-busy', 'dask-gaps'),
    cue('runs', 'A delayed start'),
    cue('span', 'The whole run'),
    cue('union', 'Two independent calculations'),
    cue('gapEnd', 'What the snapshots missed')
  ],
  '09': [
    cue('phone', 'A hundred marks'),
    photo('Twenty columns and ten', 'factory-phone', 'factory-reflow'),
    cue('height', 'The height tradeoff'),
    cue('navigate', 'Find the selected entry'),
    photo('Keyboard and focus', 'factory-mock'),
    cue('symbols', 'Beyond the fill'),
    photo('Fits the page, loses the task', 'estrack-phone', 'argo-phone', 'open-mct-phone'),
    photo('Details and dates', 'dsn-phone', 'status-phone'),
    cue('owners', 'A proposed owner study'),
    cue('choice', 'The first deliberate opening'),
    cue('variant', 'Vary the evidence'),
    cue('balance', 'Order and accuracy'),
    cue('priority', 'What to check first'),
    cue('decision', 'The capacity decision')
  ]
}

export const lead = {
  '02': ['macro', 'Which', 'zero?'],
  '03': ['ring', 'The same', 'second.'],
  '04': ['needle', 'Before', 'the start.'],
  '05': ['dots', 'Hold', 'the job.'],
  '06': ['slots', 'The open', 'slot.'],
  '07': ['wave', 'Hidden', 'peaks.'],
  '08': ['top', 'The hour.'],
  '09': ['dots', 'The owner', 'test.']
}

// Film 01 has a faster, music-led edit. Chapter beats follow the spoken takes.
const trailer = [
  [0, 'intro'], [84, 'fail'], [131, 'start'], [199, 'still'],
  [257, 'flat'], [415, 'photo', 'review'], [515, 'below'],
  [579, 'machines'], [643, 'research'], [739, 'mosaic', ...Object.keys(pictures)], [836, 'five'],
  [900, 'coverage'], [964, 'select'], [1013, 'wait'], [1157, 'pin'],
  [1286, 'free'], [1414, 'dial'], [1543, 'two']
]

export function cut({ number, takes, frames, outro }) {
  const cues = story[number]
  if (cues.length !== takes.length) throw Error('Each paragraph needs a scene in ' + number)
  const shots = number === '01'
    ? trailer.map(([frame,scene,...pictures]) => ({...cues[takes.findLastIndex(t => t.f <= frame)],frame,scene,pictures}))
    : takes.map(({f}, i) => ({ ...cues[i], frame: f }))
  if (number !== '01') {
    const length = Math.min(96, Math.round(takes[1].f * .46))
    shots[0].frame = length
    shots.unshift({frame: 0, ...cue('opener', lead[number].slice(1).join(' '))})
  }
  shots.push({frame: outro, ...cue('sign', 'Tutti Mission Control')})
  return shots.map((shot, i) => {
    const end = shots[i+1]?.frame ?? frames
    if (end <= shot.frame) throw Error('Check shot order in ' + number)
    return {...shot, end}
  })
}
