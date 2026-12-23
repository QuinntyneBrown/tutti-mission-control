// Drafts in this gallery never leave the page. Saving opens a fixed fictional example.
(() => {
  const find = selector => document.querySelector(selector)
  const state = find('[name="mock:state"]').content
  const go = screen => document.dispatchEvent(new CustomEvent('mock-go',{detail:{screen}}))
  const form = find('#draft')
  if (!form) {
    const review = find('[data-saved-issue]')
    if (!review) return
    const inspect = e => {
      e.stopImmediatePropagation()
      go('detail/' + (state === 'success' ? 'saved' : state))
    }
    review.addEventListener('click',inspect)
    find('[data-work="35"]')?.addEventListener('click',inspect)
    review.closest('.console__note')?.querySelector('.btn--ghost')?.addEventListener('click',e => {
      e.stopImmediatePropagation()
      review.closest('.console__note').remove()
      find('[data-work="35"]')?.focus()
    })
    return
  }
  const dialog = form.closest('[role="dialog"]')
  const title = find('#draft-title')
  const text = find('#draft-description')
  const target = find('#draft-target')
  const submit = find('[form="draft"]')
  const cancel = find('[data-cancel-issue]')
  const keep = find('[data-keep-issue]')
  const remove = find('[data-discard-issue]')
  const check = find('[data-recheck-issue]')
  const inspect = find('[data-check-saved]')
  const preview = find('[data-show-issue]')
  const allowed = [...target.options].some(o => !!o.value && o.dataset.prompts === 'true')
  const busy = state === 'busy'
  let matched = state === 'matched'
  let lost = state === 'uncertain' || matched
  let offline = state === 'disconnected'
  let failed = state === 'failed'
  let checked = ['invalid','missing-title','missing-description'].includes(state)
  let focus
  const touched = new Set()
  const feedback = find('.draft__feedback')
  const errors = find('.draft__errors')
  const back = () => go(state === 'first' ? 'board/empty' : 'board')
  function assign() {
    const opt = target.selectedOptions[0]
    const invalid = !!target.value && opt.dataset.prompts !== 'true'
    target.setAttribute('aria-invalid',String(invalid))
    const message = find('#draft-assignment')
    message.className = invalid ? 'field__error' : 'draft__hint'
    message.textContent = invalid ? (opt.dataset.health ? 'This machine no longer allows prompts. Choose another assignment.' :
      'This pairing was removed. Choose another assignment.') :
      opt.dataset.health === 'Offline' ? 'Offline. You can save now. After release, work will wait for this machine.' :
      opt.dataset.health === 'Unreachable' ? 'The connector is online. Its local Tutti is unreachable. Saving is still available.' :
      target.value ? 'Only this machine can claim the issue after release.' :
      target.options.length === 1 ? 'No machines paired. You can save a private issue now and pair later.' :
      !allowed ? 'No machine allows prompts. You can still save an unassigned issue.' :
      'Any machine that allows prompts can claim this issue after release.'
    find('[data-reset-issue]').hidden = !invalid
    return invalid
  }
  function validate() {
    const name = title.value.trim()
    const detail = text.value.trim()
    const badTitle = !name && !!(checked || touched.has(title) || title.value)
    const badText = !detail && !!(checked || touched.has(text) || text.value)
    const badPin = assign()
    title.setAttribute('aria-invalid', String(badTitle))
    text.setAttribute('aria-invalid', String(badText))
    find('#draft-title-error').hidden = !badTitle
    find('#draft-text-error').hidden = !badText
    errors.hidden = !(badTitle || badText || badPin)
    errors.querySelector('[href="#draft-title"]').hidden = !badTitle
    errors.querySelector('[href="#draft-description"]').hidden = !badText
    errors.querySelector('[href="#draft-target"]').hidden = !badPin
    find('#draft-trim').hidden = !name || name === title.value
    find('#draft-duplicate').hidden = lost || ![...document.querySelectorAll('[data-lane="0"] .work-card__name')]
      .some(el => el.textContent.toLowerCase() === name.toLowerCase())
    preview.disabled = !name || !detail || busy
    find('#draft-preview bdi').textContent = name || 'Untitled issue'
    find('#draft-preview pre').textContent = text.value
    find('#draft-preview .mono').textContent = target.selectedOptions[0].textContent.split(' · ').slice(0,2).join(' · ')
    submit.disabled = !name || !detail || badPin || busy || offline || lost
    find('[data-shortcut]').hidden = submit.disabled
  }
  function edit(el) {
    touched.add(el)
    if (matched) {
      matched = false
      inspect.textContent = 'Inspect Backlog'
      feedback.textContent = 'Save unconfirmed. Check Backlog for this title before creating another issue.'
    }
    if (failed) {
      failed = false
      feedback.hidden = true
      submit.textContent = 'Save to Backlog'
    }
    validate()
  }
  function confirmDiscard(value) {
    if (value) focus = document.activeElement
    find('#modal-title').textContent = value ? 'Discard this draft?' : 'New issue'
    find('.draft__confirm strong bdi').textContent = title.value.trim() || 'Untitled issue'
    form.hidden = cancel.hidden = value
    find('.draft__confirm').hidden = keep.hidden = remove.hidden = !value
    submit.hidden = value || lost || offline
    inspect.hidden = value || !lost
    check.hidden = value || !offline
    if (value) keep.focus()
    else (focus?.getClientRects().length ? focus : title).focus()
  }
  function close() {
    if (form.hidden) return confirmDiscard(false)
    if (busy || !(title.value || text.value || target.value)) return back()
    confirmDiscard(true)
  }
  function attempt() {
    if (busy || form.hidden || submit.getAttribute('aria-busy') === 'true') return
    checked = true
    validate()
    if (submit.disabled) {
      form.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    submit.disabled = true
    submit.textContent = 'Saving…'
    submit.setAttribute('aria-busy','true')
    const pins = {'MC-07':'studio','MC-12':'air','MC-18':'mini','MC-24':'pro'}
    go(state === 'first' ? 'board/first' : pins[target.value] ? 'board/saved-' + pins[target.value] : 'issue/success')
  }
  form.addEventListener('submit',e => { e.preventDefault(); attempt() })
  form.addEventListener('input',e => edit(e.target))
  dialog.addEventListener('keydown',e => {
    if (e.isComposing) return
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      close()
    }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target.closest('#draft')) {
      e.preventDefault()
      attempt()
    } else if (e.key === 'Enter' && e.target === title) {
      e.preventDefault()
      edit(title)
      if (title.value.trim()) text.focus()
    }
  })
  dialog.addEventListener('click',e => {
    const button = e.target.closest('button:enabled')
    if (!button) return
    e.stopPropagation()
    if (button === cancel || button.matches('.dialog__close')) return close()
    if (button === keep) return confirmDiscard(false)
    if (button === remove) return back()
    if (button === inspect) {
      if (matched) return go('issue/success')
      matched = title.value.trim() === 'Verify the release checklist' &&
        text.value === 'Check all release tasks before publishing.' && !target.value
      lost = matched
      feedback.classList.remove('alert--danger')
      feedback.setAttribute('role','status')
      feedback.textContent = matched ? 'Found #35 with this title, description and assignment. No second draft was created.' :
        'No exact match in Backlog. Review the draft before choosing Save to Backlog.'
      inspect.textContent = 'Show saved issue'
      inspect.hidden = !matched
      submit.hidden = matched
      validate()
      feedback.focus()
    }
    if (button === check) {
      offline = false
      feedback.classList.remove('alert--danger')
      feedback.setAttribute('role','status')
      feedback.textContent = 'Connected. Review the draft and choose Save to Backlog.'
      check.hidden = true
      submit.hidden = false
      validate()
      title.focus()
    }
    if (button.hasAttribute('data-reset-issue')) {
      target.value = ''
      edit(target)
      target.focus()
    }
    if (button === preview) {
      const open = find('#draft-preview').hidden
      find('#draft-preview').hidden = !open
      preview.setAttribute('aria-expanded',String(open))
      preview.lastChild.textContent = open ? 'Hide preview' : 'Preview issue'
      if (open) find('#draft-preview').scrollIntoView({block:'nearest'})
    }
  })
})()
