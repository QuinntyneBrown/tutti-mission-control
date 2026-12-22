import { DatabaseSync } from 'node:sqlite'
import { createHash, randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { eligible } from './core/claim.mjs'

function endpoint(input, local = false) {
  const url = new URL(input)
  const loopback = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
  const allowed = local
    ? loopback || url.origin === 'https://tutti.local'
    : url.protocol === 'https:' || loopback
  if (
    !allowed ||
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  )
    throw Error('Use a Mission Control HTTPS origin and a local Tutti origin')
  return url.origin
}
async function request(base, path, headers = {}, data) {
  const res = await fetch(base + '/api/' + path, {
    headers: { 'Content-Type': 'application/json', ...headers },
    redirect: 'error',
    method: data ? 'POST' : 'GET',
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw Error('API ' + path.split('/')[0] + ' returned ' + res.status)
  return res
}

// The session and the workflow definitions stay on this computer.
export function localClient(url = 'https://tutti.local') {
  const base = endpoint(url, true)
  let cookies
  return async (path, body) => {
    if (!cookies) {
      const res = await request(base, 'session')
      cookies = res.headers.getSetCookie().map((v) => v.split(';')[0])
    }
    const csrf = cookies.find((c) => c.startsWith('__Host-Tutti-CSRF='))?.split('=')[1]
    if (!csrf) throw Error('No local Tutti session')
    try {
      const res = await request(
        base,
        path,
        { Origin: base, Cookie: cookies.join('; '), 'X-CSRF-Token': csrf },
        body,
      )
      return await res.json()
    } catch (e) {
      cookies = null
      throw e
    }
  }
}

function workflow(definition) {
  const fields = []
  function add(params, cardId) {
    for (const p of params || [])
      fields.push({
        name: cardId ? 'Job ' + cardId + ' · ' + p.name : p.name,
        required: !p.defaultValue?.trim(),
        localName: p.name,
        cardId,
      })
  }
  add(definition.parameters)
  for (const c of definition.cards) add(c.parameters, c.id)
  const key = createHash('sha256').update(JSON.stringify(definition)).digest('hex')
  return {
    definition,
    metadata: {
      key,
      name: definition.title,
      inputs: fields.map(({ name, required }) => ({ name, required })),
    },
    bind(values) {
      if (!values || Object.keys(values).some((k) => !fields.some((f) => f.name === k)))
        throw Error('Unknown input')
      return fields.flatMap((f) => {
        if (!Object.hasOwn(values, f.name) && !f.required) return []
        const value = values[f.name]
        if (typeof value !== 'string' || !value.trim()) throw Error('Missing input')
        return [{ name: f.localName, cardId: f.cardId, value }]
      })
    },
  }
}

// Tutti can fill output with a process transcript if the answer file is missing.
// A workflow step uses a mandatory answer file. Older standalone workers may
// omit provenance, so treat identical output and summary as ambiguous there.
export function permittedOutput(result, workflowStep = false) {
  if (typeof result?.output !== 'string' || result.outputFromSummary) return ''
  if (!workflowStep && result.outputFromSummary == null && result.output === result.summary) return ''
  return result.output
}

export async function connect({
  url,
  local,
  code,
  journal,
  jobs = false,
  templates = [],
  results = false,
}) {
  const base = endpoint(url)
  const tutti = localClient(local)
  if (!journal) throw Error('Choose a journal file')
  if (!jobs && !templates.length) throw Error('Enable prompts or allow specific workflow IDs')
  mkdirSync(dirname(journal), { recursive: true, mode: 0o700 })
  // A separate SQLite lock survives journal commits and drops when the process exits.
  const lock = new DatabaseSync(journal + '.lock')
  try {
    lock.exec('BEGIN EXCLUSIVE')
  } catch {
    lock.close()
    throw Error('Connector journal in use. Run one process per board.')
  }
  const db = new DatabaseSync(journal)
  const close = () => {
    db.close()
    lock.close()
  }
  db.exec('CREATE TABLE IF NOT EXISTS connector(id INTEGER PRIMARY KEY,state TEXT)')
  const read = () =>
    JSON.parse(db.prepare('SELECT state FROM connector WHERE id=1').get()?.state || '{}')
  const save = (state) =>
    db.prepare('INSERT OR REPLACE INTO connector VALUES(1,?)').run(JSON.stringify(state))
  let state = read()
  let machine, allowed
  async function dispatch(action, data) {
    const headers = state.token ? { Authorization: 'Bearer ' + state.token } : {}
    return (await request(base, action, headers, data)).json()
  }
  async function refresh() {
    const node = await tutti('node')
    if (state.token && (state.base !== base || state.node !== node.nodeId))
      throw Error('Journal belongs to a different installation or host')
    allowed = new Map()
    if (templates.length) {
      const available = await tutti('workflows/templates')
      for (const { id } of available.filter((w) => templates.includes(w.id))) {
        const { definition } = await tutti('workflows/templates/' + encodeURIComponent(id))
        if (definition.cards.some((c) => c.loop)) continue
        const w = workflow(definition)
        allowed.set(w.metadata.key, w)
      }
    }
    machine = {
      id: node.nodeId,
      name: node.name,
      jobs,
      workflows: [...allowed.values()].map((w) => w.metadata),
    }
    if (!state.token) {
      if (!code) throw Error('Pair this computer using a new board code')
      const { token } = await dispatch('enroll', { ...machine, code })
      state = { base, node: node.nodeId, token }
      save(state)
    } else await dispatch('advertise', machine)
  }
  try {
    await refresh()
  } catch (e) {
    close()
    throw e
  }

  function remember(work) {
    state.work = work
    save(state)
  }
  async function report(work, status, result) {
    await dispatch('report', {
      id: work.id,
      status,
      result: result.length > 4096 ? result.slice(0, 4080) + '… [truncated]' : result,
    })
    if (status !== 'Running') remember(null)
  }
  async function monitor(work) {
    const path = (work.workflow ? 'workflows/' : 'jobs/') + encodeURIComponent(work.localId)
    const run = await tutti(path)
    const terminal = ['Succeeded', 'Cancelled', 'Failed'].includes(run.status)
    const label = (work.workflow ? 'Workflow' : 'Job') + ' ' + work.localId
    if (!terminal) {
      await report(work, 'Running', label + ' · ' + run.status)
      return
    }
    let output = ''
    if (results) {
      if (!work.workflow) output = permittedOutput(run.result)
      else {
        const steps = [...run.jobs, ...(run.taskLists || []).flatMap((b) => b.tasks || [])]
        const last = steps.filter((s) => s.jobId).at(-1)
        if (last)
          output = permittedOutput((await tutti('jobs/' + encodeURIComponent(last.jobId))).result, true)
      }
    }
    await report(
      work,
      run.status === 'Succeeded' ? 'Succeeded' : 'Failed',
      label + ' · ' + run.status + (output ? '\n' + output : ''),
    )
  }

  async function tick() {
    await refresh()
    let work = state.work
    if (work?.phase === 'submitting') {
      return report(
        work,
        'Failed',
        'Submission uncertain. Inspect local Tutti before releasing new work.',
      )
    }
    if (work?.localId) {
      if (work.phase === 'accepted') {
        await report(work, 'Running', 'Submitted to Tutti · ' + work.localId)
        remember({ ...work, phase: 'monitor' })
      }
      return monitor(work)
    }

    // Retain the request across network failures, including a lost claim response.
    if (!work) {
      work = { request: randomUUID() }
      remember(work)
    }
    const { issue } = await dispatch('claim', { request: work.request })
    if (!issue) {
      remember(null)
      return
    }
    work = { ...work, id: issue.id, workflow: issue.type === 'workflow' }
    if (
      issue.status !== 'Claimed' ||
      issue.claimedBy !== machine.id ||
      !eligible({ ...issue, status: 'Ready' }, machine)
    ) {
      return report(work, 'Failed', 'Local permissions or catalog changed. Inspect the request.')
    }
    const w = allowed.get(issue.workflowKey)
    let payload
    try {
      payload = work.workflow
        ? { id: work.request, definition: w.definition, values: w.bind(issue.values) }
        : {
            kind: 'custom',
            title: issue.title,
            prompt: issue.prompt,
            dedupKey: 'dispatch:' + work.request,
            maxAttempts: 1,
          }
    } catch {
      return report(work, 'Failed', 'Workflow input mismatch. Inspect the request.')
    }
    // A durable compare-and-set prevents another process from submitting the same claim.
    work.phase = 'submitting'
    const next = { ...state, work }
    const changed = db
      .prepare('UPDATE connector SET state=? WHERE id=1 AND state=?')
      .run(JSON.stringify(next), JSON.stringify(state)).changes
    if (!changed) throw Error('Connector state changed')
    state = next
    let localId
    try {
      const response = await tutti(work.workflow ? 'workflows' : 'jobs', payload)
      localId = work.workflow ? response.id : response.jobId
      if (!localId) throw Error('Missing local identifier')
    } catch {
      return report(
        work,
        'Failed',
        'Submission uncertain. Inspect local Tutti before releasing new work.',
      )
    }
    remember({ ...work, localId, phase: 'accepted' })
    await report(work, 'Running', 'Submitted to Tutti · ' + localId)
    remember({ ...work, localId, phase: 'monitor' })
  }
  return { tick, close }
}

if (import.meta.main) {
  process.umask(0o077)
  const env = process.env
  if (process.argv.includes('--list')) {
    const local = localClient(env.TUTTI_URL)
    for (const { id, title } of await local('workflows/templates')) console.log(id, title)
  } else {
    const agent = await connect({
      url: env.DISPATCH_URL,
      local: env.TUTTI_URL,
      code: env.DISPATCH_PAIR_CODE,
      journal: resolve(env.DISPATCH_JOURNAL || 'data/connector.sqlite'),
      jobs: env.DISPATCH_JOBS === '1',
      results: env.DISPATCH_RESULTS === '1',
      templates: (env.DISPATCH_WORKFLOWS || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    })
    console.log('Connected. Polling Mission Control.')
    while (true) {
      try {
        await agent.tick()
      } catch (e) {
        console.error('Poll failed:', e.message)
      }
      await sleep(10000)
    }
  }
}
