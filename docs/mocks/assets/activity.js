// Inspect the exported records locally. A different connector opens its own frozen snapshot.
(() => {
  const main = document.querySelector('.activity')
  const matrix = main?.querySelector('.activity__matrix')
  if (!matrix) return
  const marks = [...matrix.querySelectorAll('button')]
  const legend = main.querySelectorAll('[data-outcome]')
  const detail = main.querySelector('.activity__detail')
  const [status, kind, sort] = main.querySelectorAll('.activity__tools select')
  const clear = main.querySelector('.activity__tools button')
  const back = main.querySelector('.activity__back')
  const scroll = main.querySelector('.activity__scroll')
  const body = scroll.querySelector('tbody')
  const rows = [...body.rows]
  const report = main.querySelector('[data-matches]')
  const empty = main.querySelector('[data-no-matches]')
  let selected = marks.find(mark => mark.tabIndex === 0)
  let placed

  function inspect(mark) {
    for (const button of marks) button.setAttribute('aria-current', String(mark === button))
    const [type, outcome, created, duration] = mark.getAttribute('aria-label').split(', ')
    detail.children[0].textContent = type
    detail.children[1].textContent = outcome
    detail.children[1].dataset.status = outcome
    detail.children[2].textContent = created
    detail.children[3].textContent = duration
  }
  function select(mark) {
    selected.tabIndex = -1
    mark.tabIndex = 0
    selected = mark
    inspect(mark)
  }
  function update() {
    const newest = (a, b) => b.dataset.row - a.dataset.row
    rows.sort((a, b) => {
      if (sort.value === 'oldest') return -newest(a, b)
      if (sort.value === 'duration') return b.dataset.seconds - a.dataset.seconds || newest(a, b)
      return newest(a, b)
    })
    body.append(...rows)
    let matched = 0
    for (const row of rows) {
      const [type, outcome] = row.cells
      row.hidden = !!((status.value && status.value !== outcome.textContent) ||
        (kind.value && kind.value !== type.textContent))
      row.setAttribute('aria-current', 'false')
      marks[row.dataset.row].dataset.muted = String(row.hidden)
      if (!row.hidden) matched++
    }
    for (const option of legend) option.setAttribute('aria-pressed', String(option.dataset.outcome === status.value))
    clear.disabled = !status.value && !kind.value
    report.textContent = matched + ' of ' + marks.length + ' jobs'
    empty.hidden = matched > 0
    scroll.hidden = matched === 0
    scroll.scrollTop = 0
    back.hidden = true
    select(marks.findLast(mark => mark.dataset.muted === 'false') || marks.at(-1))
  }
  for (const field of [status, kind, sort]) field.addEventListener('change', update)
  for (const option of legend) option.addEventListener('click', () => {
    status.value = status.value === option.dataset.outcome ? '' : option.dataset.outcome
    update()
  })
  clear.addEventListener('click', () => {
    status.value = kind.value = ''
    update()
    status.focus()
  })
  matrix.addEventListener('mouseleave', () => inspect(selected))
  matrix.addEventListener('keydown', e => {
    const i = Number(e.target.dataset.job)
    const columns = getComputedStyle(matrix).gridTemplateColumns.split(' ').length
    const next = {Home: 0, End: marks.length - 1, ArrowLeft: i - 1, ArrowRight: i + 1,
      ArrowUp: i - columns, ArrowDown: i + columns}[e.key]
    if (next === undefined) return
    e.preventDefault()
    marks[Math.max(0, Math.min(marks.length - 1, next))].focus()
  })
  for (const mark of marks) {
    mark.addEventListener('mouseenter', () => inspect(mark))
    mark.addEventListener('focus', () => select(mark))
    mark.addEventListener('click', () => {
      if (mark.dataset.muted === 'true') {
        status.value = kind.value = ''
        update()
      }
      select(mark)
      placed = mark
      for (const row of rows) row.setAttribute('aria-current', String(row.dataset.row === mark.dataset.job))
      const row = body.querySelector('[aria-current="true"]')
      back.hidden = false
      row.scrollIntoView({ block: 'center' })
      row.focus({preventScroll: true})
    })
  }
  back.addEventListener('click', () => placed.focus())
})()
