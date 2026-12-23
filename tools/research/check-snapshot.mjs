// Run after npm run build. Watch one pointer position through an ordinary Factory refresh.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { owner, pair } from '../../tests/server.mjs'

const output = 'test-results/mission-control-study'
const cleanup = []
mkdirSync(output, { recursive: true })
const now = Date.parse('2026-12-23T08:00:00Z')
const at = secondsAgo => new Date(now - secondsAgo * 1000).toISOString()
const recent = Array.from({ length: 100 }, (_, i) => {
  const age = (i + 1) * 120
  const failed = i === 9
  return {
    kind: failed ? 'review' : 'test', status: failed ? 'Failed' : 'Succeeded',
    createdAt: at(age), startedAt: at(age - 15), completedAt: at(age - (failed ? 60 : 45))
  }
})

try {
  const host = await owner({ after: fn => cleanup.push(fn) })
  const { page } = host
  const source = await pair(host, 'Source')
  await page.setViewportSize({ width: 1440, height: 940 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const report = async (jobs, queued) => {
    const counts = { succeeded: 99, failed: 1, cancelled: 0, queued, blocked: 0, running: 0 }
    const response = await source.send('advertise', {
      name: 'Source', reachable: true, jobs: true, peers: [],
      factory: { cpu: 8, accepting: true, slots: 2, counts, recent: jobs }
    })
    assert.ok(response.ok())
  }
  await report(recent, 0)
  await page.reload()
  const marks = page.locator('.factory__matrix > button')
  const mark = marks.nth(90)
  const panel = page.locator('.factory__panel').filter({ has: page.getByRole('heading', { name: 'Job activity' }) })
  const key = panel.locator('.factory__key')
  await mark.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await mark.hover()
  const read = async label => {
    const position = await mark.boundingBox()
    const hovered = await mark.evaluate(el => el.matches(':hover'))
    const text = await key.innerText()
    const failed = await marks.evaluateAll(nodes => nodes.findIndex(n => n.dataset.status === 'Failed') + 1)
    await panel.screenshot({ path: output + '/inspection-' + label + '.png', animations: 'disabled' })
    console.log(label, { hovered, text, failed })
    return position
  }
  await key.getByText(/91 of 100/).waitFor()
  const description = await key.innerText()
  const before = await read('before')
  const next = { kind: 'design', status: 'Queued', createdAt: at(0), startedAt: null, completedAt: null }
  await report([next, ...recent.slice(0, 99)], 1)
  // Let the application poll. Do not reload, scroll or move the pointer.
  await page.locator('[data-new-report]').waitFor({ timeout: 15000 })
  const after = await read('after')
  assert.deepEqual(after, before)
  assert.equal(await key.innerText(), description)
  assert.equal(await mark.getAttribute('data-status'), 'Failed')
  await host.click('Show latest')
  await page.locator('.factory__jobs tbody tr').filter({ hasText: 'Queued' }).waitFor()
  assert.equal(await mark.getAttribute('data-status'), 'Succeeded')
  assert.equal(await marks.nth(89).getAttribute('data-status'), 'Failed')
  console.log('Position 91 stayed fixed through refresh. Show latest moved the failure to 90.')
} finally {
  for (const fn of cleanup.reverse()) await fn()
}
