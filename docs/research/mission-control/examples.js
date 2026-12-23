// Synthetic observations from check-freshness.mjs shifted to a six-minute UTC clock.
const reports = [
  { label: 'First', points: [[0, 2]] },
  { label: 'Second', points: [[120, 1], [150, 6], [180, 2], [270, 0], [345, 0]] }
]
const find = selector => document.querySelector(selector)
const playhead = find('#playhead')
const seconds = Number(playhead.max)
const position = (value, upperBound) => 100 * value / upperBound + '%'

function mark(parent, className, text = '') {
  const element = document.createElement('span')
  element.className = className
  element.textContent = text
  parent.append(element)
  return element
}

for (const value of [0, 2, 4, 6]) {
  const line = mark(find('.coverage__grid'), 'coverage__line')
  line.style.bottom = position(value, 6)
  mark(line, 'coverage__label', String(value))
}

function showCoverage() {
  const second = +playhead.value
  const clock = new Date((36000 + second) * 1000).toISOString().slice(11, 19) + ' UTC'
  find('#clock').textContent = clock
  playhead.setAttribute('aria-valuetext', clock)
  find('.coverage__cursor').style.left = position(second, seconds)
  for (const button of document.querySelectorAll('[data-second]')) {
    button.setAttribute('aria-pressed', String(+button.dataset.second === second))
  }
  const marks = find('.coverage__marks')
  const table = find('#readings')
  marks.replaceChildren()
  table.replaceChildren()
  let carried = 0, current = 0, reporting = 0
  for (const source of reports) {
    const points = source.points.filter(([time]) => time <= second)
    for (const [time, value] of points) {
      const point = mark(marks, 'coverage__point coverage__point--' + source.label.toLowerCase())
      point.style.left = position(time, seconds)
      point.style.bottom = position(value, 6)
    }
    const latest = points.at(-1)
    const age = latest ? second - latest[0] : null
    const fresh = age !== null && age <= 120
    const state = fresh ? 'Current' : latest ? 'Stale' : 'Missing'
    if (latest) carried += latest[1]
    if (fresh) {
      reporting++
      current += latest[1]
    }
    const row = table.insertRow()
    const label = document.createElement('th')
    label.scope = 'row'
    label.textContent = source.label
    row.append(label)
    row.insertCell().textContent = latest ? latest[1] : '—'
    row.insertCell().textContent = latest ? age + ' s' : '—'
    row.insertCell().textContent = state
    row.dataset.state = state
  }
  find('#fresh-sum').textContent = (reporting ? current + ' active' : 'Unknown') +
    ' · ' + reporting + ' of ' + reports.length + ' current'
  find('#carried-sum').textContent = carried + ' active'
}

function showPhases() {
  const hidden = find('#hide-entry').checked
  const bar = find('.phase__bar')
  bar.classList.toggle('phase__bar--unknown', hidden)
  bar.firstElementChild.textContent = hidden ? 'Boundary unknown' : 'Blocked'
  bar.lastElementChild.hidden = hidden
  find('.phase__axis span:nth-child(2)').hidden = hidden
  find('#phase-result').textContent = hidden
    ? 'Unknown split · 405 s from first block to start'
    : 'Blocked 285 s · Queued 120 s · Total 405 s'
}

function showBucket() {
  const data = find('#reverse').checked ? [4, 2, 9, 5] : [4, 9, 2, 5]
  const chart = find('.bucket__samples')
  chart.replaceChildren()
  for (const n of data) {
    const bar = mark(chart, 'bucket__bar')
    bar.style.height = position(n, 10)
    mark(bar, 'bucket__value', String(n))
  }
  find('#raw-values').textContent = 'Jobs in order · ' + data.join(', ')
}

playhead.addEventListener('input', showCoverage)
for (const button of document.querySelectorAll('[data-second]')) {
  button.addEventListener('click', () => {
    playhead.value = button.dataset.second
    showCoverage()
  })
}
find('#hide-entry').addEventListener('change', showPhases)
find('#reverse').addEventListener('change', showBucket)
find('#theme').addEventListener('click', event => {
  const light = document.documentElement.dataset.theme === 'light'
  document.documentElement.dataset.theme = light ? 'dark' : 'light'
  event.currentTarget.textContent = light ? 'Light theme' : 'Dark theme'
})
showCoverage()
showPhases()
showBucket()
