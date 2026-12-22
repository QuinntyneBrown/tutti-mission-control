// Acceptance Test
// Traces to: L2-001 AC5, L2-004 AC6, AC8, AC9, AC13
// Description: Round-trip generated jobs through separate .NET processes and a shared board.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile, execFileSync } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

test('Any eligible job survives concurrent retries and restart', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'job-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const db = join(dir, 'board.db')
  execFileSync('dotnet', ['build', 'backend/ReceiptProbe', '-c', 'Release'], { stdio: 'inherit' })
  const { serializeSubmitJob, deserializeJobReceipt } = await import('tutti-missioncontrol-messages')
  const send = async (json, board = 'one') => (await promisify(execFile)('dotnet',
    ['backend/ReceiptProbe/bin/Release/net10.0/ReceiptProbe.dll', db, board, json])).stdout.trim()
  const job = { submissionId: 'retry', prompt: '  Build 🎻\nsecond line' }
  const payload = serializeSubmitJob(job)
  const [first, retry] = await Promise.all([send(payload), send(payload)])
  const receipt = deserializeJobReceipt(first)
  assert.equal(receipt.status, 'Ready')
  assert.ok(Date.parse(receipt.createdAt))
  assert.equal(retry, first)
  assert.equal(await send(payload), first)
  assert.equal(await send(serializeSubmitJob({ ...job, prompt: job.prompt + ' ' })), 'conflict')
  for (const bad of ['{', '{}', JSON.stringify({ ...job, board: 'two' }),
    serializeSubmitJob({ ...job, submissionId: ' ' }), serializeSubmitJob({ ...job, submissionId: 'bad', prompt: '\t' })])
    assert.equal(await send(bad), 'invalid')
  const other = deserializeJobReceipt(await send(payload, 'two'))
  assert.notEqual(other.itemId, receipt.itemId)
  const store = new DatabaseSync(db, { readOnly: true })
  t.after(() => store.close())
  assert.equal(store.prepare('SELECT count(*) n FROM jobs').get().n, 2)
  assert.equal(store.prepare('SELECT count(*) n FROM history').get().n, 2)
  const query = store.prepare('SELECT j.id, title, prompt, machine, j.status, h.status, h.at FROM jobs j JOIN history h ON j.id=h.job WHERE board=?')
  query.setReturnArrays(true)
  assert.deepEqual(query.all('one'), [[receipt.itemId, 'Build 🎻', job.prompt, null, 'Ready', 'Ready', receipt.createdAt]])
})
