// Recorded aggregate milestones only. The chart never reads a board or submits work.
const time = clock => Date.parse('2026-12-23T' + clock + 'Z')
const timestamp = ms => new Date(ms).toISOString().slice(11, 23)
const hourMark = time('09:14:00.000')
const workflows = [
  ['Interfaces', 17, '08:13:51.790', '08:13:55.929', '08:39:23.204'],
  ['Charts', 21, '08:16:26.933', '08:26:08.419', '08:59:52.126'],
  ['Operator decisions', 21, '08:31:46.126', '08:47:30.299', '09:23:45.479'],
  ['Validation', 9, '08:51:34.372', '09:12:01.078', '09:31:45.613']
].map(([label, jobs, submitted, first, end]) =>
  ({ label, jobs, submitted: time(submitted), first: time(first), end: time(end) }))
const instants = [hourMark, ...workflows.flatMap(w => [w.submitted, w.first, w.end])].sort((a, b) => a - b)
const start = time('08:10:00.000')
const halfHour = 30 * 60000
const range = Math.max(3, Math.ceil((instants.at(-1) - start) / halfHour)) * halfHour
const width = ms => (ms / range * 100) + '%'
const position = t => width(t - start)
const find = selector => document.querySelector(selector)
const picker = find('#moment')
const ticks = [0, 1, 2, 3].map(n => start + n * range / 3)

function duration(ms) {
  const minutes = Math.floor(ms / 60000)
  const seconds = (ms % 60000 / 1000).toFixed(3)
  return (minutes ? minutes + 'm ' : '') + seconds + 's'
}

function add(parent, tag, style, text = '') {
  const el = document.createElement(tag)
  el.className = 'replay__' + style
  el.textContent = text
  parent.append(el)
  return el
}

for (const t of instants) picker.append(new Option(timestamp(t) + ' UTC', String(t)))
for (const t of ticks) {
  add(find('.replay__axis'), 'span', 'label', timestamp(t).slice(0, 5)).style.left = position(t)
}

function move(index) {
  const t = instants[index]
  if (t === undefined) return
  picker.selectedIndex = index
  find('#back').setAttribute('aria-disabled', String(index === 0))
  find('#forward').setAttribute('aria-disabled', String(index === instants.length - 1))
  find('#hour').setAttribute('aria-pressed', String(t === hourMark))
  find('#end').setAttribute('aria-pressed', String(t === instants.at(-1)))
  const lanes = find('.replay__lanes')
  lanes.replaceChildren()
  let complete = 0, started = 0, waiting = 0
  let change = 'Hour mark'
  for (const {label, jobs, submitted, first, end} of workflows) {
    const finished = end <= t
    const state = t < submitted ? 'Not submitted' : t < first ? 'Awaiting first job' : finished ? 'Complete' : 'In progress'
    if (finished) complete++
    else if (t >= first) started++
    else if (t >= submitted) waiting++
    if (t === submitted) change = label + ' submitted'
    if (t === first) change = label + ' started'
    if (t === end) change = label + ' finished'
    const lane = add(lanes, 'li', 'lane')
    lane.dataset.state = state
    const header = add(lane, 'div', 'heading')
    add(header, 'h2', 'title', label + ' · ' + jobs + ' jobs')
    add(header, 'span', 'state', state)
    const track = add(lane, 'div', 'track')
    track.setAttribute('aria-hidden', 'true')
    for (const tick of ticks.slice(1, -1)) add(track, 'span', 'tick').style.left = position(tick)
    const details = add(lane, 'div', 'details')
    function segment(style, from, to) {
      const bar = add(track, 'span', style)
      bar.style.left = position(from)
      bar.style.width = width(to - from)
    }
    if (submitted <= t) {
      segment('wait', submitted, Math.min(first, t))
      add(details, 'span', 'value', 'Submitted ' + timestamp(submitted))
      const wait = duration(Math.min(first, t) - submitted)
      add(details, 'span', 'value', first <= t ? 'First job after ' + wait : 'Waiting ' + wait)
    }
    if (first <= t) {
      const until = finished ? end : t
      segment('span', first, until)
      add(details, 'span', 'value', 'Started ' + timestamp(first))
      add(details, 'span', 'value', 'Elapsed ' + duration(until - submitted))
      if (finished) add(details, 'span', 'value', 'Finished ' + timestamp(end))
    }
    if (submitted <= t) add(track, 'span', 'submitted').style.left = position(submitted)
    add(track, 'span', 'cursor').style.left = position(t)
  }
  find('#announcement').textContent = timestamp(t) + ' UTC · ' + change + ' · ' + complete +
    ' complete · ' + started + ' in progress · ' + waiting + ' awaiting start'
}

picker.addEventListener('change', () => move(picker.selectedIndex))
find('#back').addEventListener('click', () => move(picker.selectedIndex - 1))
find('#forward').addEventListener('click', () => move(picker.selectedIndex + 1))
find('#hour').addEventListener('click', () => move(instants.indexOf(hourMark)))
find('#end').addEventListener('click', () => move(instants.length - 1))
find('#theme').addEventListener('click', event => {
  const light = document.documentElement.dataset.theme === 'light'
  document.documentElement.dataset.theme = light ? 'dark' : 'light'
  event.currentTarget.textContent = light ? 'Light theme' : 'Dark theme'
})
move(instants.indexOf(hourMark))
