// Offline job walkthrough. Never put the prompt in a URL or browser storage.
(() => {
  const find = selector => document.querySelector(selector)
  const screen = find('[name="mock:screen"]').content
  const state = find('[name="mock:state"]').content
  const go = (screen, command = false) => document.dispatchEvent(new CustomEvent('mock-go',{detail:{screen,command}}))
  const key = 'mission.gallery.command'
  const params = new URLSearchParams(location.search)
  const request = find('#job-request')
  const machines = {'MC-07':'Studio','MC-12':'Air','MC-18':'Mini','MC-24':'Pro'}
  const route = {'MC-07':'studio','MC-12':'air','MC-18':'mini','MC-24':'pro'}
  if (!request) {
    const first = state === 'job-first'
    const another = state === 'job-another'
    const id = another ? 36 : 35
    const suffix = another ? '-another' : first ? '-first' : state === 'job-mini' ? '-mini' : ''
    let active
    try { if (params.get('command') === '1') active = JSON.parse(sessionStorage.getItem(key)) } catch {}
    if (active) {
      const name = machines[active.target]
      const label = name ? name + ' · ' + active.target : 'Any eligible'
      const policy = find('[data-command-policy]')
      if (policy) policy.textContent = active.share ? 'Requested · Local policy applies' : 'Off'
      const pin = find('[data-command-pin]')
      if (pin) pin.textContent = label
      const task = find('[data-work="' + id + '"]')
      if (task) {
        task.querySelector('.work-card__assign .mono').textContent = label
        task.dataset.target = active.target
        task.dataset.search = task.textContent.toLowerCase()
      }
      if (screen === 'live') {
        for (const el of document.querySelectorAll('[data-release-machine]')) {
          el.hidden = active.target ? active.target !== el.dataset.releaseMachine : el.dataset.eligible !== 'true'
        }
        const target = find('.console__row[aria-pressed="true"] .text-caption .mono')
        if (target) target.textContent = label
        const info = find('.console__tile .empty__text')
        if (info) info.textContent = 'Run #' + id + ' · ' + label + '. No job observations yet.'
        const note = find('[data-claim-note]')
        if (note) note.textContent = name ? 'Assigned target · Waiting for its claim.' : 'No claim yet. An eligible machine must accept this work.'
        for (const item of document.querySelectorAll('.console__row .console__grow')) {
          if (item.textContent.startsWith('Ready · ')) item.lastElementChild.textContent = '#' + id + ' · ' + label
        }
      }
    }
    const board = 'board/job' + suffix
    const live = 'live/job' + suffix
    const inspect = e => { e.stopPropagation(); go('result/job' + suffix,true) }
    find('[data-work="' + id + '"]')?.addEventListener('click',inspect)
    if (screen === 'receipt' || screen === 'result') {
      document.body.dataset.back = live
      document.addEventListener('keydown',e => {
        if (e.key === 'Escape') { e.stopImmediatePropagation(); go(live,true) }
      })
    }
    document.addEventListener('click',e => {
      const b = e.target.closest('button:enabled')
      if (!b) return
      const action = (b.getAttribute('aria-label') || b.textContent).trim()
      if (b.title === 'New job' && !first) {
        e.stopImmediatePropagation()
        go('job/another')
        return
      }
      const destination = b.hasAttribute('data-job-board') || action === 'Board' ? board :
        ['Live','Follow run','Close'].includes(action) ? live : ''
      if (destination) {
        e.stopImmediatePropagation()
        go(destination,true)
      } else if (b.closest('main') && (action === 'Open timeline' || action.includes('#'+id))) {
        e.stopImmediatePropagation()
        inspect(e)
      }
    })
    return
  }
  const text = find('#job-prompt')
  const assignment = find('#command-target')
  const sharing = find('#answer-share')
  const run = find('[data-run-job]')
  const show = find('[data-review-job]')
  const close = find('[data-cancel-job]')
  const retry = find('[data-retry-job]')
  const restore = find('[data-restore-job]')
  const inspect = find('[data-inspect-job]')
  const remove = find('[data-discard-job]')
  const keep = find('[data-keep-job]')
  const details = find('.command__notice')
  const dialog = request.closest('[role=dialog]')
  const original = request.dataset.original === 'true'
  const initial = 'Verify interface behavior\nTest the keyboard path and summarize the result.'
  const choices = [...assignment.options]
  const eligible = choices.filter(o => o.value && !o.disabled)
  const conflict = !inspect.hidden
  const frozen = text.disabled
  const back = () => go(state === 'first' ? 'live/empty' : state === 'another' ? 'board/job' : 'live')
  let previous
  let checked = false
  let offline = state === 'disconnected'
  let failed = state === 'failed'
  function title() { return text.value.trim().split(/\r?\n|\r/)[0].trim() }
  function feedback() {
    const selected = assignment.selectedOptions[0]
    const pin = assignment.value
    const invalid = !!pin && !eligible.includes(selected)
    const wait = pin ? selected.dataset.health !== 'Online' : !eligible.some(o => o.dataset.health === 'Online')
    const reason = invalid ? pin === 'foreign' ? 'Choose a machine on this board.' :
      selected.dataset.health ? 'This target does not allow prompts. Choose another machine.' :
      'This machine is no longer paired. Choose a current target.' :
      selected.dataset.health === 'Offline' ? 'Ready work will wait for ' + selected.dataset.name + '. Other machines cannot take this job.' :
      selected.dataset.health === 'API unavailable' ? 'The connector is online. Local Tutti is unavailable. This pin can leave the job waiting.' :
      pin ? 'Only ' + selected.dataset.name + ' can claim this prompt. Online status does not guarantee capacity.' :
      !eligible.length ? 'The job will wait for a prompt-enabled machine. No work can start yet.' :
      wait ? 'No eligible machine is online. The first compatible connector to return may claim this job.' :
      'Any eligible machine may claim this job. The first successful claim wins.'
    assignment.setAttribute('aria-invalid', String(invalid))
    find('#command-target-note').dataset.tone = invalid ? 'danger' : wait ? 'warning' : 'info'
    find('#command-target-note span').textContent = reason
    find('[data-command-any]').hidden = !pin
    for (const row of document.querySelectorAll('[data-command-machine]')) {
      row.setAttribute('aria-pressed',String(pin === row.dataset.commandMachine))
    }
    return invalid
  }
  function update() {
    const name = title()
    const invalid = feedback()
    const blank = !name && (checked || !!text.value)
    const changed = original && (text.value !== initial || assignment.value !== '' || sharing.checked)
    text.setAttribute('aria-invalid',String(blank))
    find('#job-error').hidden = !blank
    find('[data-job-heading]').textContent = name
    find('.command__title').hidden = !name
    find('#job-review pre').textContent = text.value
    show.disabled = !name || request.getAttribute('aria-busy') === 'true'
    find('#answer-note span').textContent = sharing.checked ?
      'Request only the explicit answer. Local policy can still block sharing.' :
      'Answer stays local. The board gets status and job references.'
    if (original && !conflict) {
      details.querySelector('span').textContent = changed ? 'The request changed. Restore all original values before retrying.' :
        'Original request restored. A retry reuses the same ID.'
      find('.command__changes').hidden = !changed
      find('[data-diff="prompt"]').hidden = text.value === initial
      find('[data-diff="pin"]').hidden = !assignment.value
      find('[data-diff="share"]').hidden = !sharing.checked
    }
    run.disabled = frozen || offline || changed || !name || invalid
    run.hidden = request.hidden || changed || offline || conflict
    restore.hidden = request.hidden || !changed || conflict
    inspect.hidden = request.hidden || !conflict
    retry.hidden = request.hidden || !offline
  }
  function confirm(value) {
    if (value) previous = document.activeElement
    request.hidden = close.hidden = value
    find('#modal-title').textContent = value ? 'Discard this prompt?' : 'New job'
    find('.command__confirm bdi').textContent = title() || 'Untitled prompt'
    find('.command__confirm').hidden = keep.hidden = remove.hidden = !value
    update()
    if (value) keep.focus()
    else (previous?.getClientRects().length ? previous : text).focus()
  }
  function cancel() {
    if (request.hidden) return confirm(false)
    if (original || frozen || !(text.value || assignment.value || sharing.checked)) return back()
    confirm(true)
  }
  function edit() {
    if (failed) {
      failed = false
      details.hidden = true
      run.textContent = 'Run'
    }
    update()
  }
  request.addEventListener('input',e => {
    if (e.target === text) checked = true
    edit()
  })
  request.addEventListener('submit',e => {
    e.preventDefault()
    if (run.disabled || run.hidden || request.hidden || request.getAttribute('aria-busy') === 'true') return
    run.disabled = true
    run.textContent = 'Sending…'
    request.setAttribute('aria-busy','true')
    const target = assignment.value
    const share = sharing.checked
    const variant = state === 'another' ? 'another' : state === 'first' ? 'first' : original ? 'recovered' : route[target] ||
      (['offline','no-prompts'].includes(state) ? 'waiting' : share ? 'shared' : '')
    try { sessionStorage.setItem(key,JSON.stringify({target,share})) } catch {}
    go('receipt/job' + (variant ? '-' + variant : ''),true)
  })
  dialog.addEventListener('keydown',e => {
    if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); cancel() }
  })
  dialog.addEventListener('click',e => {
    const button = e.target.closest('button:enabled')
    if (!button) return
    e.stopPropagation()
    if (button === close || button.matches('.dialog__close')) return cancel()
    if (button === keep) return confirm(false)
    if (button === remove) return back()
    if (button === inspect) return go('board/job')
    if (button.hasAttribute('data-command-machine') || button.hasAttribute('data-command-any')) {
      assignment.value = button.dataset.commandMachine || ''
      edit()
      assignment.focus()
    }
    if (button === show) {
      const preview = find('#job-review')
      preview.hidden = !preview.hidden
      show.setAttribute('aria-expanded',String(!preview.hidden))
      show.lastChild.textContent = preview.hidden ? 'Review prompt' : 'Hide prompt review'
      if (!preview.hidden) preview.scrollIntoView({block:'nearest'})
    }
    if (button === restore) {
      text.value = initial
      assignment.value = ''
      sharing.checked = false
      update()
      text.focus()
    }
    if (button === retry) {
      offline = false
      details.setAttribute('role','status')
      details.querySelector('span').textContent = 'Connected. Check your choices and select Run.'
      update()
      text.focus()
    }
  })
})()
