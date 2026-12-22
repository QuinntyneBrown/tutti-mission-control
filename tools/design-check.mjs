import { chromium } from 'playwright'
import { existsSync, readdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  let count = 0
  for (const root of ['docs/mocks', 'docs/design-system']) {
    if (!existsSync(root)) continue
    const files = readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.html'))
    for (const width of [360, 1280]) {
      await page.setViewportSize({ width, height: 840 })
      for (const theme of ['dark', 'light']) {
        for (const file of files) {
          await page.goto(pathToFileURL(root + '/' + file) + '?theme=' + theme + '&chrome=0')
          await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme)
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, file)
          assert.equal(await page.locator('main').count(), 1, file)
          count++
        }
      }
    }
  }
  assert.deepEqual(errors, [])
  console.log(count, 'layout checks passed')
} finally {
  await browser.close()
}
