// Only the fixture ID, sample pin and checkbox choice follow this local walkthrough.
(() => {
  const find = selector => document.querySelector(selector)
  const screen = find('[name="mock:screen"]').content
  const state = find('[name="mock:state"]').content
  const params = new URLSearchParams(location.search)
  const key = 'mission.gallery.release'
  const go = (screen, issued = false) => document.dispatchEvent(new CustomEvent('mock-go',{detail:{screen,issued}}))
  const machine = {'MC-07':'Studio','MC-12':'Air','MC-18':'Mini','MC-24':'Pro'}
  const label = pin => !pin ? 'Any eligible' : machine[pin] ? machine[pin] + ' · ' + pin : 'Removed · ' + pin
  let current = null
  if (params.get('issued') === '1') {
    try { current = JSON.parse(sessionStorage.getItem(key)) } catch {}
  }
  if (current && ![24,25,35].includes(current.id)) current = null
  const receipt = find('[data-release-number]')
  if (receipt || state.startsWith('issued')) {
    const first = state === 'issued-first'
    const id = receipt ? Number(receipt.dataset.releaseNumber) :
      first || state === 'issued-35' ? 35 : ['issued-24','issued-offline'].includes(state) ? 24 : 25
    const active = current?.id === id ? current : null
    const suffix = first ? '-first' : state === 'issued-offline' ? '-offline' : id === 25 ? '' : '-' + id
    const board = 'board/issued' + suffix
    const live = 'live/issued' + suffix
    const reason = pin => first ? 'Waiting for a prompt-enabled machine.' : pin === 'MC-18' ?
      'Offline. Work will wait for Mini.' : pin === 'MC-24' ? 'Waiting for local Tutti.' :
      pin && !machine[pin] ? 'The saved pin is unavailable.' : 'Waiting for a claim.'
    if (active) {
      const card = find('[data-work="' + id + '"]')
      if (card) {
        const target = card.querySelector('.work-card__assign .mono')
        target.textContent = label(active.pin)
        card.dataset.target = active.pin
        card.dataset.search = card.textContent.toLowerCase()
        card.querySelector('.work-card__reason').textContent = reason(active.pin)
      }
      if (receipt) {
        find('[data-released-target]').textContent = label(active.pin)
        find('[data-released-policy]').textContent = active.share ? 'Requested · Local policy applies' : 'Off'
        find('[data-released-reason]').textContent = reason(active.pin)
        const report = receipt.querySelector('li span')
        if (report) report.textContent = 'Ready · ' + reason(active.pin)
      } else if (screen === 'live') {
        const info = find('.console__tile .empty__text')
        if (info) info.textContent = 'Run #' + id + ' · ' + label(active.pin) + '. No job observations yet.'
        const selected = find('.console__row[aria-pressed="true"] .text-caption .mono')
        if (selected) selected.textContent = label(active.pin)
        const note = find('[data-claim-note]')
        if (note) note.textContent = active.pin ? 'Assigned target · Waiting for its claim.' : 'No claim yet. An eligible machine must accept this work.'
        for (const row of document.querySelectorAll('[data-release-machine]')) {
          row.hidden = active.pin ? row.dataset.releaseMachine !== active.pin : row.dataset.eligible !== 'true'
        }
        for (const row of document.querySelectorAll('.console__row .console__grow')) {
          if (!row.textContent.startsWith('Ready · ')) continue
          row.firstElementChild.textContent = 'Ready · ' + reason(active.pin)
          row.lastElementChild.textContent = '#' + id + ' · ' + label(active.pin)
        }
      }
    }
    if (receipt) {
      const close = e => { e.stopImmediatePropagation(); go(board,true) }
      find('[data-release-board-action]').addEventListener('click',close)
      find('.dialog__close').addEventListener('click',close)
      document.addEventListener('keydown',e => { if (e.key === 'Escape') close(e) })
      find('[data-follow-release]').addEventListener('click',e => { e.stopPropagation(); go(live,true) })
    } else {
      const inspect = e => { e.stopPropagation(); go('receipt/issued'+suffix,true) }
      find('[data-work="' + id + '"]')?.addEventListener('click',inspect)
      for (const button of document.querySelectorAll('main .console__row')) {
        if (button.textContent.includes('#' + id)) button.addEventListener('click',inspect)
      }
      document.addEventListener('click', e => {
        const button = e.target.closest('button:enabled')
        if (!button) return
        const action = button.textContent.trim()
        if (action === 'Open timeline') inspect(e)
        if (action === 'Board' || action === 'Live') {
          e.stopImmediatePropagation()
          go(action === 'Board' ? board : live, true)
        }
      })
    }
  }
  function attach(panel) {
    if (!panel || !panel.querySelector('#release-target')) return
    const node = selector => panel.querySelector(selector)
    const dialog = panel.closest('[role=dialog]')
    let phase = panel.dataset.phase
    const saved = panel.dataset.saved
    const share = node('#release-share')
    const target = node('#release-target')
    const confirm = dialog.querySelector('[data-confirm-release]')
    const restore = node('[data-restore-release]')
    const number = Number(node('[data-issue-id]').textContent.replace('#',''))
    const opts = [...target.options]
    const permitted = opts.filter(o => o.dataset.prompts === 'true')
    const status = node('.release__feedback')
    function update() {
      const selected = target.selectedOptions[0]
      const option = target.value
      const changed = option !== saved
      const invalid = !!option && changed && selected.dataset.prompts !== 'true'
      const available = option ? selected.dataset.health === 'Online' && permitted.includes(selected) :
        permitted.some(o => o.dataset.health === 'Online')
      const text = invalid ? 'This target is unavailable. The saved assignment is unchanged.' :
        !option ? available ? 'Any eligible machine on this board may claim the prompt.' :
        'Ready work will wait for a prompt-enabled machine. Nothing can start yet.' :
        !selected.dataset.health ? 'This saved identity was removed. Keeping the pin leaves the issue waiting.' :
        !permitted.includes(selected) ? 'Prompt permission is off. The saved pin can wait or you can choose a different target.' :
        selected.dataset.health === 'Offline' ? 'Offline. Ready work will wait for ' + selected.textContent.split(' · ')[0] + '. Other machines cannot claim it.' :
        selected.dataset.health === 'Unreachable' ? 'The connector is online, but local Tutti is unavailable. Work can wait on this target.' :
        'Only ' + selected.textContent.split(' · ')[0] + ' can claim this prompt after release.'
      target.setAttribute('aria-invalid',String(invalid))
      restore.hidden = node('.release__change').hidden = !changed
      node('#release-hint').dataset.alert = invalid ? 'invalid' : available ? 'none' : 'wait'
      node('#release-hint span').textContent = text
      confirm.disabled = invalid
      if (phase === 'Release · failed') {
        phase = ''
        confirm.textContent = 'Move to Ready'
        status.hidden = true
      }
    }
    target.addEventListener('change',update)
    share.addEventListener('change', () => {
      node('#release-policy span').textContent = share.checked ?
        'Only an explicit text answer, up to 4,096 UTF-16 code units, can be shared if local policy allows. Logs, files and transcripts stay local.' :
        'Only status and job references return to this board. Answer text stays on the machine.'
    })
    restore.addEventListener('click', e => {
      e.stopPropagation()
      target.value = saved
      update()
      target.focus()
    })
    confirm.addEventListener('click', e => {
      e.stopPropagation()
      if (confirm.disabled) return
      if (phase === 'Release · disconnected') {
        phase = ''
        status.textContent = 'Connected. Review your choices before moving the issue.'
        status.setAttribute('role','status')
        confirm.textContent = 'Move to Ready'
        target.disabled = share.disabled = restore.disabled = false
        target.focus()
        return
      }
      if (phase === 'Release · already released') return go('board/issued')
      if (['Release · board refresh','Release · check status'].includes(phase)) return go('board')
      const pin = target.value
      confirm.disabled = true
      confirm.setAttribute('aria-busy','true')
      confirm.textContent = 'Moving…'
      const first = state === 'first'
      const suffix = first ? '-first' : number === 24 && pin === 'MC-18' ? '-offline' : number === 25 ? '' : '-' + number
      try { sessionStorage.setItem(key,JSON.stringify({id:number,pin,share:share.checked})) } catch {}
      go('receipt/issued' + suffix,true)
    })
    if (state.startsWith('saved')) document.body.dataset.back = state === 'saved' ? 'issue/success' : 'board/' + state
  }
  attach(find('article.release'))
  document.addEventListener('selected-example',e => attach(e.detail.querySelector('article.release')))
})()
