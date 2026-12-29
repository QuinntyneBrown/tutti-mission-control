// Acceptance Test
// Traces to: L2-017 AC3, L2-018 AC1-3, AC5-6
// Description: MetricTile renders custom card titles, downsampled telemetry Table/List views with collapsible Sources breakdown, full-resolution Chart with source intersection, Review playhead clipping, clean card removal and WCAG 2.2 AA compliance.
import test from 'node:test'
import assert from 'node:assert/strict'
import { owner, pair } from './server.mjs'

test('MetricTile renders custom title, 1m/5m Table and List views, collapsible Sources, source intersection, Review clipping and WCAG 2.2 AA', async t => {
  const host = await owner(t)
  const { page, click, post } = host
  const alpha = await pair(host)
  const beta = await pair(host)
  await alpha.send('advertise', { name: 'Alpha', jobs: true, reachable: true })
  await beta.send('advertise', { name: 'Beta', jobs: true, reachable: true })

  // Anchor timestamps inside a single past 5-minute bucket so 1m vs 5m differ deterministically
  const base = Date.UTC(2026, 11, 29, 4, 4, 50)
  const at = (sec) => new Date(base + sec * 1000).toISOString()
  let obsSeq = 1
  const obs = (m, iso, key, count) => m.send('observe', {
    id: `m-${obsSeq++}`, source: m.id, at: iso, run: '', job: '', key, value: { count },
  })

  // Historical points in [04:02:10Z .. 04:04:45Z] for Review 1m vs 5m bucket + playhead clipping
  await obs(alpha, at(-150), 'active', 9) // 04:02:20Z (inside 5m bucket, outside 1m bucket)
  await obs(alpha, at(-40), 'active', 2)  // 04:04:10Z
  await obs(alpha, at(-20), 'active', 7)  // 04:04:30Z
  await obs(alpha, at(-5), 'active', 4)   // 04:04:45Z
  await obs(alpha, at(-10), 'waiting', 1) // 04:04:40Z

  // Recent Live points (Alpha current, Beta stale > 120s) for Live Partial + collapsible Sources
  const now = Date.now()
  await obs(alpha, new Date(now - 10_000).toISOString(), 'active', 5)
  await obs(beta, new Date(now - 160_000).toISOString(), 'active', 8)

  // Save a layout with custom-titled Chart (Alpha-scoped), 1m Table, and 5m List
  const chartId = crypto.randomUUID()
  const tableId = crypto.randomUUID()
  const listId = crypto.randomUUID()
  const saved = await post('boards/home/layout', {
    revision: 0, range: 15, machine: '', run: '', table: false, faults: false,
    tiles: [
      { id: chartId, type: 'chart', x: 0, y: 0, w: 12, h: 4, title: 'Alpha trend', source: alpha.id, metrics: ['active'] },
      { id: tableId, type: 'table', x: 0, y: 4, w: 6, h: 4, title: 'One-minute summary', summaryMinutes: 1, metrics: ['active', 'waiting'] },
      { id: listId, type: 'list', x: 6, y: 4, w: 6, h: 4, title: 'Five-minute digest', summaryMinutes: 5, metrics: ['active'] },
    ],
  })
  assert.equal(saved.status(), 200)

  await page.reload()
  await page.getByRole('heading', { name: 'Alpha trend' }).waitFor()
  await page.getByRole('heading', { name: 'One-minute summary' }).waitFor()
  await page.getByRole('heading', { name: 'Five-minute digest' }).waitFor()

  // Live Table shows Partial (Alpha current, Beta stale > 120s) and collapsible Sources breakdown
  const tableCard = page.locator(`[data-tile-id="${tableId}"]`)
  await tableCard.locator('.telemetry-table').waitFor()
  const liveTableActive = tableCard.locator('[data-metric="active"]')
  await liveTableActive.locator('.telemetry-reading__state[data-status="Partial"]').waitFor()
  const sourcesDetails = liveTableActive.locator('details.telemetry-sources')
  await sourcesDetails.locator('summary', { hasText: 'Sources' }).click()
  const sourcesText = await sourcesDetails.innerText()
  assert.match(sourcesText, /Alpha/)
  assert.match(sourcesText, /Beta/)
  assert.match(sourcesText, /Stale/i)

  // WCAG 2.2 AA axe scan in Live (dark & light) with Sources expanded
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  for (const theme of ['dark', 'light']) {
    if ((await page.locator('.console').getAttribute('data-theme')) !== theme) {
      await click('Switch theme')
      await page.locator(`.console[data-theme="${theme}"]`).waitFor()
      await page.waitForTimeout(250)
    }
    const violations = await page.evaluate(async () => {
      const res = await axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })
      return res.violations.map(v => [v.id, v.nodes[0]?.target, v.nodes[0]?.failureSummary])
    })
    assert.deepEqual(violations, [], `MetricTile (${theme}) axe violations`)
  }

  // Live source intersection: filtering dashboard to Beta must not leak Alpha readings
  const chartCard = page.locator(`[data-tile-id="${chartId}"]`)
  await page.getByLabel('Machine filter').selectOption(beta.id)
  await chartCard.getByText(/Outside dashboard filter/i).waitFor()
  assert.equal(await chartCard.locator('.metric__bars span').count(), 0)
  await page.getByLabel('Machine filter').selectOption('')

  // Review over [04:01:00Z, 04:04:55Z] scoped to Alpha: verify 1m (2-7) vs 5m (2-9) and playhead clipping
  await click('Review interval')
  await page.getByRole('dialog').getByRole('combobox', { name: 'Machine' }).selectOption(alpha.id)
  await page.getByLabel('Start (UTC)').fill(at(-230))
  await page.getByLabel('End (UTC)').fill(at(5))
  await click('Load interval')
  const seek = page.getByLabel('Playhead UTC')
  await seek.fill(at(0))
  await seek.press('Tab')

  await tableCard.locator('[data-metric="active"] .telemetry-reading__state[data-status="Current"]').waitFor()
  const revTableText = await tableCard.locator('[data-metric="active"]').innerText()
  assert.match(revTableText, /4/)
  assert.match(revTableText, /2.*7/)

  const listCard = page.locator(`[data-tile-id="${listId}"]`)
  await listCard.locator('.telemetry-list').waitFor()
  const revListText = await listCard.locator('[data-metric="active"]').innerText()
  assert.match(revListText, /4/)
  assert.match(revListText, /2.*9/)

  // Chart retains full-resolution samples (4 points)
  assert.equal(await chartCard.locator('.metric__bars span').count(), 4)

  // Moving playhead earlier to 04:04:20Z hides later points (-20s val=7, -5s val=4)
  await seek.fill(at(-30))
  await seek.press('Tab')
  await page.waitForFunction((id) => {
    const el = document.querySelector(`[data-tile-id="${id}"] .metric__bars`)
    return el && el.querySelectorAll('span').length === 2
  }, chartId)

  // Return to live & delete chart tile cleanly
  await click('Return to live')
  await click('Edit layout')
  await click('Delete Alpha trend')
  await page.waitForFunction((id) => !document.querySelector(`[data-tile-id="${id}"]`), chartId)
})
