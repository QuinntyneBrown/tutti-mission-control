// Issue 060. Aggregate workflow timing, no contact with a live scheduler.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'

test('the research replay reveals only milestones through the selected UTC instant', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ offline: true, viewport: { width: 320, height: 800 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => { if (r.url().startsWith('http')) errors.push(r.url()) })
  page.setDefaultTimeout(2000)
  await page.goto(pathToFileURL('docs/research/mission-control/replay.html').href)
  const button = name => page.getByRole('button', { name, exact: true })
  const select = page.getByRole('combobox', { name: 'Recorded instant', exact: true })
  const lanes = page.locator('.replay__lane')
  const read = () => page.locator('#announcement').innerText()
  assert.match(await read(), /09:14:00.*2 complete.*2 in progress/)
  assert.equal(await lanes.count(), 4)
  assert.match(await lanes.last().innerText(), /20m 26\.706s/)
  await button('Previous').press('Enter')
  assert.match(await read(), /09:12:01\.078/)
  await button('Previous').press('Enter')
  assert.match(await read(), /08:59:52\.126/)
  assert.match(await lanes.last().innerText(), /Awaiting first job/)
  assert.doesNotMatch(await lanes.last().innerText(), /09:12|20m 26/)
  await select.selectOption({ index: 0 })
  assert.ok(await button('Previous').isDisabled())
  assert.match(await lanes.last().innerText(), /Not submitted/)
  await button('Next').press('Enter')
  assert.match(await lanes.first().innerText(), /4\.139s/)
  await button('End').press('Enter')
  assert.match(await read(), /4 complete/)
  assert.ok(await button('Next').isDisabled())
  const report = readFileSync('docs/research/mission-control/run.md', 'utf8')
  const rows = report.split('\n').map(line => line.split(' | ')).filter(fields =>
    fields.length === 7 && /^\d\d:\d\d:\d\d\.\d{3}$/.test(fields[2]))
  assert.equal(rows.length, 4)
  const expected = ['09:14:00.000']
  for (const [i, [name, count, submitted, first, finish, wait]] of rows.entries()) {
    const details = await lanes.nth(i).innerText()
    assert.ok(details.includes(name.slice(2) + ' · ' + count + ' jobs'))
    for (const label of ['Submitted ' + submitted, 'Started ' + first, 'Finished ' + finish, 'First job after ' + wait]) {
      assert.ok(details.includes(label), label)
    }
    expected.push(submitted, first, finish)
  }
  assert.deepEqual(await select.locator('option').allTextContents(), expected.sort().map(time => time + ' UTC'))
  await button('Hour mark').press('Enter')
  assert.match(await read(), /09:14:00.*2 complete/)
  assert.equal(await button('Hour mark').evaluate(el => el === document.activeElement), true)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
  assert.deepEqual(errors, [])
})
