const $ = (selector) => document.querySelector(selector)
const main = $('#main')
const bar = $('header')
const modal = $('dialog')
const brand = () => $('#brand').content.cloneNode(true)
const theme = document.documentElement.dataset
theme.theme =
  localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')
let state,
  generation = 0,
  selected = Number(sessionStorage.getItem('board')) || 1,
  detailId

function el(tag, className = '', ...children) {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}
const p = (text) => el('p', '', text)
function button(label, action, style = '') {
  const b = el('button', style, label)
  b.type = 'button'
  b.onclick = action
  return b
}
function input(label, tag = 'input', max = 160, required = true) {
  const control = el(tag)
  control.required = required
  control.maxLength = max
  if (tag === 'textarea') control.rows = 5
  const root = el('label', '', label, control)
  return { root, control }
}
function select(label, choices) {
  const field = input(label, 'select')
  for (const [value, name] of choices) field.control.add(new Option(name, value))
  return field
}
function alert() {
  const node = el('p', 'error')
  node.setAttribute('role', 'alert')
  return node
}
function toggleTheme() {
  theme.theme = theme.theme === 'dark' ? 'light' : 'dark'
  localStorage.setItem('theme', theme.theme)
}
async function api(path, body) {
  const res = await fetch('/api/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json()
  if (!res.ok) {
    if (res.status === 401 && data.loginRequired) signIn()
    throw Error(data.error)
  }
  return data
}
function form(action, submit, ...content) {
  const error = alert()
  const save = el('button', 'button--primary', action)
  save.type = 'submit'
  const root = el('form', 'stack', ...content, error, save)
  root.onsubmit = async (event) => {
    event.preventDefault()
    if (save.disabled) return
    save.disabled = true
    error.textContent = ''
    try {
      await submit()
    } catch (e) {
      error.textContent =
        e instanceof TypeError ? 'Connection lost. Check your network and try again.' : e.message
    } finally {
      save.disabled = false
    }
  }
  return root
}
function dialog(title, ...nodes) {
  detailId = null
  const heading = el('h2', '', title)
  heading.id = 'dialog-title'
  const close = button('Close', () => modal.close(), 'button--quiet')
  modal.replaceChildren(el('div', 'stack', el('div', 'row', heading, close), ...nodes))
  if (!modal.open) modal.showModal()
  else modal.scrollTop = 0
  ;(modal.querySelector('input,textarea,select') || close).focus()
}
modal.onclose = () => {
  detailId = null
  modal.replaceChildren()
}

function signIn() {
  generation++
  state = null
  modal.close()
  bar.hidden = true
  const password = input('Owner password', 'input', 512)
  password.control.type = 'password'
  password.control.autocomplete = 'current-password'
  const submit = form(
    'Sign in',
    async () => {
      await api('login', { password: password.control.value })
      await load()
    },
    password.root,
  )
  main.replaceChildren(
    el(
      'section',
      'login stack',
      brand(),
      el('h1', '', 'Sign in'),
      p('Open your private issue boards.'),
      submit,
    ),
  )
  password.control.focus()
}

async function load() {
  const version = ++generation
  try {
    const next = await api('board?id=' + selected)
    if (version !== generation) return
    const previous = state
    state = next
    // A connector's heartbeat alone must not move focus or reset an open issue.
    const visible = (key, value) => (key === 'lastSeen' ? undefined : value)
    if (!previous || JSON.stringify(previous, visible) !== JSON.stringify(state, visible)) {
      render()
      if (modal.open && detailId) {
        const before = previous?.issues.find((i) => i.id === detailId)
        const after = next.issues.find((i) => i.id === detailId)
        if (JSON.stringify(before) !== JSON.stringify(after)) showIssue(detailId)
      }
    }
    $('#connection').textContent = ''
  } catch (e) {
    if (version !== generation) return
    if (state) $('#connection').textContent = 'Connection lost. Retrying automatically.'
    else if (selected !== 1) {
      selected = 1
      await load()
    } else main.replaceChildren(p(e.message), button('Try again', load))
  }
}
async function finish(board = selected) {
  selected = board
  sessionStorage.setItem('board', selected)
  modal.close()
  await load()
}
const names = { issue: 'Issue', job: 'Job', workflow: 'Workflow' }
const machineName = (id) =>
  !id ? 'Any available machine' : state.machines.find((m) => m.id === id)?.name || 'Removed machine'
const badge = (status) => el('span', 'badge badge--' + status.toLowerCase(), status)
function card(issue) {
  const b = button('', () => showIssue(issue.id), 'ticket')
  b.dataset.id = issue.id
  b.append(
    el('span', 'ticket__meta', '#' + issue.id + ' · ' + names[issue.type], badge(issue.status)),
    el('strong', 'ticket__title', issue.title),
    el('span', 'ticket__machine', '↳ ' + (issue.claimedName || machineName(issue.assignedTo))),
  )
  return b
}
function render() {
  const focused = document.activeElement?.dataset.id
  signOut.hidden = state.localOwner
  bar.hidden = false
  const n = state.machines.length
  const heading = el(
    'div',
    '',
    el('h1', '', state.current.name),
    p('Private board · ' + n + ' machine' + (n === 1 ? '' : 's')),
  )
  const tools = el(
    'div',
    'tools',
    heading,
    el(
      'div',
      'actions',
      button('+ New Issue', () => compose('issue'), 'button--primary'),
      button('New Job', () => compose('job')),
      button('Run Workflow', () => compose('workflow')),
    ),
  )
  const lanes = el('div', 'board')
  const groups = [
    ['Backlog'],
    ['Ready'],
    ['In progress', 'Claimed', 'Running'],
    ['Finished', 'Succeeded', 'Failed'],
  ]
  const hints = [
    'Save an idea with New Issue.',
    'Release an issue or run a job.',
    'Claimed work appears here.',
    'Results appear here.',
  ]
  groups.forEach((group, index) => {
    const issues = state.issues.filter((i) => group.includes(i.status))
    const title = el(
      'h2',
      'lane__heading',
      el('span', 'dot dot--' + index),
      group[0],
      el('span', 'count', String(issues.length)),
    )
    title.setAttribute('aria-live', 'polite')
    lanes.append(
      el('section', '', title, ...(issues.length ? issues.map(card) : [el('p', 'empty', hints[index])])),
    )
  })
  const connection = alert()
  connection.id = 'connection'
  main.replaceChildren(tools, connection, lanes)
  if (focused) document.querySelector('[data-id="' + focused + '"]')?.focus()
}
function showIssue(id) {
  const item = state.issues.find((i) => i.id === id)
  if (!item) return
  const content = [
    el('div', 'row', p(names[item.type] + ' #' + id), badge(item.status)),
    p('Assigned to ' + machineName(item.assignedTo)),
  ]
  if (item.claimedName) content.push(p('Claimed by ' + item.claimedName))
  if (item.status === 'Ready') {
    const eligible = state.machines.filter(
      (m) =>
        (!item.assignedTo || item.assignedTo === m.id) &&
        (item.type === 'workflow' ? m.workflows.some((w) => w.key === item.workflowKey) : m.jobs),
    )
    content.push(
      p(
        eligible.length
          ? 'Waiting for an eligible machine to poll.'
          : 'Waiting for a matching machine or workflow version.',
      ),
    )
  }
  if (item.prompt) content.push(el('pre', '', item.prompt))
  if (item.values)
    for (const [key, value] of Object.entries(item.values))
      content.push(el('div', '', p(key), el('pre', '', value)))
  if (item.status === 'Backlog') {
    const choices = state.machines
      .filter((m) => m.jobs)
      .map((m) => [m.id, m.name + (Date.now() - m.lastSeen > 60000 ? ' · offline' : '')])
    if (item.assignedTo && !choices.some(([key]) => key === item.assignedTo)) {
      choices.push([item.assignedTo, machineName(item.assignedTo) + ' · unavailable'])
    }
    const assignment = select('Assignment', [['', 'Any available machine'], ...choices])
    assignment.control.required = false
    assignment.control.value = item.assignedTo || ''
    content.push(
      form(
        'Move to Ready',
        async () => {
          await api('release', { id, assignedTo: assignment.control.value || null })
          await finish()
        },
        assignment.root,
        p('Moving to Ready authorizes a machine to run the description as a prompt.'),
      ),
    )
  }
  if (item.result) content.push(el('h3', '', 'Result'), el('pre', '', item.result))
  const history = el('ol', '')
  for (const event of item.history)
    history.append(
      el(
        'li',
        '',
        event.status + ' · ' + new Date(event.at).toLocaleString(),
        event.result && event.result !== item.result ? p(event.result) : '',
      ),
    )
  content.push(el('h3', '', 'History'), history)
  dialog(item.title, ...content)
  detailId = id
}

function compose(type) {
  const submission = crypto.randomUUID()
  const workflows = new Map(state.machines.flatMap((m) => m.workflows.map((w) => [w.key, w])))
  if (type === 'workflow' && !workflows.size) {
    dialog(
      'Run Workflow',
      p('No workflows advertised. Connect a machine and enable a workflow on it first.'),
      button('Machines', machines),
    )
    return
  }
  const fields = []
  const title = input('Title')
  const prompt = input(type === 'issue' ? 'Description' : 'Prompt', 'textarea', 32000)
  const flow = select(
    'Workflow',
    [...workflows].map(([key, w]) => [
      key,
      [...workflows.values()].filter((x) => x.name === w.name).length > 1
        ? w.name + ' · ' + key.slice(0, 8)
        : w.name,
    ]),
  )
  const inputs = el('div', 'stack')
  const assignment = select('Assignment', [])
  const choice = assignment.control
  choice.required = false
  let values = []
  function options() {
    const current = choice.value
    const key = flow.control.value
    const available = state.machines.filter((m) =>
      type === 'workflow' ? m.workflows.some((w) => w.key === key) : m.jobs,
    )
    choice.replaceChildren(new Option('Any available machine', ''))
    for (const m of available)
      choice.add(new Option(m.name + (Date.now() - m.lastSeen > 60000 ? ' · offline' : ''), m.id))
    if (available.some((m) => m.id === current)) choice.value = current
    if (type === 'workflow') {
      values = workflows.get(key).inputs.map((field) => {
        const value = input(
          field.name + (field.required ? '' : ' (optional)'),
          'textarea',
          16384,
          field.required,
        )
        value.control.rows = 2
        return { ...value, name: field.name }
      })
      inputs.replaceChildren(...values.map((v) => v.root))
    }
  }
  options()
  if (type === 'issue') fields.push(title.root)
  if (type === 'workflow') {
    flow.control.onchange = options
    fields.push(flow.root, inputs)
  } else fields.push(prompt.root)
  fields.push(
    assignment.root,
    p(
      type === 'issue'
        ? 'Machines leave the Backlog alone.'
        : 'Run sends this request to Ready immediately.',
    ),
  )
  const submit = form(
    type === 'issue' ? 'Save to Backlog' : 'Run',
    async () => {
      const body = { submission, type, board: selected, assignedTo: choice.value || null }
      if (type === 'issue') body.title = title.control.value
      if (type === 'workflow') {
        body.workflowKey = flow.control.value
        body.values = Object.fromEntries(
          values.filter((v) => v.control.value.trim()).map((v) => [v.name, v.control.value]),
        )
      } else body.prompt = prompt.control.value
      await api('issues', body)
      await finish()
    },
    ...fields,
  )
  dialog((type === 'workflow' ? 'Run ' : 'New ') + names[type], submit)
}

function boards() {
  const name = input('New board name', 'input', 80)
  dialog(
    'Boards',
    ...state.boards.map((b) => button(b.name, () => finish(b.id))),
    form(
      'Create board',
      async () => {
        const board = await api('boards', { name: name.control.value })
        await finish(board.id)
      },
      name.root,
    ),
  )
}
function remove(m) {
  dialog(
    'Remove machine?',
    p(m.name + ' will lose access to this board. Existing claims and assignments stay in place.'),
    form('Remove machine', async () => {
      await api('revoke', { board: selected, id: m.id })
      await finish()
    }),
  )
}
function machines() {
  const cards = state.machines.map((m) => {
    const active = Date.now() - m.lastSeen < 60000
    const permissions = [...(m.jobs ? ['Prompts'] : []), ...m.workflows.map((w) => w.name)]
    return el(
      'section',
      'panel stack',
      el(
        'div',
        'row',
        el('h3', '', m.name),
        button('Remove', () => remove(m), 'button--danger'),
      ),
      p((active ? 'Online' : 'Offline') + ' · Last seen ' + new Date(m.lastSeen).toLocaleString()),
      el('small', '', permissions.join(' · ') || 'No work enabled'),
    )
  })
  dialog(
    'Machines',
    ...cards,
    form(
      'Create pairing code',
      async () => {
        const { code } = await api('pair', { board: selected })
        dialog(
          'Connect a machine',
          p('Enter this single-use code on your home computer within 10 minutes. Keep it private.'),
          el('pre', '', code),
          p(
            'Set DISPATCH_PAIR_CODE and start the connector. Generating another code invalidates this one.',
          ),
          button('Done', () => finish(), 'button--primary'),
        )
      },
      p('Connect a trusted computer to ' + state.current.name + '.'),
    ),
  )
}

const signOut = button('Sign out', async () => {
  try {
    await api('logout', {})
    signIn()
  } catch {
    if (state) $('#connection').textContent = 'Could not sign out. Try again.'
  }
})
$('.bar__inner').prepend(brand())
$('.bar .actions').append(
  button('Boards', boards),
  button('Machines', machines),
  button('Theme', toggleTheme),
  signOut,
)
await load()
setInterval(() => {
  if (state && !document.hidden) load()
}, 5000)
