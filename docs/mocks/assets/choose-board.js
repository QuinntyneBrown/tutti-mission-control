// Offline examples only. A sample board name follows this tab. No credentials or issue text.
(() => {
  const find = selector => document.querySelector(selector)
  const meta = name => find('[name="mock:' + name + '"]')?.content
  const id = meta('screen')
  const state = meta('state')
  const params = new URLSearchParams(location.search)
  const custom = params.get('board') === 'sample'
  const hasDraft = ['first','drafts'].includes(state) && id === 'board' || state === 'drafts' && id === 'live' || id === 'detail' && state === 'first'
  const paired = state === 'paired'
  const fresh = hasDraft || paired || custom || id === 'board' && state === 'empty' || id === 'live' && ['paired','created','empty'].includes(state)
    || ['first','issued-first','job-first'].includes(state) || id === 'boards' && state === 'selected' || id === 'workflow' && state === 'empty'
  const key = 'mission.gallery.example'
  let board = id === 'live' && state === 'empty' ? 'Personal' : 'Launch work'
  try {
    if (custom) board = sessionStorage.getItem(key)?.slice(0,100) || board
    if (id === 'login') sessionStorage.removeItem(key)
  } catch { /* The named fixture still works when storage is blocked. */ }
  const go = (screen, sample = fresh) => document.dispatchEvent(new CustomEvent('mock-go', {detail:{screen,sample}}))
  function select(name, create = false) {
    if (name === 'Home lab') return go('live',false)
    try { sessionStorage.setItem(key, name) } catch {}
    go(create ? 'live/created' : 'live/empty', true)
  }
  if (custom) {
    const trigger = find('[data-choose-board]')
    if (trigger) {
      document.querySelectorAll('[data-draft-board],[data-release-board],[data-command-board]').forEach(el => { el.textContent = board })
      trigger.title = 'Choose board · ' + board
      trigger.querySelector('bdi').textContent = board
    }
    const current = find('[data-board][aria-current]')
    if (current) {
      current.dataset.board = board
      current.querySelector('bdi').textContent = board
      for (const other of document.querySelectorAll('[data-board]')) {
        if (other !== current && other.dataset.board === board) other.remove()
      }
      const count = document.querySelectorAll('[data-board]').length
      find('[data-board-count]').textContent = count + ' of ' + count
    }
    const notice = find('.console__note')
    if (notice && state === 'created') notice.firstChild.textContent = 'Created ' + board + '. This board is private.'
  }
  if (id === 'boards') {
    const rows = [...document.querySelectorAll('[data-board]')]
    const search = find('#board-search')
    const field = find('#board-name')
    const submit = find('[form="new-board"]')
    const clear = find('[aria-label="Clear search"]')
    const duplicate = () => rows.find(row => row.dataset.board.toLowerCase() === field.value.trim().toLowerCase())
    function filter() {
      const q = search.value.trim().toLowerCase()
      for (const row of rows) {
        row.hidden = !row.dataset.board.toLowerCase().includes(q)
        const group = row.closest('.chooser__rename-row')
        if (group) group.hidden = row.hidden
      }
      const count = rows.filter(row => !row.hidden).length
      find('[data-board-count]').textContent = count + ' of ' + rows.length
      find('.chooser__list').hidden = count === 0
      find('.chooser__none').hidden = count > 0
      clear.disabled = !search.value
    }
    search?.addEventListener('input',filter)
    clear?.addEventListener('click',() => { search.value = ''; filter(); search.focus() })
    search?.addEventListener('keydown',e => {
      if (e.key === 'Escape' && search.value) {
        e.preventDefault()
        e.stopPropagation()
        clear.click()
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        const visible = rows.filter(row => !row.hidden)
        if (visible.length === 1) visible[0].click()
      }
    })
    for (const row of rows) row.addEventListener('click', () => select(row.dataset.board))
    for (const row of rows) {
      const group = row.closest('.chooser__rename-row')
      const rename = group?.querySelector('button:not([data-board])')
      rename?.addEventListener('click', () => {
        const form = document.createElement('form')
        form.className = 'chooser__rename-form'
        form.innerHTML = '<label class="field__label" for="sample-rename">Board name</label><input id="sample-rename" class="input" maxlength="100" required><p role="alert" hidden></p><div class="chooser__rename-actions"><button type="submit" class="btn btn--sm btn--primary">Save name</button><button type="button" class="btn btn--sm btn--ghost">Cancel rename</button></div>'
        const input = form.querySelector('input')
        const message = form.querySelector('[role="alert"]')
        input.value = row.dataset.board
        row.hidden = rename.hidden = true
        group.append(form)
        input.select()
        input.focus()
        const closeRename = () => {
          form.remove()
          row.hidden = rename.hidden = false
          rename.focus()
        }
        form.querySelector('[type="button"]').addEventListener('click', closeRename)
        form.addEventListener('keydown', e => {
          if (e.key !== 'Escape') return
          e.preventDefault()
          e.stopPropagation()
          closeRename()
        })
        form.addEventListener('submit', e => {
          e.preventDefault()
          const name = input.value.trim()
          const taken = rows.some(other => other !== row && other.dataset.board.toLowerCase() === name.toLowerCase())
          if (!name || taken) {
            message.hidden = false
            message.textContent = taken ? 'This board name is already in use.' : 'Enter a board name.'
            return
          }
          row.dataset.board = name
          row.querySelector('bdi').textContent = name
          rename.setAttribute('aria-label', 'Rename ' + name)
          closeRename()
        })
      })
    }
    find('[data-copy-name]')?.addEventListener('click',() => {
      field.value = search.value.trim().slice(0,100)
      clear.click()
      validate()
      field.focus()
    })
    find('[data-existing]')?.addEventListener('click', () => duplicate()?.click())
    find('[data-board-retry]')?.addEventListener('click', () => go('boards',false))
    function validate() {
      const name = field.value.trim()
      const match = duplicate()
      const message = !name ? 'Enter a board name.' : match ? 'This board name is already in use.' : ''
      find('.chooser__preview').hidden = name.length < 36
      find('.chooser__preview bdi').textContent = name
      find('#board-count').textContent = field.value.length + ' / 100'
      find('#board-message').textContent = message
      find('#board-message').hidden = !message
      find('.chooser__validation').hidden = !message
      field.setAttribute('aria-invalid', String(!!message))
      find('[data-existing]').hidden = !match
      if (match) find('[data-existing]').textContent = 'Open ' + match.dataset.board
      submit.disabled = !!message
      find('#new-board .alert')?.remove()
      if (state === 'failed') submit.textContent = 'Create board'
      find('#board-help').textContent = field.value.length === 100 ? 'Name limit reached. Shorten the name to add more.' :
        field.value !== name && name ? 'Leading and trailing spaces will be removed.' : 'Opens in Live. Machines and work stay on their original board.'
    }
    field?.addEventListener('input',validate)
    find('#new-board')?.addEventListener('submit',e => {
      e.preventDefault()
      if (submit.disabled || !field.value.trim() || duplicate()) return
      submit.disabled = true
      submit.setAttribute('aria-busy','true')
      submit.textContent = 'Creating…'
      field.disabled = true
      select(field.value.trim(), true)
    })
  }
  const back = id === 'boards' && state === 'empty' ? 'live/unselected' :
    id === 'detail' && state === 'first' ? 'board/drafts' :
    paired && id === 'machines' ? 'live/paired' :
    fresh && id !== 'live' && id !== 'board' ? (id === 'issue' ? 'board/empty' : 'live/empty') : ''
  if (back) document.body.dataset.back = back
  const origin = params.get('from')
  if (id === 'boards' && /^(board|live)(\/[a-z-]+)?$/.test(origin || '')) document.body.dataset.back = origin
  if (!find('[role="dialog"]') && params.get('focus') === 'chooser') find('[data-choose-board]')?.focus()
  document.addEventListener('click', e => {
    const trigger = e.target.closest('button:enabled')
    if (!trigger) return
    const label = (trigger.getAttribute('aria-label') || trigger.title || trigger.textContent).trim()
    if (trigger.matches('[form="new-board"],[data-board],[data-board-retry],[data-existing],[data-copy-name]')) {
      e.stopImmediatePropagation()
      return
    }
    let target = trigger.matches('[data-choose-board]') ? (state === 'unselected' ? 'boards/empty' : fresh ? 'boards/selected' : 'boards') :
      ({'Retry board':'live/empty','Choose another board':'boards','Choose a board':'boards/empty'})[label]
    if (fresh) {
      if (hasDraft && ['Board','Open Board','Live'].includes(label)) target = label === 'Live' ? 'live/drafts' : 'board/drafts'
      if (hasDraft && trigger.closest('.console__row')) target = 'detail/first'
      if (paired && ['Machines','Manage machines'].includes(label)) target = 'machines/paired'
      if (label === 'Complete pairing') target = 'machines/paired'
      if (label === 'Dismiss') {
        e.stopImmediatePropagation()
        trigger.closest('.console__note')?.remove()
        return
      }
      target ||= ({Live:'live/empty', Board:'board/empty','Open Board':'board/empty',
        'New issue':'issue/first','New job':'job/first','Pair machine':'pair/first',
        'Manage machines':'machines/first', Machines:'machines/first','Run workflow':'workflow/empty',
        'Save to Backlog':'board/first'})[label]
      if (back && (['Cancel','Close'].includes(label) || trigger.matches('.dialog__close'))) target = back
    }
    if (target) {
      e.stopImmediatePropagation()
      if (fresh && !custom) {
        try { sessionStorage.setItem(key, board) } catch {}
      }
      go(target)
    }
  })
})()
