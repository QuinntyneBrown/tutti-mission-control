// Run from the repo root after npm run build. Only the disposable test host receives data.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { measureDashboard, measureGrid } from './measure-dashboard.mjs'
import { owner, pair } from '../../tests/server.mjs'

const output = 'test-results/mission-control-study'
const cleanup = []
mkdirSync(output, { recursive: true })
const desktop = { width: 1440, height: 940 }
const phone = { width: 360, height: 800 }

try {
  const host = await owner({ after: fn => cleanup.push(fn) })
  const { page, click, post } = host
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const source = await pair(host, 'Source')
  const now = Math.floor(Date.now() / 1000) * 1000
  const at = secondsAgo => new Date(now - secondsAgo * 1000).toISOString()
  const recent = Array.from({ length: 100 }, (_, i) => {
    const status = ['Queued', 'Blocked', 'Running', 'Running'][i]
      ?? ([5, 6, 7, 34, 89].includes(i) ? 'Failed' : i === 51 ? 'Cancelled' : 'Succeeded')
    const age = 30 + 180 * i
    return {
      kind: ['design', 'review', 'test', 'implement'][i % 4],
      status,
      createdAt: at(age),
      startedAt: i < 2 ? null : at(age - 20),
      completedAt: i < 4 ? null : at(age - 30 - (i * 7) % 110)
    }
  })
  const counts = { succeeded: 112, failed: 9, cancelled: 3, queued: 1, blocked: 1, running: 2 }
  const peers = [
    { nodeId: randomUUID(), name: 'Peer 1', status: 'online', accepting: true, unreachable: false,
      cpu: 72, freeSlots: 1, totalSlots: 1 },
    { nodeId: randomUUID(), name: 'Peer 2', status: 'online', accepting: false, unreachable: false,
      cpu: 0, freeSlots: 2, totalSlots: 2 }
  ]
  const report = await source.send('advertise', {
    name: 'Source', reachable: true, jobs: true, peers,
    factory: { cpu: 13, accepting: true, slots: 2, counts, recent }
  })
  assert.ok(report.ok())
  const receipt = await post('boards/home/jobs', { submissionId: 'sample', prompt: 'Compare public charts' })
  const { itemId } = await receipt.json()
  assert.ok(itemId)
  assert.ok((await source.send('claim', { requestId: 'test' })).ok())

  // Place the synthetic submission and claim before the replay window's first event.
  const fixture = new DatabaseSync(host.db)
  try {
    fixture.prepare('UPDATE jobs SET created=? WHERE id=?').run(at(875), itemId)
    const history = fixture.prepare('UPDATE history SET at=? WHERE job=? AND status=?')
    history.run(at(875), itemId, 'Ready')
    history.run(at(860), itemId, 'Claimed')
  } finally {
    fixture.close()
  }
  // Two transitions deliberately share the same observation time.
  const events = [
    [840, 'A', 'Queued'], [780, 'A', 'Running'], [740, 'B', 'Queued'],
    [640, 'C', 'Blocked'], [600, 'D', 'Queued'], [590, 'B', 'Running'],
    [550, 'A', 'Succeeded'], [355, 'C', 'Queued'], [290, 'D', 'Running'],
    [235, 'B', 'Failed'], [235, 'C', 'Running'], [185, 'E', 'Queued'],
    [125, 'D', 'Succeeded'], [65, 'F', 'Blocked'], [20, 'E', 'Running']
  ]
  for (const [index, [age, job, status]] of events.entries()) {
    const response = await source.send('observe', {
      source: source.id, id: String(index), run: itemId, job, at: at(age), key: 'state', value: { status }
    })
    assert.ok(response.ok(), 'Observation ' + index)
  }

  const capture = async (name, viewport = desktop) => {
    await page.setViewportSize(viewport)
    await page.mouse.move(0, 0)
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: output + '/' + name + '.png', animations: 'disabled' })
  }
  await page.reload()
  await page.getByText('Last 100 jobs', { exact: true }).waitFor()
  await capture('factory')
  if (process.argv.includes('--measure')) await measureDashboard(page, 'factory')
  await capture('factory-phone', phone)
  if (process.argv.includes('--reflow')) await measureGrid(page, output)
  const marks = page.locator('.factory__matrix > button')
  const box = await marks.first().boundingBox()
  const focusable = await marks.evaluateAll(nodes => nodes.filter(node => node.tabIndex >= 0).length)
  assert.equal(focusable, 1)
  assert.ok(box.width>=24 && box.height>=24)
  console.log('Phone mark size in CSS pixels', box?.width, box?.height, 'Tab stops', focusable)
  await page.getByLabel('Filter recent jobs').selectOption('Failed')
  const rows = page.locator('.factory__jobs tbody tr')
  await page.locator('.factory__jobs tbody tr').filter({ hasText: 'Failed' }).first().waitFor()
  assert.equal(await rows.count(), 5)
  assert.equal(await marks.count(), 100)
  assert.match(await page.locator('[data-ledger-outcome]').innerText(), /9 of 124 finished/)
  console.log('Filtered table rows', await rows.count(), 'activity marks', await marks.count())
  await page.setViewportSize(desktop)
  await click('Live')
  await page.getByRole('heading', { name: 'Job counts' }).waitFor()
  await capture('live')
  if (process.argv.includes('--measure')) await measureDashboard(page, 'live')
  await click('Table')
  const measurements = page.getByRole('region', { name: 'Job count history' }).locator('tbody tr')
  await measurements.last().waitFor()
  assert.equal(await measurements.count(), new Set(events.map(([age]) => age)).size)
  assert.equal(await measurements.locator('td:first-of-type .job-count__sub').count(), events.length)
  console.log('Job count observations', await measurements.count())
  const c = measurements.filter({ hasText: at(235) })
  console.log('Wait for C after 285 s blocked and 120 s queued', await c.locator('td').last().innerText())
  await click('Chart')
  await click('Review interval')
  await page.getByRole('dialog').getByRole('combobox', { name: 'Machine' }).selectOption(source.id)
  await page.getByLabel('Start (UTC)').fill(at(900))
  await page.getByLabel('End (UTC)').fill(at(0))
  await click('Load interval')
  await page.getByLabel('Playhead UTC').waitFor()
  await click('Jump to fault')
  await page.getByText(at(235), { exact: true }).first().waitFor()
  await capture('review')
  if (process.argv.includes('--measure')) await measureDashboard(page, 'review')
  const axis = page.locator('.job-count__time')
  console.log('Review axis inside initial tile viewport', await axis.evaluate(el =>
    el.getBoundingClientRect().bottom <= el.closest('section').getBoundingClientRect().bottom))
  const failureInView = await page.locator('.dashboard__event').filter({ hasText: 'Failed' }).evaluate(el =>
    el.getBoundingClientRect().bottom <= el.closest('section').getBoundingClientRect().bottom)
  console.log('Selected failure in view after jump', failureInView)
  const instant = page.getByLabel('Playhead UTC')
  assert.equal(Date.parse(await instant.inputValue()), Date.parse(at(235)))
  const tied = await page.locator('.dashboard__event').filter({
    has: page.locator('time[datetime="' + at(235) + '"]')
  }).allTextContents()
  assert.equal(tied.length, 2)
  assert.equal(failureInView, true)
  await page.locator('.event-log__selected').getByText('Command · Claimed').waitFor()
  console.log('Selected instant', tied)
  await click('Previous event')
  await page.getByText(at(290), { exact: true }).first().waitFor()
  await click('Next event')
  await page.getByText(at(235), { exact: true }).first().waitFor()
  // Simulate another reporter with no recent activity. Neither source is a real computer.
  const other = await pair(host, 'Second source')
  const empty = Object.fromEntries(Object.keys(counts).map(key => [key, 0]))
  assert.ok((await other.send('advertise', {
    name: 'Second source', reachable: true, jobs: true, peers: [],
    factory: { cpu: null, accepting: false, slots: 1, counts: empty, recent: [] }
  })).ok())
  await page.reload()
  const sources = page.getByLabel('Factory source')
  await sources.selectOption(source.id)
  const filter = page.getByLabel('Filter recent jobs')
  await filter.selectOption('Failed')
  await sources.selectOption(other.id)
  await page.getByText('No recent jobs', { exact: true }).first().waitFor()
  assert.equal(await filter.inputValue(), '')
  console.log('Outcome filter after a source change', await filter.inputValue() || 'All')

  await page.goto(pathToFileURL('docs/mocks/pages/live/factory-long.html').href + '?theme=dark&chrome=0')
  await page.getByRole('heading', { name: 'Job activity' }).waitFor()
  await page.locator('main [data-job][tabindex="0"]').press('End')
  await capture('factory-mock')
  console.log('Saved sample screenshots in', output)
} finally {
  for (const fn of cleanup.reverse()) await fn()
}
