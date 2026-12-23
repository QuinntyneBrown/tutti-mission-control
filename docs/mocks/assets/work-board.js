// Work cards and filters share the same static examples as the design.
(() => {
  const root = document.querySelector('.work-board')
  if (!root) return
  const find = selector => root.querySelector(selector)
  const all = selector => [...root.querySelectorAll(selector)]
  const state = document.querySelector('[name="mock:state"]').content
  const params = new URLSearchParams(location.search)
  const key = 'mission.gallery.board'
  const go = screen => document.dispatchEvent(new CustomEvent('mock-go',{detail:{screen}}))
  const origin = params.get('from') || ''
  if (document.querySelector('[role=dialog]')) {
    if (/^board\/[a-z-]+$/.test(origin)) document.body.dataset.back = origin
    return
  }
  find('[data-work-retry]')?.addEventListener('click', e => {
    e.stopPropagation()
    go('board')
  })
  const query = find('#work-search')
  if (!query) return
  const cards = all('[data-work]')
  const machine = document.querySelector('[aria-label="Machine filter"]')
  const kind = find('[aria-label="Work type"]')
  const order = find('[aria-label="Work order"]')
  const attention = find('[data-attention]')
  const options = find('#work-options')
  const filters = find('[aria-controls="work-options"]')
  const press = () => attention.getAttribute('aria-pressed') === 'true'
  const show = value => {
    options.hidden = !value
    filters.setAttribute('aria-expanded',String(value))
  }
  const terms = (q,text) => q.trim().toLowerCase().split(/\s+/).every(word =>
    /^#\d+$/.test(word) ? text.split(' ')[0] === word : text.includes(word))
  function update(reorder = false) {
    let count = 0
    for (const card of cards) {
      const data = card.dataset
      card.hidden = !!(machine.value && machine.value !== data.target ||
        kind.value && kind.value !== data.kind || press() && data.flagged !== 'true' ||
        !terms(query.value,data.search))
      if (!card.hidden) count++
    }
    const active = Number(!!kind.value) + Number(press())
    const filtered = !!(active || query.value.trim() || machine.value)
    const missing = count === 0 && cards.length > 0
    find('[data-clear-search]').hidden = !query.value
    filters.querySelector('.badge').textContent = active
    filters.querySelector('.badge').hidden = !active
    find('[data-work-count]').textContent = (filtered ? count + ' of ' : '') + cards.length + (cards.length === 1 ? ' item' : ' items')
    find('[data-only-match]').hidden = count !== 1 || !query.value.trim() || !cards.some(c => !c.hidden && !c.disabled)
    find('[data-work-scope]').hidden = !machine.value
    find('[data-work-scope]').textContent = ' · ' + machine.selectedOptions[0].textContent.split(' · ')[0] + ' assignments & claims'
    find('#work-count').dataset.unfiltered = String(!filtered)
    find('.work-board__tools [data-clear-work]').hidden = !filtered || missing
    find('.work-board__missing').hidden = !missing
    find('.work-board__grid').hidden = missing
    find('.work-board__jumps').hidden = missing
    for (const lane of all('[data-lane]')) {
      const group = [...lane.querySelectorAll('[data-work]')]
      const total = group.filter(el => !el.hidden).length
      lane.querySelector('[data-lane-count]').textContent = total
      const jump = find('[data-jump="lane-' + lane.dataset.lane + '"]')
      jump.querySelector('b').textContent = total
      jump.lastElementChild.textContent = total === 1 ? ' item' : ' items'
      lane.querySelector('.work-lane__empty').hidden = total > 0
      if (reorder) {
        group.sort((a,b) => (a.dataset.work - b.dataset.work) * (order.value === 'oldest' ? 1 : -1))
        lane.querySelector('.work-lane__items').append(...group)
      }
    }
  }
  function clear() {
    query.value = kind.value = machine.value = ''
    attention.setAttribute('aria-pressed','false')
    update()
    query.focus()
  }
  query.addEventListener('input', () => update())
  query.addEventListener('keydown',e => {
    if (e.key === 'Enter' && cards.filter(c => !c.hidden).length === 1) {
      e.preventDefault()
      cards.find(c => !c.hidden && !c.disabled)?.click()
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      query.value = ''
      update()
    }
  })
  kind.addEventListener('change',() => update())
  order.addEventListener('change',() => update(true))
  machine.addEventListener('change',e => {
    e.stopPropagation()
    update()
  })
  function jump(id) {
    const el = document.getElementById(id)
    el?.focus({preventScroll:true})
    el?.scrollIntoView({block:'start',inline:'nearest'})
  }
  // These records differ from the shared sample list. Their own inert templates
  // keep a renamed, removed or interrupted target attached to the selected card.
  function inspect(template,source) {
    const shell = root.closest('.console__shell')
    const overlay = template.content.firstElementChild.cloneNode(true)
    const controls = () => [...overlay.querySelectorAll('button:enabled,select:enabled,input:enabled,textarea:enabled,a[href],summary,[tabindex="0"]')]
      .filter(control => control.getClientRects().length)
    function close() {
      overlay.remove()
      shell.inert = false
      source.focus({preventScroll:true})
    }
    shell.inert = true
    shell.after(overlay)
    document.dispatchEvent(new CustomEvent('selected-example',{detail:overlay}))
    overlay.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        close()
      }
      if (e.key !== 'Tab') return
      const list = controls()
      const first = list[0]
      const last = list[list.length - 1]
      if (e.shiftKey && e.target === first || !e.shiftKey && e.target === last) {
        e.preventDefault()
        const next = e.shiftKey ? last : first
        next.focus()
      }
    })
    overlay.addEventListener('click',e => {
      const button = e.target.closest('button')
      if (button && (button.matches('.dialog__close') || ['Close','Cancel'].includes(button.textContent.trim()))) {
        e.stopPropagation()
        close()
      }
    })
    const initial = overlay.querySelector('.dialog__body select:enabled') || overlay.querySelector('.dialog__close')
    initial?.focus()
  }
  root.addEventListener('click',e => {
    const button = e.target.closest('button:enabled')
    if (!button) return
    e.stopPropagation()
    const data = button.dataset
    if (button === filters) return show(options.hidden)
    if (button === attention) {
      attention.setAttribute('aria-pressed',String(!press()))
      return update()
    }
    if ('clearSearch' in data) {
      query.value = ''
      update()
      query.focus()
    }
    if ('clearWork' in data) return clear()
    if (data.jump) return jump(data.jump)
    if ('createIssue' in data) return go(state === 'empty' ? 'issue/first' : 'issue')
    if ('findNew' in data || 'hideNew' in data) {
      button.closest('.work-board__notice').remove()
      if ('findNew' in data) { clear(); jump('work-35') }
      else query.focus()
      return
    }
    if (data.work) {
      const id = Number(data.work)
      const variant = document.getElementById('example-' + id)
      if (variant) return inspect(variant,button)
      try {
        // Only fixture selection and stable controls survive this illustrative round trip.
        sessionStorage.setItem(key,JSON.stringify({state,id,machine:machine.value,kind:kind.value,
          order:order.value,attention:press(),opened:!options.hidden}))
      } catch {}
      if (['first','drafts'].includes(state)) return go('detail/first')
      const draft = button.closest('[data-lane]').dataset.lane === '0'
      if (id >= 23 && id <= 34) return go((draft ? 'detail' : 'result') + '/board-' + id)
      return go(draft ? 'detail' : 'result')
    }
  })
  if (params.get('focus') === 'work') {
    try {
      const prev = JSON.parse(sessionStorage.getItem(key))
      if (prev?.state === state) {
        machine.value = prev.machine
        kind.value = prev.kind
        order.value = prev.order
        attention.setAttribute('aria-pressed',String(prev.attention))
        show(prev.opened)
        update(true)
        jump('work-' + Number(prev.id))
        sessionStorage.removeItem(key)
      }
    } catch { /* Storage is optional for the offline gallery. */ }
  }
})()
