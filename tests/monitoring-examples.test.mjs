// Acceptance Test
// Traces to: L2-010 AC13–24, L2-013 AC9–11, L2-006 AC1 and AC13
// Description: Compare the five Magic Patterns monitoring examples with their offline counterparts.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

test('The dashboard examples make the scope and limits of each reading explicit', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  const examples = [
    ['pages/live/unlisted', '[data-count-metric="active"]', /Partial · 1 current report/],
    ['pages/review/failure-selected', '[data-event-selected]', /1 of 2 at this time · Delivery 10/],
    ['dialogs/result/wait-gap', '.wait-evidence__gap', /Blocked and queued durations are unknown/],
    ['pages/live/factory-newer', '[data-new-report]', /Show latest clears the selection/],
    ['pages/live/factory-slots', '[data-capacity-note]', /Free slots on paused computers are excluded/]
  ]
  for (const [view, selector, expected] of examples) {
    for (const [width, theme] of [[360,'light'],[1280,'dark']]) {
      await page.setViewportSize({width, height:850})
      await page.goto(pathToFileURL('docs/mocks/'+view+'.html')+'?chrome=0&theme='+theme)
      assert.match(await page.locator(selector).first().innerText(), expected, view)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    }
  }
})
