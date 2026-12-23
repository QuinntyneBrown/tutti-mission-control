// Select a topic, or use either image picker for a custom comparison. Hashes contain local keys only.
const topics = [
  ['fleet', 'Machine capacity', 'Which machine can take work?', 'tutti-factory', 'dsn-now',
    'Keep every machine visible when one is selected. Put reported free slots, acceptance and report age beside each name. A quiet CPU alone cannot answer the question.'],
  ['partial', 'Partial coverage', 'Is the whole count current?', 'tutti-counts-all', 'tutti-counts-first',
    'A fresh report from the second source hides an old reading from the first. Check every contributing source before labelling an aggregate current.'],
  ['missing', 'Zero and missing', 'Which zero was actually measured?', 'tutti-counts-all', 'tutti-counts-second',
    'The second source reported zero active jobs. Neither source reported a waiting count. Draw a measured zero and leave missing measurements blank.'],
  ['wait', 'Queue time', 'Why did this job wait 405 seconds?', 'tutti-live', 'buildkite-detail',
    'The job spent 285 seconds blocked and 120 seconds queued. Show the two phases before suggesting more capacity. A measured dispatch phase needs its own timestamp.'],
  ['fault', 'Finding a fault', 'Where did the failure go?', 'tutti-review', 'yamcs-archive',
    'Move the playhead, reveal the failed row and mark the same instant on the plot. Here another job started at the exact time of failure. A clock alone cannot identify the event.'],
  ['inspect', 'Touch and keyboard', 'How do I inspect one job in a hundred?', 'tutti-factory-phone', 'tutti-factory-mock',
    'The phone view fits all 100 marks but skips them on Tab. Adapt the mock’s keyboard selection, details and table link. Keep a snapshot fixed during inspection.'],
  ['refresh', 'Inspecting live data', 'Did the failed job just succeed?', 'tutti-inspection-before', 'tutti-inspection-after',
    'Look at the white outline in the last row. A new job shifts the failure one position left. Hold a dated snapshot during inspection and let the owner choose when to see the latest report.'],
  ['reflow', 'Mark size', 'How much height do larger marks need?', 'tutti-factory-phone', 'tutti-factory-reflow',
    'Compare the same 100 entries at 360 pixels. Ten columns more than double the smallest mark dimension. Keep a list option near the heading to save scrolling.'],
  ['health', 'Independent states', 'Does a check-in mean ready?', 'tutti-factory', 'argo-cd',
    'A computer can be online and paused. Separate contact, local service reachability and acceptance so a good reading cannot conceal a different problem.'],
  ['expiry', 'Source expiry', 'Did this failure go away?', 'tutti-source-selected', 'tutti-source-expired',
    'The reporting source changed during polling. Compare the first computer name and the totals. Keep an explicit scope visible on expiry and offer a switch before loading another ledger.'],
  ['scope', 'Changing scope', 'What changed when I chose a station?', 'estrack-network', 'estrack-station',
    'The month stays fixed while the scope narrows. In Tutti, repeat the selected source beside the counts and clear selections that belong to the previous source.'],
  ['occupancy', 'Execution gaps', 'What does an empty lane prove?', 'dask-busy', 'dask-gaps',
    'Compare overlapping runs on a shared axis. A white gap might indicate idle time, a dependency or missing reports. Show the limits of coverage before diagnosing it.'],
  ['scale', 'Fleet size', 'When does the overview need grouping?', 'datadog-map', 'ray-progress',
    'Many machines can benefit from grouping. For three computers, use labelled rows and exact counts. Preserve the number of contributing machines in any rollup.'],
  ['dependency', 'Dependencies and time', 'Which work can overlap?', 'github-actions', 'buildkite-waterfall',
    'Edges explain prerequisites. Aligned bars show when work ran. Ask for explicit dependencies before drawing a path through the slowest jobs.'],
  ['recurrence', 'Repeated failures', 'Does the same task keep failing?', 'airflow-grid', 'airflow-graph',
    'Compare one task across runs, then inspect its dependencies in one run. Tutti’s anonymous Factory history lacks stable task identities, so it cannot support the first comparison.'],
  ['parallel', 'Parallel branches', 'Are all branches finished?', 'argo-workflows', 'ray-progress',
    'Summarize a wide fan-out with finished and total counts. Let an owner expand exceptions. A changing workflow needs a dated denominator.'],
  ['readings', 'Samples and intervals', 'What happened between reports?', 'grafana-timeline', 'grafana-samples',
    'A continuous band asserts duration. Use separate marks for observations when continuity is unknown. Equal readings on either side of a gap cannot establish the missing interval.'],
  ['values', 'Verifying a chart', 'How can I check an exact value?', 'open-mct-plot', 'open-mct-table',
    'Switch between a plot and its rows while preserving source and UTC bounds. In Tutti, also preserve the selected event and give the operator a way back to the mark.'],
  ['mode', 'Playback mode', 'Am I looking at now or then?', 'openc3-playback', 'open-mct-rover',
    'Give the entire historical workspace one conspicuous mode and clock. Clearly separate any present-day machine readings. Keep commands disabled during replay.'],
  ['range', 'Time selection', 'How long did this interval last?', 'perfetto-selection', 'chrome-range',
    'Keep a wider overview while inspecting a narrow selection. Print the duration and offer typed UTC bounds for the same task without dragging.'],
  ['order', 'Event order', 'Which event arrived first?', 'fprime-events', 'openc3-limits',
    'Show labels and outcomes together. In Tutti, use delivery sequence to distinguish equal observation times and explain that later delivery can describe earlier work.'],
  ['attempt', 'Earlier failures', 'Does a later success erase the failure?', 'tutti-review', 'aws-events',
    'AWS rows 95 and 96 share a timestamp. Attempt 2 ends in failure and attempt 3 succeeds. Keep an event list beside the current status. Only name a retry when the source identifies the attempt.'],
  ['period', 'Reporting periods', 'Is that a current value or a peak?', 'github-status', 'noaa',
    'Write the time period beside the number. A daily status strip, a 24-hour maximum and a fresh sample each answer a different question. A hundred jobs can span any duration.'],
  ['outlier', 'Slow outliers', 'What made the slow cases different?', 'honeycomb-investigate', 'honeycomb-histogram',
    'Start with a selected interval. Show the comparison group and its size, keep unfinished work visible and check job mix before attributing delays to a machine.'],
  ['station', 'Phone · Detail', 'Where should detail open on a phone?', 'dsn-now', 'dsn-phone',
    'Keep the station list and update time readable. The phone layout offers a separate detail view. Return to the same machine and scroll position after inspection.'],
  ['labels', 'Phone · Labels', 'Can the same composition shrink?', 'estrack-network', 'estrack-phone',
    'Small labels are the cost of preserving the full desktop composition. Rearrange the parts of a narrow dashboard before shrinking its controls.'],
  ['filters', 'Phone · Filters', 'How much space should filters take?', 'argo-cd', 'argo-phone',
    'The desktop view has a filter applied. The phone view opens with filters and results competing for width. Keep the active scope visible and let the owner open additional filters when needed.'],
  ['duration', 'Phone · Period', 'Did the time period change?', 'github-status', 'status-phone',
    'The narrow view labels a 30-day period instead of the desktop 90 days. Keep an explicit owner choice on resize and always disclose the duration of the displayed data.'],
  ['panes', 'Phone · Panels', 'Can I still see the plot?', 'open-mct-plot', 'open-mct-phone',
    'The navigator and inspector dominate the narrow default view. Put the signal first on a phone, with a single visible control for opening the inspector.']
]

const find = selector => document.querySelector(selector)
const guide = find('#topic')
const examples = new Map(captures.map(item => [item.id, item]))
const viewer = find('dialog')
const zoom = find('#zoom')
const frame = find('.viewer__frame')
const pad = value => String(value).padStart(2, '0')

function actualSize(active) {
  frame.classList.toggle('viewer__frame--full', active)
  frame.scrollTo(0, 0)
  zoom.textContent = active ? 'Fit image' : 'Actual size'
}

function inspect(item) {
  const img = viewer.querySelector('img')
  img.src = item.image
  img.alt = item.alt
  find('#caption').textContent = item.title
  actualSize(false)
  viewer.showModal()
}

const panels = ['First capture', 'Second capture'].map((name, index) => {
  const panel = find('#panel').content.firstElementChild.cloneNode(true)
  const picker = panel.querySelector('select')
  const open = panel.querySelector('button')
  const image = panel.querySelector('img')
  const link = panel.querySelector('a')
  panel.querySelector('.capture__letter').textContent = index === 0 ? 'A' : 'B'
  picker.setAttribute('aria-label', name)
  for (const [label, choices] of Object.entries(Object.groupBy(captures, item => item.group))) {
    const group = document.createElement('optgroup')
    group.label = label
    for (const item of choices) group.append(new Option(item.title, item.id))
    picker.append(group)
  }
  picker.addEventListener('change', () => {
    const pair = panels.map(other => other.picker.value)
    if (pair[0] === pair[1]) pair[1 - index] = panel.dataset.selected
    display(guide.selectedIndex, pair)
  })
  open.addEventListener('click', () => inspect(examples.get(picker.value)))
  find('.study__panels').append(panel)
  return {
    picker,
    select(id) {
      const item = examples.get(id)
      panel.dataset.selected = id
      picker.value = id
      image.src = item.image
      image.alt = item.alt
      open.setAttribute('aria-label', 'Enlarge ' + item.title)
      link.href = item.source
      link.textContent = (item.group === 'Tutti' ? 'Walkthrough' : 'Source') + ' ↗'
      link.setAttribute('aria-label', link.textContent + ' for ' + item.title + ' (new tab)')
      panel.querySelector('.capture__kind').textContent = item.kind
      panel.querySelector('.capture__note').textContent = item.note
    }
  }
})

const steps = topics.map(([id, label], index) => {
  guide.append(new Option(pad(index + 1) + '   ' + label, id))
  return find('.study__steps').appendChild(document.createElement('span'))
})

function display(index, selection) {
  const [id, , question, first, second, recommendation] = topics[index]
  const pair = selection || [first, second]
  const custom = pair[0] !== first || pair[1] !== second
  guide.selectedIndex = index
  find('#position').textContent = 'Comparison ' + pad(index + 1) + ' / ' + topics.length
  steps.forEach((step, i) => step.classList.toggle('study__current', i === index))
  find('#restore').hidden = !custom
  find('#question').textContent = custom ? 'Compare two captures' : question
  find('#takeaway').textContent = custom
    ? 'Check which population, time window and units each screen uses. Select either image to inspect the details.'
    : recommendation
  panels.forEach((panel, i) => panel.select(pair[i]))
  const fragment = '#' + (custom ? [id, ...pair].join('/') : id)
  if (location.hash !== fragment) history.replaceState(null, '', fragment)
}

function readLocation() {
  const [key, a, b] = location.hash.slice(1).split('/')
  const index = topics.findIndex(([id]) => id === key)
  const valid = a !== b && examples.has(a) && examples.has(b)
  display(Math.max(index, 0), valid ? [a, b] : null)
}

guide.addEventListener('change', () => display(guide.selectedIndex))
find('#restore').addEventListener('click', () => {
  display(guide.selectedIndex)
  guide.focus()
})
find('#previous').addEventListener('click', () => display((guide.selectedIndex + topics.length - 1) % topics.length))
find('#next').addEventListener('click', () => display((guide.selectedIndex + 1) % topics.length))
find('#theme').addEventListener('click', event => {
  const light = document.documentElement.dataset.theme === 'light'
  document.documentElement.dataset.theme = light ? 'dark' : 'light'
  event.currentTarget.textContent = light ? 'Light theme' : 'Dark theme'
})
find('#close').addEventListener('click', () => viewer.close())
zoom.addEventListener('click', () => actualSize(!frame.classList.contains('viewer__frame--full')))
find('#count').textContent = captures.length + ' captures · Choose either image to enlarge it.'
window.addEventListener('hashchange', readLocation)
readLocation()
