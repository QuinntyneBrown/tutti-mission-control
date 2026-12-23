// Offline design review. All labels, links and checks come from the generated index.
(() => {
  const get = selector => document.querySelector(selector)
  const all = selector => [...document.querySelectorAll(selector)]
  const make = (tag, text, style) => {
    const el = document.createElement(tag)
    if (style) el.className = style
    if (text) el.textContent = text
    return el
  }
  const {screens, views, entries, anchors} = JSON.parse(get('#catalog').textContent)
  const names = new Map(screens.map(s => [s.id, s.title]))
  const list = get('#matches')
  const search = get('input[type=search]')
  const scope = get('[aria-label="Filter by screen"]')
  const frame = get('iframe')
  const preview = get('.gallery__preview')
  const stage = get('.gallery__stage')
  const viewport = get('.gallery__viewport')
  const open = get('[data-open]')
  const format = n => n.toLocaleString('en-US')
  const normalize = text => text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim()
  const label = (n, one) => format(n) + ' ' + one + (n === 1 ? '' : 's')
  const options = new URLSearchParams(location.hash.startsWith('#gallery?') ? location.hash.slice(9) : location.search)
  const current = document.documentElement
  let width = Number(options.get('width')) || (innerWidth < 640 ? 360 : 1280)
  if (![360,768,1280].includes(width)) width = 1280
  let mode = options.has('change') ? 'change' : 'view'
  let selected = -1
  let matches = []
  let related = null
  let activeCriterion = ''
  for (const screen of screens) scope.add(new Option(screen.title, screen.id))
  for (const view of views) {
    view.notes = []
    view.search = normalize([view.title, view.key, names.get(view.screen)].join(' '))
  }
  for (const entry of entries) {
    const view = views[entry.view]
    entry.search = normalize([view.search, entry.criteria, entry.task, entry.check, entry.id].join(' '))
    view.notes.push(entry)
  }
  for (const el of all('[data-mode]')) el.querySelector('span').textContent =
    format(el.dataset.mode === 'view' ? views.length : entries.length)
  scope.value = names.has(options.get('screen')) ? options.get('screen') : ''
  search.value = options.get('q') || ''
  const theme = value => {
    current.dataset.theme = value
    const next = value === 'dark' ? 'light' : 'dark'
    const control = get('[data-theme-switch]')
    control.setAttribute('aria-label', 'Switch to ' + next + ' theme')
    control.querySelector('span').textContent = next === 'light' ? 'Light' : 'Dark'
    control.hidden = false
  }
  const textMatches = (note, terms, id) => {
    if (id) return note.id === id
    if (activeCriterion && !note.criteria.split(', ').includes(activeCriterion)) return false
    return terms.every(term => /^ac[0-9]+$/.test(term)
      ? note.search.split(' ').includes(term) : note.search.includes(term))
  }
  // Repeated keys can exhaust the browser's history budget. Keep rendering every
  // selection, but save only the latest address when inputs arrive in a burst.
  const writes = []
  let addressTimer = 0
  function remember() {
    const now = performance.now()
    while (writes.length && writes[0] <= now - 1000) writes.shift()
    clearTimeout(addressTimer)
    if (writes.length < 6) writeAddress()
    else addressTimer = setTimeout(writeAddress, 160)
  }
  function writeAddress() {
    addressTimer = 0
    const row = matches[selected]
    const p = new URLSearchParams()
    if (mode === 'change') p.set('change', row?.note?.id || '')
    else if (row) p.set('view', row.view.key)
    if (scope.value) p.set('screen', scope.value)
    if (search.value) p.set('q', search.value)
    if (related) p.set('related', related.key)
    p.set('width', width)
    p.set('theme', current.dataset.theme)
    const u = new URL(location.href)
    u.search = p
    u.hash = ''
    const fragment = '#gallery?' + p
    if (u.href === location.href || location.hash === fragment) return
    writes.push(performance.now())
    try { history.replaceState(null, '', u) }
    catch {
      try { history.replaceState(null, '', fragment) }
      catch { get('[data-feedback]').textContent = 'The browser could not save this selection in the address.' }
    }
  }
  function savePendingAddress() {
    if (!addressTimer) return
    clearTimeout(addressTimer)
    writeAddress()
  }
  open.addEventListener('click', savePendingAddress)
  window.addEventListener('blur', savePendingAddress)
  window.addEventListener('pagehide', savePendingAddress)
  function scale() {
    if (!stage.clientWidth) return
    const height = width === 768 ? 1024 : 800
    const limit = Math.max(320, Math.min(800, window.innerHeight * 0.59))
    const ratio = Math.min(1, stage.clientWidth / width, limit / height)
    viewport.style.width = width * ratio + 'px'
    viewport.style.height = height * ratio + 'px'
    frame.style.transform = 'scale(' + ratio + ')'
  }
  function showScreen() {
    for (const control of all('[data-width]')) control.setAttribute('aria-pressed', Number(control.dataset.width) === width)
    const height = width === 768 ? 1024 : 800
    frame.width = width
    frame.height = height
    get('[data-dimensions]').textContent = width + ' × ' + height
    const row = matches[selected]
    if (!row) return
    const link = row.view.file + '?theme=' + current.dataset.theme
    open.setAttribute('href', link)
    const src = link + '&chrome=0&preview=1'
    if (frame.getAttribute('src') !== src) frame.setAttribute('src', src)
    scale()
  }
  function showCriteria(entry, links = false) {
    const labels = make('span')
    for (const [index, criterion] of entry.criteria.split(', ').entries()) {
      if (index) labels.append(', ')
      const label = make(criterion === activeCriterion ? 'mark' : 'span', criterion, 'gallery__criterion')
      if (links) {
        const link = make('a')
        link.href = '../specs/L2.md#' + anchors[criterion.split(' ')[0]]
        link.append(label)
        labels.append(link)
      } else labels.append(label)
    }
    return labels
  }
  function showCheck(entry) {
    const article = make('article', '', 'gallery__check')
    const line = make('div', '', 'gallery__criteria')
    const number = make('a', '#' + entry.id)
    number.href = '?change=' + entry.id + '&theme=' + current.dataset.theme + '&width=' + width
    number.setAttribute('aria-label', 'Change ' + entry.id)
    const notes = make('a', 'Review notes')
    notes.href = '../design-iterations/' + entry.file
    line.append(number, showCriteria(entry, true), notes)
    article.append(line, make('h4', entry.task), make('p', entry.check))
    return article
  }
  function revealSelection() {
    const item = list.children[selected]
    if (!item) return
    const top = item.offsetTop
    if (top < list.scrollTop || item.offsetHeight > list.clientHeight) list.scrollTop = top
    else if (top + item.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = top + item.offsetHeight - list.clientHeight
  }
  function select(i, reveal = true) {
    if (selected >= 0) list.children[selected].setAttribute('aria-selected', 'false')
    selected = Math.max(0, Math.min(i, matches.length - 1))
    const row = matches[selected]
    const item = list.children[selected]
    get('[data-feedback]').textContent = ''
    preview.hidden = !row
    if (!row) {
      selected = -1
      list.removeAttribute('aria-activedescendant')
      frame.removeAttribute('src')
      remember()
      return
    }
    list.setAttribute('aria-activedescendant', item.id)
    item.setAttribute('aria-selected', 'true')
    if (reveal) revealSelection()
    const {view, note, notes} = row
    get('[data-context]').textContent = names.get(view.screen) + (note ? ' · Change ' + note.id : view.notes.length ? ' · ' + label(view.notes.length, 'check') : ' · Named view')
    get('[data-title]').textContent = view.title
    get('[data-name]').textContent = view.title
    const checks = get('[data-checks]')
    const relatedButton = get('[data-related]')
    relatedButton.hidden = view.notes.length < 2 || !note && notes.length === view.notes.length
    relatedButton.textContent = 'See all ' + format(view.notes.length) + ' changes'
    get('[data-note-title]').textContent = notes.length ? 'What to check' : 'About this state'
    if (notes.length) checks.replaceChildren(...notes.map(showCheck))
    else {
      const screen = screens.find(s => s.id === view.screen)
      const p = make('p', 'Use the name above in the Magic Patterns dashboard selector. These requirements apply to the ' + screen.title + ' screen.')
      const links = make('div', '', 'gallery__screen-checks')
      for (const code of screen.requirements) {
        const link = make('a', code)
        link.href = '../specs/L2.md#' + anchors[code]
        links.append(link)
      }
      checks.replaceChildren(p, links)
    }
    showScreen()
    remember()
  }
  function render(preferred) {
    const value = search.value.trim()
    const id = /^(?:#\d{1,4}|\d{4})$/.test(value) ? value.replace('#', '').padStart(4, '0') : ''
    const query = normalize(value).replace(/\bac\s+(\d+)\b/g, 'ac$1')
    const terms = query.split(' ').filter(Boolean)
    const criterion = query.match(/\bl2 (\d{3}) ac(\d+)\b/)
    activeCriterion = criterion ? 'L2-' + criterion[1] + ' AC' + criterion[2] : ''
    const valid = view => (!scope.value || view.screen === scope.value) && (!related || view === related)
    matches = []
    if (mode === 'change') {
      for (const note of entries) {
        const view = views[note.view]
        if (valid(view) && textMatches(note, terms, id)) matches.push({view, note, notes:[note]})
      }
    } else {
      for (const view of views) {
        if (!valid(view)) continue
        const byName = !id && terms.every(term => view.search.includes(term))
        const notes = byName ? view.notes : view.notes.filter(note => textMatches(note, terms, id))
        if (byName || notes.length) matches.push({view, notes})
      }
    }
    const frag = document.createDocumentFragment()
    for (const [i, {view, note, notes}] of matches.entries()) {
      const item = make('li', '', 'gallery__result')
      item.setAttribute('role', 'option')
      item.setAttribute('aria-selected', 'false')
      item.id = 'result-' + i
      const meta = make('span', '', 'gallery__result-meta')
      if (note) meta.append(make('span', '#' + note.id, 'mono'), showCriteria(note))
      else meta.append(make('span', names.get(view.screen)), make('span', notes.length ? label(notes.length, 'check') : 'View'))
      item.append(meta, make('span', note?.task || view.title, 'gallery__result-title'))
      frag.append(item)
    }
    for (const el of all('[data-mode]')) el.setAttribute('aria-pressed', el.dataset.mode === mode)
    get('[data-total]').textContent = label(matches.length, mode) + (related ? ' for ' + related.title : '')
    get('[data-empty]').hidden = !!matches.length
    get('[data-clear]').disabled = !scope.value && !value && !related
    list.hidden = !matches.length
    list.replaceChildren(frag)
    list.scrollTop = 0
    selected = -1
    select(matches.findIndex(row => (mode === 'change' ? row.note.id : row.view.key) === preferred))
  }
  function clear() {
    related = null
    search.value = scope.value = ''
    render()
    search.focus()
  }
  function leaveList() {
    if (innerWidth < 830) {
      get('[data-title]').focus({preventScroll:true})
      preview.scrollIntoView({block:'start',behavior:'instant'})
    }
  }
  function returnToPreview() {
    if (innerWidth >= 830 && preview.getBoundingClientRect().top < 0) {
      preview.scrollIntoView({block:'start',behavior:'instant'})
    }
  }
  function setMode(value) {
    const row = matches[selected]
    related = null
    mode = value
    render(mode === 'view' ? row?.view.key : row?.notes[0]?.id)
  }
  for (const el of all('[data-mode]')) el.addEventListener('click', () => setMode(el.dataset.mode))
  for (const el of all('[data-width]')) el.addEventListener('click', () => {
    width = Number(el.dataset.width)
    select(selected, false)
  })
  search.addEventListener('input', () => { related = null; render() })
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); clear() }
    else if (matches.length && ['Enter', 'ArrowDown'].includes(event.key)) {
      event.preventDefault()
      list.focus()
    }
  })
  scope.addEventListener('change', () => { related = null; render() })
  get('[data-clear]').addEventListener('click', clear)
  get('[data-related]').addEventListener('click', () => {
    related = matches[selected].view
    mode = 'change'
    search.value = scope.value = ''
    render(matches[selected].note?.id)
    list.focus()
  })
  get('[data-back]').addEventListener('click', () => list.focus())
  list.addEventListener('click', event => {
    const option = event.target.closest('[role=option]')
    if (!option) return
    select(Number(option.id.slice('result-'.length)))
    leaveList()
    returnToPreview()
  })
  let heldKey = ''
  list.addEventListener('keydown', event => {
    if (event.key === 'Escape') { search.focus(); return }
    if (event.key === 'Enter') { open.click(); return }
    const next = { ArrowUp: selected-1, ArrowDown: selected+1, Home: 0, End: matches.length-1,
      PageDown: selected+5, PageUp: selected-5 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    if (event.repeat) heldKey = event.key
    select(next)
    returnToPreview()
  })
  list.addEventListener('keyup', event => {
    if (event.key !== heldKey) return
    heldKey = ''
    savePendingAddress()
  })
  get('[data-copy]').addEventListener('click', async () => {
    const target = get('[data-name]')
    const title = target.textContent
    try {
      await navigator.clipboard.writeText(title)
      if (target.textContent === title) get('[data-feedback]').textContent = 'Copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(target)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      get('[data-feedback]').textContent = 'Name selected. Use Copy.'
    }
  })
  function toggle() {
    theme(current.dataset.theme === 'dark' ? 'light' : 'dark')
    select(selected, false)
  }
  get('[data-theme-switch]').addEventListener('click', toggle)
  document.addEventListener('keydown', e => {
    if (e.metaKey || e.altKey || e.ctrlKey || e.target.matches('input,select,textarea')) return
    if (e.key === 't') toggle()
    if (e.key === '/') { e.preventDefault(); search.focus() }
  })
  theme(options.get('theme') === 'light' ? 'light' : 'dark')
  if (mode === 'change') related = views.find(view => view.key === options.get('related')) || null
  get('[data-browser]').hidden = false
  get('[data-fallback]').hidden = true
  render(options.get(mode))
  new ResizeObserver(scale).observe(stage)
  new ResizeObserver(revealSelection).observe(list)
  document.fonts.ready.then(revealSelection)
  window.addEventListener('resize', () => { scale(); revealSelection() })
})()
