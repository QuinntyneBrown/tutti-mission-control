// Issue 060. The research gallery must work when opened directly from a checkout.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import { chromium } from 'playwright'
import { galleryData } from '../tools/research/update-gallery.mjs'

test('offline gallery covers every local capture and preserves a custom comparison', async t => {
  const root = 'docs/research/mission-control/'
  assert.equal(readFileSync(root + 'captures.js', 'utf8'), galleryData(), 'Run node tools/research/update-gallery.mjs')
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 }, offline: true })
  page.setDefaultTimeout(3000)
  const errors = []
  page.on('pageerror', event => errors.push(event.message))
  page.on('request', request => {
    if (request.url().startsWith('http')) errors.push(request.url())
  })
  await page.goto(pathToFileURL(root + 'index.html').href)
  const comparison = page.getByLabel('Comparison topic')
  const button = name => page.getByRole('button', { name, exact: true })
  const images = page.locator('main figure img')
  const seen = new Set()
  const topics = await comparison.locator('option').evaluateAll(items => items.map(i => i.value))
  assert.ok(topics.length > 1)
  for (const value of topics) {
    await comparison.selectOption(value)
    const paths = await images.evaluateAll(async items => Promise.all(items.map(async item => {
      await item.decode()
      return item.alt && item.getAttribute('src')
    })))
    assert.equal(new Set(paths).size, 2)
    paths.forEach(path => seen.add(path))
  }
  const files = ['screenshots', 'tutti'].flatMap(folder =>
    readdirSync(root + folder).filter(f => f.endsWith('.png')).map(f => folder + '/' + f))
  assert.deepEqual([...seen].sort(), files.sort())
  await button('Next comparison').press('Enter')
  assert.equal(await comparison.inputValue(), topics[0])
  await page.getByLabel('First capture').selectOption('estrack-network')
  await page.getByLabel('Second capture').selectOption('tutti-review')
  await page.reload()
  assert.equal(await images.first().getAttribute('src'), 'screenshots/estrack-network.png')
  assert.equal(await images.last().getAttribute('src'), 'tutti/review.png')
  await page.setViewportSize({ width: 320, height: 760 })
  await button('Light theme').press('Enter')
  const expand = page.locator('main figure button').first()
  await expand.press('Enter')
  await page.getByRole('dialog').waitFor()
  await button('Actual size').press('Enter')
  await page.keyboard.press('Escape')
  assert.equal(await expand.evaluate(el => el === document.activeElement), true)
  await button('Restore pair').click()
  assert.equal(await comparison.inputValue(), topics[0])
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
  assert.deepEqual(errors, [])
})
