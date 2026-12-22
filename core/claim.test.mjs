import test from 'node:test'
import assert from 'node:assert/strict'
import { eligible } from './claim.mjs'

const machine = {
  id: 'worker-1',
  jobs: true,
  workflows: [{ key: 'build@1' }, { key: 'deploy@2' }],
}
const job = { status: 'Ready', assignedTo: null, type: 'job' }
const released = { ...job, type: 'issue' }
const workflow = { ...job, type: 'workflow', workflowKey: 'deploy@2' }

for (const issue of [job, released, workflow]) {
  test(`L2-002 ${issue.type} requires Any or an exact machine ID`, () => {
    assert.equal(eligible(issue, machine), true)
    assert.equal(eligible({ ...issue, assignedTo: machine.id }, machine), true)
    for (const assignedTo of ['worker-2', 'Worker-1', '', false, undefined]) {
      assert.equal(eligible({ ...issue, assignedTo }, machine), false)
    }
    const { assignedTo, ...unassigned } = issue
    assert.equal(eligible(unassigned, machine), false)
  })

  test(`L2-002 ${issue.type} requires exactly Ready`, () => {
    for (const status of [
      'Backlog',
      'Claimed',
      'Running',
      'Succeeded',
      'Failed',
      'ready',
      null,
      undefined,
    ]) {
      assert.equal(eligible({ ...issue, status }, machine), false)
    }
  })

  test(`L2-002 ${issue.type} requires a valid machine and complete catalog`, () => {
    for (const field of ['id', 'jobs', 'workflows']) {
      const incomplete = { ...machine }
      delete incomplete[field]
      assert.equal(eligible(issue, incomplete), false, `missing ${field}`)
    }
    for (const id of ['', null, 1, true, {}]) {
      assert.equal(eligible(issue, { ...machine, id }), false)
    }
    for (const jobs of [null, 0, 1, 'true', {}]) {
      assert.equal(eligible(issue, { ...machine, jobs }), false)
    }
    for (const workflows of [null, {}, 'deploy@2', new Array(1)]) {
      assert.equal(eligible(issue, { ...machine, workflows }), false)
    }
    for (const entry of [null, 'deploy@2', [], {}, { key: '' }, { key: 2 }, { key: null }]) {
      // An earlier matching key must not hide a malformed entry.
      const workflows = [...machine.workflows, entry]
      assert.equal(eligible(issue, { ...machine, workflows }), false)
    }
  })
}

for (const issue of [job, released]) {
  test(`L2-002 ${issue.type} depends on jobs permission even with an empty catalog`, () => {
    assert.equal(eligible(issue, { ...machine, workflows: [] }), true)
    assert.equal(eligible(issue, { ...machine, jobs: false }), false)
    assert.equal(eligible(issue, { ...machine, jobs: false, workflows: [] }), false)
  })
}

test('L2-002 workflows require an exact advertised key regardless of jobs permission', () => {
  for (const jobs of [false, true]) {
    const worker = { ...machine, jobs }
    assert.equal(eligible(workflow, worker), true)
    assert.equal(eligible(workflow, { ...worker, workflows: [] }), false)
    for (const workflowKey of ['deploy@1', 'deploy', 'Deploy@2', 'deploy@2 ', '', 2, null, undefined]) {
      assert.equal(eligible({ ...workflow, workflowKey }, worker), false)
    }
    assert.equal(eligible({ ...job, type: 'workflow' }, worker), false)
  }
})

test('L2-002 missing or malformed inputs and unknown types return false', () => {
  assert.equal(eligible(), false)
  assert.equal(eligible(job), false)
  for (const invalid of [undefined, null, false, 1, 'job', {}, []]) {
    assert.equal(eligible(invalid, machine), false)
    assert.equal(eligible(job, invalid), false)
  }
  for (const type of ['task', 'Job', 'toString', '', null, undefined, 1]) {
    assert.equal(eligible({ ...workflow, type }, machine), false)
  }
})

test('L2-002 unreadable input fields return false without throwing', () => {
  const unreadable = {
    get key() {
      throw new Error('unreadable key')
    },
  }
  assert.equal(eligible(job, { ...machine, workflows: [unreadable] }), false)
})
