// Static navigation only. No submissions, polling or production storage.
(() => {
  const root = document.documentElement
  const params = new URLSearchParams(location.search)
  const get = (name) => document.querySelector('meta[name="mock:' + name + '"]')?.content
  const id = get('screen')
  const state = get('state')
  const dialog = document.querySelector('[role=dialog]')
  const back = document.body.dataset.back
  const local = ['local','local-offline','local-retry'].includes(state) || state === 'factory-local' || params.get('local') === '1'
  if (local) document.querySelector('.console [title="Sign out"]')?.remove()
  const pages = ['live', 'board', 'review', 'login']
  const url = (key) => {
    const [screen, variant = 'default'] = key.split('/')
    const folder = pages.includes(screen) ? 'pages' : ['feedback', 'connection', 'layout-feedback'].includes(screen) ? 'notifications' : 'dialogs'
    return '../../' + folder + '/' + screen + '/' + variant + '.html'
  }
  function navigate(path) {
    const next = new URL(path, location.href)
    next.searchParams.set('theme', root.dataset.theme)
    if (root.dataset.chrome === 'off') next.searchParams.set('chrome', '0')
    location.href = next.href
  }
  function theme(value) {
    root.dataset.theme = value
    const app = document.querySelector('.console')
    if (app) app.dataset.theme = value
    document.querySelectorAll('[data-theme-toggle]').forEach(b => {
      b.setAttribute('aria-label', 'Switch to ' + (value === 'dark' ? 'light' : 'dark') + ' theme')
      if (b.closest('.console')) {
        b.title = value === 'dark' ? 'Light theme' : 'Dark theme'
        b.innerHTML = document.getElementById('icon-' + value).innerHTML
      }
      else b.textContent = value === 'dark' ? 'Light' : 'Dark'
    })
    document.querySelectorAll('.preview iframe').forEach(frame => {
      const src = new URL(frame.src)
      src.searchParams.set('theme', value)
      src.searchParams.set('chrome', '0')
      frame.src = src.href
    })
  }
  root.dataset.chrome = params.get('chrome') === '0' ? 'off' : 'on'
  const toolbar = document.querySelector('.mock-bar')
  if (toolbar && root.dataset.chrome === 'on') {
    const fitToolbar = () => root.style.setProperty('--mock-bar-height', toolbar.offsetHeight + 'px')
    fitToolbar()
    new ResizeObserver(fitToolbar).observe(toolbar)
  }
  theme(params.get('theme') === 'light' ? 'light' : 'dark')
  const toggle = () => theme(root.dataset.theme === 'dark' ? 'light' : 'dark')
  const go = (key, sample = params.get('board') === 'sample', issued = false, command = false) => {
    if (!/^[a-z-]+(\/[a-z0-9-]+)?$/.test(key)) return
    const path = new URL(url(key), location.href)
    if (id === 'live' && key === 'live' && !document.querySelector('[aria-label="Machine filter"]')?.value) path.searchParams.set('allMachines','1')
    if (id === 'live' && key.split('/')[0] === 'review') {
      path.searchParams.set('fromLive',state)
      // A hidden tile keeps its saved presentation when the owner enters Review.
      const table = document.querySelector('[data-kind="Job counts"] [data-count-view=table]')
      const events = document.querySelector('[data-event-log]')
      if (table) path.searchParams.set('liveTable', table.getAttribute('aria-pressed') === 'true' ? '1' : '0')
      if (events) path.searchParams.set('liveFaults', events.dataset.faults === 'true' ? '1' : '0')
      const machine = document.querySelector('[aria-label="Machine filter"]')?.value
      const run = document.querySelector('[data-run-row][aria-pressed="true"]')?.dataset.runRow
      if (/^MC-(07|12|18|24)$/.test(machine)) path.searchParams.set('liveMachine',machine)
      if (/^(23|2[6-9]|3[0-4])$/.test(run)) path.searchParams.set('liveRun',run)
      const range = document.querySelector('[aria-label="Trailing range"]')?.value
      if (['300','900','1800'].includes(range)) path.searchParams.set('liveRange',range)
    }
    if (id === 'review' && key.split('/')[0] === 'live') {
      path.searchParams.set('focus','review')
      for (const name of ['liveRange','liveRun','liveTable','liveFaults']) if (params.get(name)) path.searchParams.set(name,params.get(name))
    }
    if (key === 'board/paused' && ['live','connection'].includes(id)) path.searchParams.set('previous',id + '/' + state)
    if (id === 'board' && ['detail','result'].includes(key.split('/')[0])) path.searchParams.set('from','board/' + state)
    if (['detail','result'].includes(id) && key.startsWith('board/')) path.searchParams.set('focus','work')
    if (key.split('/')[0] === 'boards' && ['live','board'].includes(id)) path.searchParams.set('from',id + '/' + state)
    if (id === 'boards' && ['live','board'].includes(key.split('/')[0])) path.searchParams.set('focus','chooser')
    if (local && !key.startsWith('login')) path.searchParams.set('local', '1')
    if (command) path.searchParams.set('command','1')
    if (issued) path.searchParams.set('issued','1')
    if (sample && !key.startsWith('login')) path.searchParams.set('board','sample')
    if (key.startsWith('login')) {
      try {
        sessionStorage.removeItem('mission.gallery.example')
        sessionStorage.removeItem('mission.gallery.board')
        sessionStorage.removeItem('mission.gallery.release')
        sessionStorage.removeItem('mission.gallery.command')
      } catch {}
    }
    navigate(path.href)
  }
  document.addEventListener('mock-go', e => go(e.detail.screen,e.detail.sample,e.detail.issued,e.detail.command))
  document.addEventListener('sample-access', () => go('live'))
  document.addEventListener('change', e => {
    const el = e.target
    if (el.matches('[data-states]')) return navigate(el.value)
    const label = el.getAttribute('aria-label') || ''
    if (label === 'Factory source') return go(el.value === 'MC-12' ? 'live/factory-air' : 'live/factory')
    if (label === 'Playback direction') go(el.value === '-1' ? 'review/reverse' : 'review/playing')
    if (label === 'Playhead' || label === 'Review time (UTC)') go('review/stale')
    if (label === 'Machine filter') go(id === 'board' ? 'board/selected' : id === 'review' ? 'interval' : 'live/machine')
    if (label.startsWith('Size of')) go('layout/resized')
    if (el.closest('.console__play') && el.type === 'checkbox') go('review/continuous')
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && dialog?.isConnected) return go(document.body.dataset.back || back)
    if (e.key === 'Escape' && state === 'maximized') return go(id)
    if (dialog?.isConnected && e.key === 'Tab') {
      const list = [...dialog.querySelectorAll('button:enabled, input:enabled, select:enabled, textarea:enabled, a[href], summary, [tabindex="0"]')].filter(el => el.getClientRects().length)
      if (document.activeElement === list[e.shiftKey ? 0 : list.length - 1]) {
        e.preventDefault()
        list[e.shiftKey ? list.length - 1 : 0].focus()
      }
    }
    if (!e.target.matches('input,textarea,select') && e.key === 't' && !e.ctrlKey && !e.metaKey) toggle()
  })
  document.addEventListener('click', e => {
    const link = e.target.closest('.mock-bar a,.states a')
    if (link) { e.preventDefault(); navigate(link.href); return }
    const btn = e.target.closest('button')
    if (!btn || btn.disabled) return
    if (btn.hasAttribute('data-theme-toggle')) return toggle()
    const label = (btn.getAttribute('aria-label') || btn.title || btn.textContent).trim()
    if (btn.dataset.accessAction) {
      if (label === 'Retry connection') {
        btn.textContent = 'Checking access…'
        btn.disabled = true
        btn.setAttribute('aria-busy', 'true')
        setTimeout(() => go('login'), 500)
        return
      }
      return go(label.includes('out') ? 'login/signed-out' : 'login')
    }
    if (btn.matches('.dialog__close') || ['Close','Cancel','Dismiss'].includes(label)) return go(document.body.dataset.back || back)
    if (btn.closest('.activity') && !['Retry','Open Live'].includes(label)) return
    if (btn.closest('.activity') && label === 'Retry') return go('live/factory')
    const review = id === 'review'
    const targets = {
      'Factory':state === 'local' ? 'live/factory-local' : 'live/factory','Open Live':'live',
      'Live':state === 'factory-local' ? 'live/local' : 'live','Board':state === 'factory-local' ? 'board/local' : 'board','Review':'review','New job':'job','New issue':'issue',
      'Home lab':'boards','Personal':'boards','New board':'boards','Machines':'machines','Manage':'machines',
      'Sign out':'login/signed-out','Run workflow':'workflow','Move to Ready':id === 'detail' ? 'receipt' : 'detail',
      'Follow run':'live/selected','Review telemetry':'review','Interval':'interval','Load interval':'review',
      'Play':'review/playing','Pause':'review','Previous event':'review/stale','Next event':'review',
      'Jump to fault':'review/stale','Return to live':'live','Edit layout':review?'layout/review':'layout',
      'Save layout':state === 'review' ? 'review' : 'layout-feedback/success','Restore all tiles':'layout',
      'Pair machine':'pair','Revoke access':id === 'remove' ? 'machines' : 'remove',
      'Complete pairing':'pair/success','Filter dashboard':'live/machine','Inspect board':'board',
      'Table':review?'review/table':'live/table','Chart':review?'review':'live','All':'live',
      'Faults':'live/faults','Run':'receipt','Retry request':'receipt','Refresh catalog':'workflow',
      'Retry':review?'review':back,'Create board':'board/empty','Save to Backlog':'issue/success',
      'Clear filters':back,'Generate code':'pair'
    }
    if (label.includes('Add tile')) {
      const type = document.querySelector('[aria-label="Tile type"]').value
      return go(type.endsWith('list')?'layout/list':type.endsWith('table')?'layout/table':'layout/added')
    }
    if (label.startsWith('Maximize')) return go(id+'/maximized')
    if (label.startsWith('Restore ') || label.startsWith('Clear run')) return go(id)
    if (label.startsWith('Move up') || label.startsWith('Move down')) return go('layout/moved')
    if (label.startsWith('Configure ')) return go('layout/configure')
    if (label.startsWith('Remove ')) return go('layout/removed')
    if (targets[label]) return go(targets[label])
    if (btn.closest('.console__row, .job-list, .panel__scroll')) {
      if (/MC-\d+/.test(label)) return go('machine')
      return go(/Backlog|Test on a phone|translations/.test(label)?'detail':label.includes('#31')?'result/uncertain':label.includes('#34')?'result/queued':'result')
    }
  })
  if (id === 'live' && params.get('focus') === 'review') {
    const range = document.querySelector('[aria-label="Trailing range"]')
    const value = params.get('liveRange')
    if (range && ['300','900','1800'].includes(value) && range.value !== value) {
      range.value = value
      range.dispatchEvent(new Event('change',{bubbles:true}))
    }
    const run = params.get('liveRun')
    if (/^(23|2[6-9]|3[0-4])$/.test(run) && !document.querySelector('[data-run-row][aria-pressed="true"]')) {
      const row = document.querySelector('[data-related="'+run+'"]')
      if (row) {
        row.click()
        document.querySelector('[data-clear-event]')?.click()
      }
    }
    const view = params.get('liveTable')
    const faults = params.get('liveFaults')
    if (view) document.querySelector('[data-kind="Job counts"] [data-count-view="'+(view==='1'?'table':'chart')+'"][aria-pressed=false]')?.click()
    if (faults) document.querySelector('[data-event-mode="'+(faults==='1'?'faults':'all')+'"][aria-pressed=false]')?.click()
    document.querySelector('[aria-label="Machine filter"]')?.focus({preventScroll:true})
  }
  // Keep the current field, its label and a short correction above the fixed footer.
  function revealDialogField() {
    const field = document.activeElement
    const body = field?.closest('[role="dialog"] .dialog__body')
    if (!body || !field || field === body || !field.getClientRects().length) return
    const view = body.getBoundingClientRect()
    const box = field.getBoundingClientRect()
    const inset = parseFloat(getComputedStyle(body).paddingBottom) || 0
    // The entrance transition scales the panel. Scroll offsets stay in layout pixels.
    const scale = view.height / body.offsetHeight || 1
    const room = view.height - 2 * inset * scale
    if (box.height > room) return
    let {top, bottom} = box
    const help = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean)
    const context = [field.closest('label, .field'), ...help.map(id => document.getElementById(id))]
    for (const el of context) {
      if (!el || !body.contains(el) || !el.getClientRects().length) continue
      const rect = el.getBoundingClientRect()
      const first = Math.min(top, rect.top)
      const last = Math.max(bottom, rect.bottom)
      if (last - first <= room) {
        top = first
        bottom = last
      }
    }
    if (top < view.top) body.scrollTop += (top - view.top) / scale - inset
    else if (bottom > view.bottom) body.scrollTop += (bottom - view.bottom) / scale + inset
  }
  // A scaled gallery preview must not move focus out of the search field or results.
  if (window !== window.top && params.get('preview') === '1') {
    document.body.inert = true
    return
  }
  document.addEventListener('focusin', revealDialogField)
  window.addEventListener('resize', revealDialogField)
  if (dialog) {
    const selectors = ['[data-series-problem]:not([hidden]) [data-series-error],[data-series-editor]:not([hidden]) [data-settings-heading]','[data-layout-error]:not([hidden]),[data-layout-editor][aria-busy=true] [data-layout-status]','[data-interval-errors]:not([hidden]),[data-read-failure]:not([hidden]),[data-interval-busy]:not([hidden])','[data-revoke="cancel"]:not([hidden]),[data-pair="keep"]:not([hidden]),[data-machine-detail]:not([hidden]) h3,[data-flow-keep]:not([hidden]),[data-keep-job]:not([hidden]),[data-keep-issue]:not([hidden])','[aria-invalid="true"]',
      '.dialog__body input:enabled,.dialog__body textarea:enabled,.dialog__body select:enabled','button:enabled']
    const focus = selectors.flatMap(selector => [...dialog.querySelectorAll(selector)]).find(el => !el.closest('[inert]') && el.getClientRects().length)
    focus?.focus({preventScroll: true})
    // The local fonts and the form's startup state can both change the field's position.
    const body = focus?.closest('.dialog__body')
    if (body) {
      body.scrollTop = 0
      revealDialogField()
      document.fonts.ready.then(() => {
        if (document.activeElement !== focus) return
        body.scrollTop = 0
        revealDialogField()
      })
    }
  }
})()
