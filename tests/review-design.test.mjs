// Acceptance Test
// Traces to: L2-006 AC1, AC10–14 and AC17–18, L2-009 AC4–5, L2-010 AC2 and AC5, L2-011 AC2,
// L2-012 AC1–7, L2-013 AC1, AC4 and AC8, L2-014 AC4, L2-015 AC3 and AC5–6, L2-019 AC6–7
// Description: Edit a scoped UTC interval without losing an earlier archive view or issuing work.
import {test,before,after} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'

let browser
before(async()=>{browser=await chromium.launch()})
after(async()=>{await browser?.close()})

async function example(t,path,width=320){
  const page=await browser.newPage({viewport:{width,height:815}})
  const errors=[]
  page.setDefaultTimeout(3800)
  page.on('pageerror',e=>errors.push(e.message))
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])})
  const open=ref=>page.goto(pathToFileURL('docs/mocks/'+ref+'.html')+'?chrome=0')
  const button=name=>page.getByRole('button',{name,exact:true})
  const field=name=>page.getByLabel(name,{exact:true})
  await open(path)
  return {page,open,button,field}
}

test('Interval draft rejects impossible, unordered and future UTC times before loading',async t=>{
  const {page,button,field}=await example(t,'dialogs/interval/default')
  const view=page.locator('[data-interval-form]')
  assert.equal(await view.count(),1)
  const start=field('Start (UTC)'),end=field('End (UTC)')
  const summary=page.locator('[data-interval-errors]')
  const initial=await field('Playhead').inputValue()
  for(const [a,b,why] of [
    ['','2026-12-22 10:02:00',/Enter a start/],
    ['2026-02-30 10:00:00','2026-12-22 10:02:00',/valid UTC/],
    ['2026-12-22 10:01:00','2026-12-22 10:01:00',/later than/],
    ['2026-12-22 10:02:00','2026-12-22 10:01:59',/later than/],
    ['2026-12-22 10:01:00','2026-12-22 10:15:01',/current time/]
  ]){
    await start.fill(a)
    await end.fill(b)
    await button('Load interval').click()
    assert.match(await summary.innerText(),why)
    assert.equal(await view.getAttribute('data-reads'),'0')
    assert.equal(await field('Playhead').inputValue(),initial)
  }
  await button('Restore loaded interval').click()
  assert.equal(await start.inputValue(),'2026-12-22 10:00:00')
  assert.ok(await summary.isHidden())
  await button('Cancel').click()
  assert.equal(await field('Playhead').inputValue(),initial)
  assert.ok(await button('New job').isDisabled())
})

test('Interval draft retains compatible runs, loads both endpoints and pauses at completion',async t=>{
  const {page,button,field}=await example(t,'dialogs/interval/default',768)
  assert.equal(await page.locator('[data-interval-form]').count(),1)
  const machine=field('Machine'),run=field('Run')
  await machine.selectOption('MC-18')
  assert.equal(await run.inputValue(),'30')
  await machine.selectOption('MC-12')
  assert.equal(await run.inputValue(),'0')
  assert.equal(await run.locator('option[value="30"]').count(),0)
  assert.match(await page.locator('[data-scope-change]').innerText(),/30/)
  await run.selectOption('28')
  await button('Use run times').click()
  assert.equal(await field('Start (UTC)').inputValue(),'2026-12-22 10:04:00')
  assert.equal(await field('End (UTC)').inputValue(),'2026-12-22 10:09:00')
  await button('Load interval').click()
  await page.getByRole('dialog').waitFor({state:'detached'})
  assert.equal(await field('Playhead').inputValue(),'540')
  assert.equal(await field('Machine filter').inputValue(),'MC-12')
  assert.equal(await page.locator('[data-related="28"][data-observed="240"]:visible').count(),1)
  assert.equal(await page.locator('[data-related="28"][data-observed="540"]:visible').count(),1)
  assert.equal(await page.locator('[data-run-row]:visible').count(),1)
  assert.ok(await button('Play').isVisible())
  assert.ok(await button('New job').isDisabled())
})

test('Interval draft keeps a failed read intact for retry and cancels obsolete reads',async t=>{
  const {page,button,field,open}=await example(t,'dialogs/interval/failed',360)
  assert.equal(await page.locator('[data-interval-form]').count(),1)
  assert.equal(await field('Run').inputValue(),'30')
  await button('Retry interval').click()
  assert.ok(await field('Start (UTC)').isDisabled())
  await page.getByRole('dialog').waitFor({state:'detached'})
  assert.equal(await field('Playhead').inputValue(),'660')
  await open('dialogs/interval/default')
  const t0=await field('Playhead').inputValue()
  await button('Last 5 minutes').click()
  await button('Load interval').click()
  await button('Cancel').click()
  await page.waitForTimeout(780)
  assert.equal(await field('Playhead').inputValue(),t0)
  assert.ok(await button('Interval').evaluate(el=>el===document.activeElement))
})

test('The reopened interval and its timeline exclude future changes and preserve the new scope',async t=>{
  const {page,button,field}=await example(t,'dialogs/interval/other-run',992)
  await field('End (UTC)').fill('2026-12-22 10:05:00')
  await button('Load interval').click()
  await page.getByRole('dialog').waitFor({state:'detached'})
  await button('Open timeline').click()
  const dialog=page.getByRole('dialog')
  assert.equal(await dialog.locator('[data-record]').getAttribute('data-record'),'28')
  assert.match(await dialog.innerText(),/Recorded through .*10:05:00 UTC/)
  assert.match(await dialog.innerText(),/Queued/)
  assert.equal(await dialog.locator('[data-wait-age]').textContent(),'30s')
  assert.doesNotMatch(await dialog.innerText(),/Succeeded|10:09:00|10:06:20/)
  await page.keyboard.press('Escape')
  await button('Interval').click()
  assert.equal(await field('Run').inputValue(),'28')
  assert.equal(await field('Machine').inputValue(),'MC-12')
  assert.equal(await field('End (UTC)').inputValue(),'2026-12-22 10:05:00')
})

test('Interval draft errors are linked, retry can be edited and an empty scope leaves a gap',async t=>{
  const {page,open,button,field}=await example(t,'dialogs/interval/multiple')
  const summary=page.locator('[data-interval-errors]')
  assert.ok(await summary.evaluate(el=>el===document.activeElement))
  await summary.locator('button').first().press('Enter')
  assert.ok(await field('Start (UTC)').evaluate(el=>el===document.activeElement))
  await open('dialogs/interval/retry-custom')
  await field('Start (UTC)').fill('2026-12-22T10:03:00Z')
  assert.equal(await button('Retry interval').count(),0)
  assert.ok(await button('Load interval').isEnabled())
  await open('dialogs/interval/no-history')
  await button('Load interval').click()
  await page.getByRole('dialog').waitFor({state:'detached'})
  assert.equal(await page.locator('[data-observed]:visible').count(),0)
  assert.equal(await page.locator('[data-run-row]:visible').count(),0)
  assert.deepEqual(await page.locator('[data-count-number]:visible').allTextContents(),['—','—'])
})
