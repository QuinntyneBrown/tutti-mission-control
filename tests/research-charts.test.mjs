// Issue 060. These exercises are illustrative research figures, isolated from the app.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import { chromium } from 'playwright'

test('the chart examples distinguish a missing reading, a partial sum and an unknown phase', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ offline: true, viewport: { width: 320, height: 800 } })
  page.setDefaultTimeout(3000)
  await page.goto(pathToFileURL('docs/research/mission-control/examples.html').href)
  const button = name => page.getByRole('button', { name, exact: true })
  const text = selector => page.locator(selector).innerText()
  const playhead = page.getByRole('slider')
  assert.equal(await text('#fresh-sum'), '0 active · 1 of 2 current')
  assert.equal(await text('#carried-sum'), '2 active')
  await button('120 s').click()
  assert.equal(await text('#fresh-sum'), '3 active · 2 of 2 current')
  await playhead.press('ArrowRight')
  assert.equal(await text('#fresh-sum'), '1 active · 1 of 2 current')
  assert.equal(await text('#carried-sum'), '3 active')
  assert.equal(await playhead.getAttribute('aria-valuetext'), '10:02:01 UTC')
  await button('150 s').click()
  assert.equal(await text('#fresh-sum'), '6 active · 1 of 2 current')
  await playhead.press('Home')
  assert.match(await text('#readings'), /Missing/)
  assert.equal(await text('#fresh-sum'), '2 active · 1 of 2 current')
  await playhead.press('End')
  assert.match(await text('#readings'), /Stale/)
  assert.match(await text('#phase-result'), /285 s.*120 s/)
  await page.getByLabel('Hide the queue entry').check()
  assert.match(await text('#phase-result'), /Unknown/)
  assert.match(await text('#phase-result'), /405 s/)
  const summary = await text('#summary')
  assert.match(summary, /2.*9.*5/)
  await page.getByLabel('Reverse the two middle readings').check()
  assert.equal(await text('#summary'), summary)
  assert.match(await text('#raw-values'), /4, 2, 9, 5/)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
})

test('the contrast calculation composites opacity before comparing relative luminance', async () => {
  const { contrast } = await import('../tools/research/measure-colors.mjs')
  const white = [255, 255, 255]
  const black = [0, 0, 0]
  assert.equal(contrast(white, black), 21)
  assert.equal(contrast(black, white), 21)
  assert.equal(contrast(black, white, 0), 1)
  assert.equal(contrast(white, black, 0.2).toFixed(2), '1.66')
  assert.equal(contrast([232, 67, 42], [21, 20, 26]).toFixed(2), '4.59')
})
