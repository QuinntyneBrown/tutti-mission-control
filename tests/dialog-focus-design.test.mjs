// Acceptance Test
// Traces to: L2-006 AC1, AC9–11, AC13 and AC17–18, L2-016 AC4 and AC6–7
// Description: A keyboard user can see and correct the active field in a phone dialog.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

async function checkFocus(page, source) {
  const target = await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const el = document.activeElement
    const rect = el.getBoundingClientRect()
    const scroller = el.closest('.dialog__body') ?? el.closest('[role=dialog]')
    const body = scroller.getBoundingClientRect()
    const top = Math.max(0, body.top)
    const bottom = Math.min(innerHeight, body.bottom)
    return {
      visible: rect.top >= top - 1 && rect.bottom <= bottom + 1,
      uncovered: el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)),
      top, bottom, field: [rect.top, rect.bottom], rootScroll: [scrollX, scrollY]
    }
  })
  assert.ok(target.visible && target.uncovered, source + ' ' + JSON.stringify(target))
  assert.deepEqual(target.rootScroll,[0,0])
}

test('Direct entry brings the missing title and its correction into view above the footer', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(3500)
  for (const [width,height] of [[360,800],[320,568],[768,1024],[1280,800]]) {
    await page.setViewportSize({width,height})
    await page.goto(pathToFileURL('docs/mocks/dialogs/layout/title.html') + '?chrome=0&theme=' + (width === 320 ? 'dark' : 'light'))
    const title = page.locator('[data-tile-title]')
    assert.ok(await title.evaluate(el => el === document.activeElement))
    assert.equal(await title.getAttribute('aria-invalid'),'true')
    await checkFocus(page,'Missing title at ' + width)
    await page.keyboard.type('Current jobs')
    assert.equal(await title.inputValue(),'Current jobs')
    assert.equal(await title.getAttribute('aria-invalid'),'false')
    await checkFocus(page,'Corrected title at ' + width)
  }
})

test('Short screens reveal the whole initial field and keep keyboard focus visible after reflow', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce'})
  page.setDefaultTimeout(3500)
  for (const state of ['job/sharing','issue/permission','workflow/whitespace','detail/first','detail/long']) {
    await page.goto(pathToFileURL('docs/mocks/dialogs/' + state + '.html') + '?chrome=0&theme=dark')
    await checkFocus(page,state)
    await page.keyboard.press('Tab')
    await checkFocus(page,state + ' next field')
  }
  await page.setViewportSize({width:1280,height:820})
  await page.goto(pathToFileURL('docs/mocks/dialogs/layout/title.html') + '?chrome=0&theme=light')
  await checkFocus(page,'Desktop title')
  await page.setViewportSize({width:320,height:568})
  await checkFocus(page,'Title after reflow')
  const note = await page.locator('[data-title-note]').evaluate(el => {
    const body = el.closest('.dialog__body').getBoundingClientRect()
    return [el.getBoundingClientRect().bottom,body.bottom]
  })
  assert.ok(note[0] <= note[1], 'The correction should be above the footer')
  assert.ok(await page.locator('[data-tile-title]').evaluate(el => el === document.activeElement))
})

test('Opening a job with the toolbar hidden leaves room for the changed-request explanation', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce'})
  await page.goto(pathToFileURL('docs/mocks/dialogs/job/sharing.html') + '?chrome=0&theme=light')
  await checkFocus(page,'Changed request')
  const warning = page.getByText('The request changed. Restore all original values before retrying.',{exact:true})
  assert.ok(await warning.evaluate(el => el.getBoundingClientRect().top >= el.closest('.dialog__body').getBoundingClientRect().top - 1))
  assert.ok(await page.locator('.mock-bar').isHidden())
  await page.goto(pathToFileURL('docs/mocks/dialogs/job/sharing.html') + '?theme=dark')
  await checkFocus(page,'Changed request with toolbar')
  const bar = await page.locator('.mock-bar').boundingBox()
  const header = await page.locator('.dialog__header').boundingBox()
  assert.ok(bar && header.y >= bar.y + bar.height - 1)
})

test('The start of an interval and the complete correction message remain reachable on entry', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce'})
  for (const state of ['default','bad-date','bad-clock','same','missing-end','busy-custom']) {
    await page.goto(pathToFileURL('docs/mocks/dialogs/interval/' + state + '.html') + '?chrome=0')
    await checkFocus(page,'Review interval ' + state)
    if (state !== 'busy-custom') assert.equal(await page.locator('.dialog__body').evaluate(el => el.scrollTop),0)
  }
})
