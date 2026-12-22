import assert from 'node:assert/strict'
import test from 'node:test'
import { initialStatus, release } from './release.mjs'

for (const [type, expected] of [
  ['issue', 'Backlog'],
  ['job', 'Ready'],
  ['workflow', 'Ready'],
]) {
  test(`L2-001: ${type} starts in ${expected}`, () => {
    assert.equal(initialStatus(type), expected)
  })
}

test('L2-001: releasing a new issue moves it from Backlog to Ready exactly once', () => {
  const status = release(initialStatus('issue'))
  assert.equal(status, 'Ready')
  assert.throws(() => release(status), Error)
})

test('L2-001: initialStatus rejects unknown or inexact types', () => {
  for (const type of ['task', 'constructor', '', 'Issue', 'JOB', 'Workflow', 'issue ']) {
    assert.throws(() => initialStatus(type), Error, JSON.stringify(type))
  }
})

test('L2-001: release rejects other statuses and inexact Backlog strings', () => {
  for (const status of [
    'Claimed',
    'Running',
    'Succeeded',
    'Failed',
    'Unknown',
    '',
    'backlog',
    'BACKLOG',
    'Backlog ',
  ]) {
    assert.throws(() => release(status), Error, JSON.stringify(status))
  }
})

for (const [fn, valid] of [
  [initialStatus, 'issue'],
  [release, 'Backlog'],
]) {
  test(`L2-001: ${fn.name} rejects missing and non-string values`, () => {
    assert.throws(() => fn(), Error)
    for (const value of [undefined, null, false, 1, {}, [valid], new String(valid), Symbol(valid)]) {
      assert.throws(() => fn(value), Error)
    }
  })
}
