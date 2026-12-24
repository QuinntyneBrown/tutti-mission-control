// Acceptance Test
// Traces to: L2-006 AC1 and AC10–18, L2-012 AC2–5, L2-013 AC1 and AC4,
// L2-014 AC3–6, L2-015 AC3–6, L2-016 AC1–2 and AC6–9, L2-017 AC1–5 and L2-018 AC1–6
// Description: Configure card title, 12-column coordinates, width presets and independent telemetry series in Card settings over the in-place edit grid.
import { before, after, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'

let browser
before(async () => { browser = await chromium.launch() })
after(async () => { await browser?.close() })

async function sample(t, ref, width = 1280, theme = 'dark') {
  const page = await browser.newPage({ viewport: { width, height: 875 }, hasTouch: true, reducedMotion: 'reduce' })
  const problems = []
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('request', (r) => { if (/^https?:/.test(r.url())) problems.push('Unexpected remote request') })
  page.setDefaultTimeout(4500)
  t.after(async () => { await page.close(); assert.deepEqual(problems, []) })
  const button = (name) => page.getByRole('button', { name, exact: true })
  const field = (name) => page.getByLabel(name, { exact: true })
  const tile = (id) => page.locator('[data-tile-id="' + id + '"]')
  const save = async () => {
    await button('Save layout').click()
    await page.locator('[data-edit-toolbar]').waitFor({ state: 'detached' })
  }
  await page.goto(pathToFileURL('docs/mocks/' + ref + '.html') + '?chrome=0&theme=' + theme)
  return { page, button, field, tile, save }
}

test('Static Card settings mocks render the focused Card settings modal over the in-place 12-column edit grid', () => {
  const settingsMocks = [
    'configure.html', 'table.html', 'list.html', 'source.html', 'presentation.html',
    'swap.html', 'bucket.html', 'resolution.html', 'title.html', 'long-title.html',
    'empty-metrics.html', 'limit.html', 'maximum.html', 'invalid-format.html',
    'invalid-metric.html', 'invalid-scope.html', 'invalid-settings.html',
    'repeated-id.html', 'restore.html', 'summary-only.html', 'label-collision.html',
    'two-charts.html', 'in-review.html'
  ]
  for (const file of settingsMocks) {
    const html = readFileSync('docs/mocks/dialogs/layout/' + file, 'utf8')
    assert.ok(html.includes('class="tile-grid-stage"'), file + ' missing tile-grid-stage')
    assert.ok(html.includes('data-edit-toolbar="true"'), file + ' missing in-place edit toolbar')
    assert.ok(html.includes('data-card-settings-modal="true"'), file + ' missing Card settings modal')
    assert.ok(html.includes('data-width-preset="12"'), file + ' missing width presets')
    assert.ok(!html.includes('layout-plan__tile'), file + ' still contains legacy layout preview modal')
  }
  for (const file of ['duplicate.html', 'invalid-definition.html', 'metrics-changed.html']) {
    const html = readFileSync('docs/mocks/dialogs/layout/' + file, 'utf8')
    assert.ok(html.includes('data-edit-toolbar="true"'), file + ' missing in-place edit toolbar')
    assert.ok(!html.includes('layout-plan__tile'), file + ' still contains legacy layout preview modal')
  }
  const patterns = readFileSync('docs/design-system/patterns/mission-control.html', 'utf8')
  assert.match(patterns, /12-column|12-cell/i)
  assert.match(patterns, /Card settings/i)
  assert.match(patterns, /inert|read-only/i)
})

test('Per-instance display, source, geometry and metric order survive undo, save and reload on a phone', async (t) => {
  const { page, button, field, save } = await sample(t, 'pages/live/default', 360)
  await button('Edit layout').tap()
  await button('Add tile').tap()
  const firstId = await page.locator('[data-grid] > [data-tile-id]').last().getAttribute('data-tile-id')
  await page.locator(`[data-tile-id="${firstId}"] [data-card-settings]`).tap()
  await field('Card title').fill('Desk comparison')
  await page.locator('[data-width-preset="8"]').tap()
  await field('Presentation').selectOption('Table')
  await field('Source').selectOption('MC-07')
  await button('Move Waiting first').tap()
  await button('Apply').tap()
  await page.locator('[role="dialog"]').waitFor({ state: 'detached' })
  await button('Undo change').tap()
  await button('Redo change').tap()
  await button('Add tile').tap()
  const secondId = await page.locator('[data-grid] > [data-tile-id]').last().getAttribute('data-tile-id')
  await page.locator(`[data-tile-id="${secondId}"] [data-card-settings]`).tap()
  await field('Card title').fill('Other reporter')
  await field('Source').selectOption('MC-12')
  await field('Waiting jobs').uncheck()
  await button('Apply').tap()
  await page.locator('[role="dialog"]').waitFor({ state: 'detached' })
  await save()
  await page.reload()
  const table = page.locator('[data-kind="Telemetry table"] [data-count-brief] table')
  assert.deepEqual(await table.locator('tbody th').allTextContents(), ['Waiting', 'Active'])
  assert.match(await table.innerText(), /Studio.*MC-07/s)
  const chart = page.locator('[data-kind="Telemetry chart"]')
  assert.match(await chart.innerText(), /Air.*MC-12/s)
  assert.equal(await chart.locator('[data-count-metric=waiting]').count(), 0)
  assert.ok(await chart.locator('[data-series-mark=active]').count() > 0)
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('mission-demo-layout:Home lab')))
  assert.equal(stored.tiles.length, 6)
  assert.equal(stored.tiles.find((tile) => tile.id === firstId).w, 8)
  assert.doesNotMatch(JSON.stringify(stored), /samples|records|credentials|password|observations|jobs":|token|history/)
})

test('Reject an empty selection in Card settings and return to the unchanged card on Escape', async (t) => {
  const { page, button, field } = await sample(t, 'dialogs/layout/configure')
  assert.equal(await page.locator('[data-card-settings-modal]').count(), 1)
  assert.equal(await page.locator('[data-series-editor]:visible').count(), 1)
  await field('Waiting jobs').uncheck()
  await field('Active jobs').uncheck()
  await button('Apply').click()
  assert.match(await page.locator('[data-series-error]').innerText(), /at least one/i)
  await page.keyboard.press('Escape')
  await page.locator('[role="dialog"]').waitFor({ state: 'detached' })
  assert.ok(await page.locator('[data-tile-id="settings"] [data-card-settings]').evaluate((el) => el === document.activeElement))
  await page.locator('[data-tile-id="settings"] [data-card-settings]').click()
  assert.ok(await field('Active jobs').isChecked())
  assert.ok(await field('Waiting jobs').isChecked())
})

test('A selection of 501 is rejected in place, and 500 distinct approved identifiers can be applied', async (t) => {
  const { page, button, field, save } = await sample(t, 'dialogs/layout/limit')
  assert.equal(await page.locator('[data-series-total]').count(), 1)
  assert.match(await page.locator('[data-series-total]').innerText(), /501/)
  await button('Apply').click()
  assert.match(await page.locator('[data-series-error]').innerText(), /500/)
  await field('Include board total').uncheck()
  assert.match(await page.locator('[data-series-total]').innerText(), /500 of 500/)
  await button('Apply').click()
  await page.locator('[role="dialog"]').waitFor({ state: 'detached' })
  await save()
  assert.match(await page.locator('[data-kind="Telemetry chart"]').innerText(), /500 identifiers/)
})

test('Each chart, table and list follows the same playhead without leaking a later observation', async (t) => {
  const { page, field, button } = await sample(t, 'pages/review/series')
  const clock = field('Playhead')
  for (const time of [360, 240, 301, 119]) {
    await clock.fill(String(time))
    const current = page.locator('[data-count-panel]')
    assert.equal(await current.count(), 3)
    assert.deepEqual(await current.evaluateAll((els) => els.map((e) => JSON.parse(e.dataset.input).until)), [time, time, time])
    assert.ok(await page.locator('[data-series-mark],[data-metric-time],[data-observed]:visible').evaluateAll((els, now) =>
      els.every((el) => Number(el.dataset.at || el.dataset.metricTime || el.dataset.observed || 0) <= now), time))
    const values = page.locator('[data-count-brief]:visible')
    assert.equal(await values.count(), 2)
    if (time === 301) assert.match(await values.first().innerText(), /Stale/)
    if (time === 119) assert.match(await values.last().innerText(), /No measurement/)
    assert.equal(await page.locator('[data-count-brief] table:visible').count(), 1)
    assert.equal(await page.locator('[data-count-brief] ul:visible').count(), 1)
  }
  assert.ok(await button('New job').isDisabled())
})

test('Matching charts share one reading until the last consumer leaves, and changing the resolution splits it', async (t) => {
  const { page, button, field, tile, save } = await sample(t, 'pages/live/series-share')
  const grid = page.locator('[data-grid]')
  const count = () => grid.getAttribute('data-series-groups')
  assert.equal(await count(), '1')
  await tile('trend').locator('[data-count-disclose]').click()
  assert.match(await tile('trend').innerText(), /3 tiles/)
  await button('Edit layout').click()
  await page.locator('[data-tile-id="trend"] [data-card-settings]').click()
  await field('Presentation').selectOption('Table')
  await button('Apply').click()
  await page.locator('[role="dialog"]').waitFor({ state: 'detached' })
  await save()
  assert.equal(await count(), '2')
  await button('Edit layout').click()
  for (const id of ['compare', 'expanded', 'trend']) {
    await page.locator(`[data-tile-id="${id}"] [data-card-delete]`).click()
  }
  await save()
  assert.equal(await count(), '0')
  assert.equal(await page.locator('[data-count-panel]').count(), 0)
  assert.ok(await button('Maximize Events').isVisible())
})

test('A chart retains four readings while the one-minute table reports minimum, maximum and last', async (t) => {
  const { page, tile } = await sample(t, 'pages/live/series-bucket')
  const chart = tile('trend')
  assert.equal(await chart.locator('[data-series-mark=active]').count(), 4)
  await chart.locator('[data-count-view=table]').click()
  assert.deepEqual(await chart.locator('[data-count-grid] tbody tr td:first-of-type b').allTextContents(), ['5', '2', '9', '4'])
  const value = tile('latest').locator('[data-latest-metric=active] [data-low]')
  assert.deepEqual(await value.evaluate((el) => [el.dataset.low, el.dataset.high, el.dataset.last]), ['2', '9', '5'])
  assert.match(await tile('latest').innerText(), /Studio.*MC-07.*10:14:56 UTC/s)
  assert.match(await page.locator('[data-kind="Telemetry list"]').innerText(), /Current/)
})

test('Duplicate registrations and malformed, textual, unknown and unauthorized inputs retain the previous settings', async (t) => {
  const { page, field, button, save } = await sample(t, 'dialogs/layout/duplicate')
  assert.equal(await page.locator('[data-tile-type] option').filter({ hasText: 'Telemetry chart' }).count(), 1)
  assert.match(await page.locator('[data-register-issue]').innerText(), /twice/)
  for (const [key, explanation] of [
    ['invalid-format', /text/],
    ['invalid-metric', /unrecognized/],
    ['invalid-settings', /could not be read/],
    ['invalid-scope', /outside the board/]
  ]) {
    await page.goto(pathToFileURL('docs/mocks/dialogs/layout/' + key + '.html') + '?chrome=0')
    assert.match(await page.locator('[data-series-error]').innerText(), explanation)
    await button('Apply').click()
    assert.ok(await button('Use previous selection').isVisible())
    await button('Use previous selection').click()
    assert.equal(await field('Source').inputValue(), '')
    assert.ok(await field('Active jobs').isChecked())
    assert.ok(await field('Waiting jobs').isChecked())
    await button('Apply').click()
    await page.locator('[role="dialog"]').waitFor({ state: 'detached' })
    await save()
  }
})

test('Partial and missing readings identify the current contributors and keep old values outside the total', async (t) => {
  const { tile } = await sample(t, 'pages/live/series-partial')
  const row = tile('latest').locator('[data-latest-metric=active]')
  assert.match(await row.innerText(), /0 jobs.*Partial.*1 of 2/s)
  const source = row.locator('[data-contributing-sources]')
  assert.equal(await source.count(), 1)
  assert.equal(await source.textContent(), 'Air · MC-12')
  await row.locator('summary').click()
  assert.match(await row.innerText(), /Studio.*MC-07.*2 jobs.*10:09:00.*Stale/s)
  const missing = tile('latest').locator('[data-latest-metric=waiting]')
  assert.match(await missing.innerText(), /No measurement/)
  assert.doesNotMatch(await missing.innerText(), /0 jobs/)
})

test('A source-scoped chart cannot broaden a dashboard filter or display another machine’s observations', async (t) => {
  const { field, tile } = await sample(t, 'pages/live/series-pins', 768)
  await field('Machine filter').selectOption('MC-07')
  assert.match(await tile('other').innerText(), /outside the dashboard selection/)
  assert.equal(await tile('other').locator('[data-series-mark]:visible').count(), 0)
  assert.ok(await tile('trend').locator('[data-series-mark]:visible').count() > 0)
  await field('Machine filter').selectOption('')
  assert.ok(await tile('other').locator('[data-series-mark]:visible').count() > 0)
  assert.match(await tile('other').innerText(), /Air.*MC-12/s)
})

test('Replacing unsupported saved settings preserves 12-column geometry without mounting untrusted content', async (t) => {
  const { page, button, save } = await sample(t, 'pages/live/default')
  await page.evaluate(() => {
    const tiles = [...document.querySelectorAll('[data-tile-id]')].map((el) => JSON.parse(el.dataset.tile))
    tiles.splice(2, 0, { id: 'bad', title: 'Old chart', kind: 'Telemetry chart', wide: true, tall: false, metric: 'unknown', component: 'external.invalid/example' })
    localStorage.setItem('mission-demo-layout:Home lab', JSON.stringify({ revision: 7, tiles }))
  })
  await page.reload()
  const unknown = page.locator('[data-tile-id=bad]')
  assert.match(await unknown.innerText(), /unavailable/i)
  assert.equal(await unknown.locator('[data-count-panel]').count(), 0)
  await button('Edit layout').click()
  await page.locator('[data-tile-id="bad"] [data-card-settings]').click()
  assert.equal(await page.locator('[data-repair-settings]:visible').count(), 1)
  await button('Replace with a chart').click()
  assert.equal(await page.locator('[data-card-w]').inputValue(), '12')
  await button('Apply').click()
  await page.locator('[role="dialog"]').waitFor({ state: 'detached' })
  await save()
  assert.equal(await unknown.locator('[data-count-panel]').count(), 1)
  assert.doesNotMatch(await page.evaluate(() => localStorage.getItem('mission-demo-layout:Home lab')), /external\.invalid|component|unknown/)
})

test('Resolving the limit by dropping a metric keeps the board total and all remaining scoped keys', async (t) => {
  const { page, field, button, save } = await sample(t, 'dialogs/layout/limit')
  await field('Waiting jobs').uncheck()
  assert.match(await page.locator('[data-series-total]').innerText(), /251 of 500/)
  await button('Apply').click()
  await page.locator('[role="dialog"]').waitFor({ state: 'detached' })
  await save()
  const chart = page.locator('[data-kind="Telemetry chart"]')
  assert.match(await chart.innerText(), /251 identifiers/)
  await button('Edit layout').click()
  await page.locator('[data-tile-id="settings"] [data-card-settings]').click()
  assert.equal(await field('Include board total').isChecked(), true)
  assert.equal(await field('Waiting jobs').isChecked(), false)
})

test('Card settings mocks pass WCAG 2.2 AA axe checks in dark and light themes', async (t) => {
  for (const ref of ['dialogs/layout/configure', 'dialogs/layout/limit', 'dialogs/layout/in-review']) {
    for (const theme of ['dark', 'light']) {
      const { page } = await sample(t, ref, 1280, theme)
      await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
      const violations = await page.evaluate(async () =>
        (await axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }))
          .violations.map((v) => [v.id, v.nodes[0]?.target, v.nodes[0]?.failureSummary])
      )
      assert.deepEqual(violations, [], `${ref} (${theme}) axe violations`)
    }
  }
})
