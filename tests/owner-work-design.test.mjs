// Acceptance Test
// Traces to: L2-001 AC1, L2-002 AC2–5, L2-003 AC5–9, L2-006 AC4–6, AC9–11 and AC15–18
// Description: Exercise owner choices across the offline design using the same controls as the prototype.
import {test, before, after} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'

let browser
before(async () => { browser = await chromium.launch() })
after(async () => { await browser?.close() })

async function example(t, screen, width = 360) {
  const page = await browser.newPage({viewport:{width,height:800}})
  page.setDefaultTimeout(3000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  const open = path => page.goto(pathToFileURL('docs/mocks/' + path + '.html') + '?chrome=0')
  const button = name => page.getByRole('button', {name,exact:true})
  const label = name => page.getByLabel(name,{exact:true})
  await open(screen)
  return {page,open,button,label}
}

test('Board keeps queue state inside a claim and filters without changing ownership', async t => {
  const {page,open,button,label} = await example(t,'pages/board/default',320)
  const card = n => page.locator('[data-work="' + n + '"]')
  const titles = page.locator('[data-lane] h2')
  assert.deepEqual(await titles.allTextContents(), ['Backlog','Ready','In progress','Finished'])
  assert.match(await card(34).innerText(), /Claimed/)
  assert.match(await card(34).innerText(), /Queued.*capacity/)
  assert.doesNotMatch(await card(34).innerText(), /Execution|MC-12/)
  assert.match(await card(33).innerText(), /MC-12/)
  assert.match(await card(33).innerText(), /MC-07/)
  assert.match(await card(23).innerText(), /offline/i)
  assert.match(await card(31).innerText(), /unconfirmed/i)
  await label('Find work').fill('#34')
  assert.equal(await page.locator('[data-work]:visible').count(),1)
  await button('Jump to In progress 1 item').waitFor()
  await label('Find work').press('Enter')
  await page.getByRole('dialog',{name:'Run #34'}).waitFor()
  await page.keyboard.press('Escape')
  await page.locator('[data-work="34"]:focus').waitFor()
  await label('Find work').fill('#34')
  await label('Find work').press('Escape')
  assert.equal(await page.locator('[data-work]:visible').count(),12)
  await label('Machine filter').selectOption('MC-18')
  assert.equal(await card(25).isVisible(),false)
  assert.equal(await card(23).isVisible(),true)
  await label('Find work').fill('no such work')
  await page.getByRole('heading',{name:'No matching work'}).waitFor()
  await button('Clear work filters').click()
  assert.equal(await label('Machine filter').inputValue(),'')
  assert.equal(await page.locator('[data-work]:visible').count(),12)
  await button('Jump to Finished 6 items').press('Enter')
  assert.equal(await page.locator(':focus').innerText(), 'Finished')
  await open('pages/board/long')
  assert.ok(await page.locator('[data-work]:visible').count() > 30)
  await card(69).click()
  await page.getByRole('dialog',{name:'Run #69'}).waitFor()
  await page.keyboard.press('Escape')
  await page.locator('[data-work="69"]:focus').waitFor()
  await open('pages/board/blocked')
  await card(35).click()
  assert.match(await page.getByRole('dialog').innerText(), /Waiting for a prerequisite/)
  await open('pages/board/offline')
  assert.equal(await button('New issue').isDisabled(), true)
  assert.equal(await card(30).isEnabled(), true)
  await open('pages/board/error')
  assert.equal(await page.locator('[data-work]').count(),0)
  await button('Retry board').click()
  await card(34).waitFor()
})
