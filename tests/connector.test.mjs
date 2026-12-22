// L2-002, L2-003, L2-005. The stand-in records what actually crosses the local HTTP boundary.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { fixture } from './helpers.mjs'
import { connect, localClient } from '../connector.mjs'

async function setup(t) {
  const { dir, url, call, login } = await fixture(t)
  await login()
  const submissions = []
  const result = { summary: 'Local execution details', output: 'Reviewed', outputFromSummary: false }
  const definition = {
    title: 'Build',
    parameters: [{ name: 'repo' }, { name: 'mode', defaultValue: 'secret-default' }],
    cards: [
      { id: 2, title: 'Private step', prompt: 'private instruction', parameters: [{ name: 'path' }] },
    ],
  }
  const local = createServer(async (req, res) => {
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    const route = req.url.slice(5)
    const send = (obj) => res.end(JSON.stringify(obj))
    if (route === 'session') {
      res.setHeader('Set-Cookie', ['__Host-Tutti=session; HttpOnly', '__Host-Tutti-CSRF=csrf; Secure'])
      return send({})
    }
    assert.match(req.headers.cookie, /__Host-Tutti=session/)
    if (route === 'node') return send({ nodeId: 'node-1', name: 'Studio' })
    if (route === 'workflows/templates')
      return send([
        { id: 'build', title: 'Build' },
        { id: 'hidden', title: 'Hidden' },
      ])
    if (route === 'workflows/templates/build') return send({ definition, id: 'build' })
    if (req.method === 'POST') {
      assert.equal(req.headers['x-csrf-token'], 'csrf')
      assert.equal(req.headers.origin, 'http://' + req.headers.host)
      const body = JSON.parse(Buffer.concat(chunks))
      submissions.push({ route, body })
      if (body.prompt === 'lose reply') return req.socket.destroy()
      return send(route === 'jobs' ? { jobId: 'job-1' } : { id: body.id })
    }
    if (route.startsWith('workflows/'))
      return send({ status: 'Succeeded', jobs: [{ jobId: 'job-1', status: 'Succeeded' }] })
    if (route === 'jobs/job-1') return send({ status: 'Succeeded', result })
    res.writeHead(404)
    send({})
  })
  local.listen(0, '127.0.0.1')
  await once(local, 'listening')
  t.after(() => local.close())
  const { code } = await call('pair', { board: 1 })
  const config = {
    url,
    local: 'http://127.0.0.1:' + local.address().port,
    code,
    journal: join(dir, 'agent.sqlite'),
    jobs: true,
    templates: ['build'],
    results: true,
  }
  const board = () => call('board?id=1')
  return { config, call, board, submissions, definition, result }
}

test('Only permitted metadata goes out. Workflow uses the local definition and card-scoped values', async (t) => {
  const { config, call, board, submissions, definition } = await setup(t)
  const agent = await connect(config)
  t.after(() => agent.close())
  const { machines } = await board()
  assert.doesNotMatch(JSON.stringify(machines), /private|secret|Hidden|prompt|definition|token/i)
  const [w] = machines[0].workflows
  assert.deepEqual(
    w.inputs.map((i) => i.required),
    [true, false, true],
  )
  const values = { [w.inputs[0].name]: 'demo', [w.inputs[2].name]: 'src' }
  await call('issues', { type: 'workflow', board: 1, workflowKey: w.key, values })
  await agent.tick()
  await agent.tick()
  assert.equal(submissions.length, 1)
  assert.equal(submissions[0].route, 'workflows')
  assert.deepEqual(submissions[0].body.definition, definition)
  assert.deepEqual(submissions[0].body.values, [
    { name: 'repo', value: 'demo' },
    { name: 'path', value: 'src', cardId: 2 },
  ])
  assert.equal((await board()).issues[0].status, 'Succeeded')
  assert.match((await board()).issues[0].result, /Reviewed/)
})

test('A confirmed job survives restart and a lost submission response never triggers a second start', async (t) => {
  const { config, call, board, submissions } = await setup(t)
  const agent = await connect(config)
  await call('issues', { type: 'job', prompt: 'Review', board: 1 })
  await agent.tick()
  agent.close()
  const next = await connect({ ...config, code: undefined, results: false })
  t.after(() => next.close())
  await next.tick()
  assert.equal(submissions.length, 1)
  assert.equal(submissions[0].body.prompt, 'Review')
  assert.doesNotMatch((await board()).issues[0].result, /Reviewed/)
  await call('issues', { type: 'job', prompt: 'lose reply', board: 1 })
  await next.tick()
  await next.tick()
  assert.equal(submissions.length, 2)
  const [latest] = (await board()).issues
  assert.equal(latest.status, 'Failed')
  assert.match(latest.result, /inspect/i)
})

test('No insecure remote destination or nonlocal Tutti host is allowed', async () => {
  await assert.rejects(connect({ url: 'http://example.org' }))
  assert.throws(() => localClient('https://outside.example'))
})

test('A second connector cannot overwrite a running journal or re-submit its work', async (t) => {
  const { config } = await setup(t)
  const agent = await connect(config)
  t.after(() => agent.close())
  await assert.rejects(connect(config), /journal in use/)
})

test('An offline authorized issue runs as its description, only after prompt permission returns', async (t) => {
  const { config, call, board, submissions } = await setup(t)
  const first = await connect({ ...config, jobs: false })
  const issue = await call('issues', {
    board: 1,
    type: 'issue',
    title: 'Check release',
    prompt: 'Review the release checklist.',
  })
  await call('release', { id: issue.id })
  await first.tick()
  assert.equal(submissions.length, 0)
  first.close()
  const second = await connect({ ...config, code: undefined })
  t.after(() => second.close())
  await second.tick()
  await second.tick()
  assert.equal(submissions[0].body.prompt, issue.prompt)
  assert.equal(submissions[0].body.title, issue.title)
  assert.equal((await board()).issues[0].status, 'Succeeded')
})

test('A changed local definition cannot take old queued work, even if only the prompt changed', async (t) => {
  const { config, call, board, submissions, definition } = await setup(t)
  const agent = await connect(config)
  t.after(() => agent.close())
  const [w] = (await board()).machines[0].workflows
  const values = { [w.inputs[0].name]: 'project', [w.inputs[2].name]: 'source' }
  await call('issues', { type: 'workflow', board: 1, workflowKey: w.key, values })
  definition.cards[0].prompt = 'Changed after release'
  await agent.tick()
  assert.equal(submissions.length, 0)
  assert.equal((await board()).issues[0].status, 'Ready')
})

test('Opt-in returns explicit text only, never a summary, generator tasks or log fallback', async (t) => {
  const { config, call, board, result } = await setup(t)
  const agent = await connect(config)
  t.after(() => agent.close())
  for (const [output, source, expected] of [
    ['Reviewed', false, 'Reviewed'],
    ['Local execution details', true, null],
    ['Local execution details', undefined, null],
    [undefined, false, null],
    [{ tasks: [{ prompt: 'Local execution details' }] }, false, null],
    ['x'.repeat(5200), false, '[truncated]'],
  ]) {
    result.output = output
    result.outputFromSummary = source
    await call('issues', { type: 'job', board: 1, prompt: 'Review' })
    await agent.tick()
    await agent.tick()
    const [item] = (await board()).issues
    assert.doesNotMatch(JSON.stringify(item), /Local execution details/)
    if (expected) assert.ok(item.result.includes(expected))
    assert.ok(item.result.length <= 4096)
  }
})
