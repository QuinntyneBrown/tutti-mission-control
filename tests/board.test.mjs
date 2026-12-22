// Acceptance tests for L2-001 through L2-004 and L2-007.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { fixture } from './helpers.mjs'
import { createDispatch } from '../server.mjs'

const draft = { board: 1, type: 'issue', title: 'Check mobile performance', prompt: 'Measure startup' }
const claim = () => ({ request: randomUUID() })

test('Only three of twenty may run. A named, offline claim waits through rename and restart', async (t) => {
  const { call, login, enroll, restart } = await fixture(t)
  await login()
  const a = await enroll('a'),
    b = await enroll('b')
  const ids = []
  for (let i = 0; i < 20; i++) {
    const item = await call('issues', { ...draft, assignedTo: i === 0 ? 'a' : null })
    assert.equal(item.status, 'Backlog')
    ids.push(item.id)
  }
  assert.equal((await call('claim', claim(), b.token)).issue, null)
  for (const id of ids.slice(0, 3)) await call('release', { id })
  await call('release', { id: ids[0] }, null, 409)
  await restart()
  await call('advertise', { ...a.machine, name: 'Studio' }, a.token)
  for (const id of ids.slice(1, 3)) {
    const { issue } = await call('claim', claim(), b.token)
    assert.equal(issue.id, id)
    await call('report', { id, status: 'Failed', result: 'Did not start' }, b.token)
  }
  assert.equal((await call('claim', claim(), b.token)).issue, null)
  assert.equal((await call('claim', claim(), a.token)).issue.id, ids[0])
  const state = await call('board?id=1')
  assert.equal(state.issues.filter((i) => i.status === 'Backlog').length, 17)
  assert.equal(state.machines.find((m) => m.id === 'a').name, 'Studio')
})

test('Run is immediately Ready. One atomic winner owns history, progress and result', async (t) => {
  const { call, login, enroll, restart } = await fixture(t)
  await login()
  const a = await enroll('a'),
    b = await enroll('b')
  const { id, status } = await call('issues', { type: 'job', board: 1, prompt: 'Review' })
  assert.equal(status, 'Ready')
  const requests = [claim(), claim()]
  const results = await Promise.all([a, b].map((m, i) => call('claim', requests[i], m.token)))
  assert.equal(results.filter((r) => r.issue).length, 1)
  const index = results.findIndex((r) => r.issue)
  const [winner, other] = index ? [b, a] : [a, b]
  await restart()
  assert.equal((await call('claim', requests[index], winner.token)).issue.id, id)
  assert.equal((await call('claim', claim(), other.token)).issue, null)
  await call('report', { id, status: 'Running' }, other.token, 403)
  await call('report', { id, status: 'Succeeded' }, winner.token, 409)
  await call('report', { id, status: 'Running', result: 'Accepted' }, winner.token)
  await call('report', { id, status: 'Succeeded', result: 'All clear' }, winner.token)
  await call('report', { id, status: 'Failed' }, winner.token, 409)
  const [item] = (await call('board?id=1')).issues
  assert.deepEqual(
    item.history.map((e) => e.status),
    ['Ready', 'Claimed', 'Running', 'Succeeded'],
  )
  assert.equal(item.result, 'All clear')
  assert.equal(item.claimedBy, winner.machine.id)
})

test('Workflows require matching catalog, version and inputs. No stale fallback', async (t) => {
  const { call, login, enroll } = await fixture(t)
  await login()
  const w = { name: 'Build', key: 'build-v1', inputs: [{ name: 'repo', required: true }] }
  const a = await enroll('a', 1, [w], false),
    b = await enroll('b')
  const job = { type: 'workflow', workflowKey: w.key, board: 1, values: { repo: 'demo' } }
  await call('issues', { ...job, values: {} }, null, 400)
  await call('issues', { ...job, values: { ...job.values, extra: 'no' } }, null, 400)
  await call('issues', { ...job, assignedTo: 'b' }, null, 400)
  const item = await call('issues', job)
  assert.equal(item.status, 'Ready')
  await call('advertise', { ...a.machine, workflows: [{ ...w, key: 'build-v2' }] }, a.token)
  for (const m of [a, b]) assert.equal((await call('claim', claim(), m.token)).issue, null)
  await call('advertise', a.machine, a.token)
  assert.deepEqual((await call('claim', claim(), a.token)).issue.values, job.values)
})

test('Private boards separate browser and machine permissions, scopes and revocation', async (t) => {
  assert.throws(() => createDispatch({ password: '' }))
  assert.throws(() => createDispatch({ password: randomUUID(), origin: 'http://example.org' }))
  const { call, enroll, login } = await fixture(t)
  await call('board?id=1', null, null, 401)
  await call('login', { password: 'wrong' }, null, 401)
  await login()
  await call('issues', draft, null, 403, 'https://example.org')
  await call('issues', { ...draft, prompt: ' ' }, null, 400)
  const board = await call('boards', { name: 'Other' })
  const a = await enroll('a', board.id)
  await call('issues', { board: 1, type: 'job', prompt: 'private' })
  await call('board?id=1', null, a.token, 401)
  assert.equal((await call('claim', claim(), a.token)).issue, null)
  assert.equal((await call('board?id=' + board.id)).issues.length, 0)
  await call('revoke', { board: board.id, id: 'a' })
  await call('claim', claim(), a.token, 401)
  await call('logout', {})
  await call('board?id=1', null, null, 401)
})

test('Re-pairing the same machine never transfers the old claim or result authority', async (t) => {
  const { call, login, enroll } = await fixture(t)
  await login()
  const first = await enroll('a')
  await call('issues', { type: 'job', board: 1, prompt: 'Once only' })
  const { issue } = await call('claim', claim(), first.token)
  await call('revoke', { board: 1, id: 'a' })
  const replacement = await enroll('a')
  await call('report', { id: issue.id, status: 'Running' }, replacement.token, 403)
  assert.equal((await call('claim', claim(), replacement.token)).issue, null)
})

test('Bound result storage and reject invalid data before persisting any change', async (t) => {
  const { call, login, enroll } = await fixture(t)
  await login()
  const { token } = await enroll('a')
  await call('issues', { type: 'job', board: 1, prompt: 'Test' })
  const { issue } = await call('claim', claim(), token)
  await call('report', { id: issue.id, status: 'Running' }, token)
  await call('report', { id: issue.id, status: 'Succeeded', result: 'x'.repeat(4097) }, token, 400)
  await call('report', { id: issue.id, status: 'Succeeded', result: 'x'.repeat(4096) }, token)
  assert.equal((await call('board?id=1')).issues[0].history.length, 4)
})

test('Retrying a Run after response loss or a restart returns the same issue', async (t) => {
  const { login, call, restart } = await fixture(t)
  await login()
  const body = { type: 'job', board: 1, prompt: 'Once', submission: randomUUID() }
  const first = await call('issues', body)
  await restart()
  assert.equal((await call('issues', body)).id, first.id)
  await call('issues', { ...body, prompt: 'Changed' }, null, 409)
  assert.equal((await call('board?id=1')).issues.length, 1)
})

test('Release can explicitly pin a later pairing and never defaults a missing computer to Any', async (t) => {
  const { call, login, enroll } = await fixture(t)
  await login()
  const { id } = await call('issues', draft)
  await call('release', { id, assignedTo: 'unavailable' }, null, 400)
  assert.equal((await call('board?id=1')).issues[0].status, 'Backlog')
  const a = await enroll('a'),
    b = await enroll('b')
  await call('release', { id, assignedTo: 'a' })
  assert.equal((await call('claim', claim(), b.token)).issue, null)
  assert.equal((await call('claim', claim(), a.token)).issue.id, id)
})
