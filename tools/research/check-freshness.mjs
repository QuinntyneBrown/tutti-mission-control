// Exercise two sources at different cadences on a new disposable board. No production credentials.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { owner, pair } from '../../tests/server.mjs'

const output = 'test-results/mission-control-study'
const cleanup = []
mkdirSync(output, { recursive: true })
try {
  const host = await owner({ after: fn => cleanup.push(fn) })
  const { page } = host
  await page.setViewportSize({ width: 1440, height: 940 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const a = await pair(host, 'First source')
  const b = await pair(host, 'Second source')
  const now = Math.floor(Date.now() / 1000) * 1000
  const at = age => new Date(now - age * 1000).toISOString()
  // Neither source has submitted a Waiting measurement. One report from B arrives out of order.
  const readings = [[a, 360, 2], [b, 240, 1], [b, 180, 2], [b, 90, 0], [b, 15, 0], [b, 210, 6]]
  for (const [source, age, count] of readings) {
    const result = await source.send('observe', {
      id: String(age), source: source.id, at: at(age), key: 'active', job: '', run: '', value: { count }
    })
    assert.ok(result.ok(), 'Fixture report at ' + age)
  }
  await page.reload()
  await page.getByRole('heading', { name: 'Job counts' }).waitFor()
  await page.getByText(at(15), { exact: false }).first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  const tile = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Job counts' }) }).last()
  const filter = page.getByLabel('Machine filter')
  for (const [label, value] of [['all', ''], ['first', a.id], ['second', b.id]]) {
    await filter.selectOption(value)
    const chart = tile.getByRole('img', { name: /Job counts over time/ })
    await chart.waitFor()
    await tile.getByText(at(value === a.id ? 360 : 15), { exact: false }).first().waitFor()
    const active = tile.locator('[data-count-metric="active"]')
    const waiting = tile.locator('[data-count-metric="waiting"]')
    const status = {all:'Partial',first:'Stale',second:'Current'}[label]
    await active.locator('[data-status="'+status+'"]').waitFor()
    if (label !== 'first') assert.match(await active.innerText(), /Active 0/)
    assert.match(await waiting.innerText(), /No measurement/)
    console.log(label, await active.innerText(), await waiting.innerText())
    await tile.screenshot({ path: output + '/counts-' + label + '.png', animations: 'disabled' })
    await host.click('Table')
    const rows = page.getByRole('region', { name: 'Job count history' }).locator('tbody tr')
    await rows.first().waitFor()
    console.log('Reported totals ordered by observation time',
      await rows.evaluateAll(items => items.map(row => [row.cells[0].innerText, row.cells[2].innerText, row.cells[3].innerText])))
    await host.click('Chart')
    await chart.waitFor()
  }
  await host.click('Review interval')
  await page.getByRole('dialog').getByRole('combobox', { name: 'Machine' }).selectOption(a.id)
  await page.getByLabel('Start (UTC)').fill(at(420))
  await page.getByLabel('End (UTC)').fill(at(0))
  await host.click('Load interval')
  const instant = page.getByLabel('Playhead UTC')
  await instant.waitFor()
  for (const elapsed of [119, 120, 121]) {
    const timestamp = at(360 - elapsed)
    await instant.fill(timestamp)
    await instant.press('Tab')
    await page.getByText(timestamp, { exact: true }).first().waitFor()
    const reading = await tile.locator('[data-count-metric="active"]').innerText()
    assert.match(reading, elapsed <= 120 ? /Current/ : /Stale/)
    console.log('Seconds since first source reported', elapsed, reading)
  }
} finally {
  for (const fn of cleanup.reverse()) await fn()
}
