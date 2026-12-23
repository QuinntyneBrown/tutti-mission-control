// Acceptance Test
// Traces to: L2-006 AC1, AC10–14 and AC17–18, L2-009 AC4–5, L2-010 AC2 and AC5, L2-011 AC2,
// L2-012 AC1–7, L2-013 AC1–4 and AC6–8, L2-014 AC4, L2-015 AC3 and AC5–6, L2-019 AC1–3 and AC5–7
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

// Playback · L2-012 AC4 and AC7, L2-013 AC1–4 and AC6–8, L2-019 AC1–3 and AC5.
test('Playback lands on one failure and steps between distinct instants at a tie',async t=>{
  const {page,button,field}=await example(t,'pages/review/before-event',992)
  const time=field('Playhead')
  assert.equal(await page.locator('[data-playback]').count(),1)
  await button('Jump to fault').press('Enter')
  assert.equal(await time.inputValue(),'55')
  const selected=page.locator('[data-event-sequence][aria-pressed=true]')
  assert.equal(await selected.getAttribute('data-event-sequence'),'10')
  assert.ok(await button('Jump to fault').evaluate(el=>el===document.activeElement))
  assert.match(await page.locator('[data-playback-note]').innerText(),/2 events/)
  await button('Same time').click()
  assert.equal(await time.inputValue(),'55')
  await button('Next event').click()
  assert.equal(await time.inputValue(),'105')
  assert.ok(await button('Next event').isDisabled())
  await button('Previous event').click()
  assert.equal(await time.inputValue(),'55')
  await button('Previous event').click()
  assert.equal(await time.inputValue(),'0')
  assert.ok(await button('Previous event').isDisabled())
  assert.equal(await page.locator('[data-event-sequence="10"]').count(),0)
})

test('Playback validates typed times, synchronizes observations and withholds future reports',async t=>{
  const {page,button,field}=await example(t,'pages/review/default',360)
  assert.equal(await page.locator('[data-playback]').count(),1)
  const time=field('Review time (UTC)')
  const set=async value=>{await time.fill(value);await time.press('Enter')}
  await set('10:02:50')
  assert.equal(await field('Playhead').inputValue(),'170')
  assert.equal(await page.locator('[data-observed="300"]').count(),0)
  assert.deepEqual(await page.locator('[data-count-number]:visible').allTextContents(),['0','1'])
  await set('10:11:01')
  assert.equal(await field('Playhead').inputValue(),'170')
  assert.equal(await time.getAttribute('aria-invalid'),'true')
  await time.press('Escape')
  assert.equal(await time.inputValue(),'10:02:50')
  await set('10:05:00')
  assert.deepEqual(await page.locator('[data-count-number]:visible').allTextContents(),['1','0'])
  assert.ok(await button('New job').isDisabled())
  assert.equal(await page.locator('[data-answer-text]').count(),0)
})

test('Playback holds pause and covers equal distances in both directions at the same rate',async t=>{
  const {page,field,button}=await example(t,'pages/review/default',1280)
  assert.equal(await page.locator('[data-playback]').count(),1)
  await page.clock.install()
  const time=field('Playhead'),rate=field('Playback speed'),direction=field('Playback direction')
  assert.deepEqual(await rate.locator('option').evaluateAll(opts=>opts.map(o=>+o.value)),[1,2,3,4,5,8,16])
  await direction.selectOption('-1')
  await rate.selectOption('2')
  await button('Play').click()
  await page.clock.runFor(3000)
  await button('Pause').click()
  const hold=await time.inputValue()
  assert.equal(hold,'474')
  await page.clock.runFor(2000)
  assert.equal(await time.inputValue(),hold)
  await direction.selectOption('1')
  await button('Play').click()
  await page.clock.runFor(3000)
  await button('Pause').click()
  assert.equal(await time.inputValue(),'480')
  assert.equal(await rate.inputValue(),'2')
})

test('Recorded reports age against the playhead and a command start cannot invent a measurement',async t=>{
  const {page,field,button}=await example(t,'pages/review/sample-before',768)
  const time=field('Review time (UTC)')
  const seek=async value=>{await time.fill(value);await time.press('Enter')}
  const counts=()=>page.locator('[data-count-number]:visible').allTextContents()
  assert.deepEqual(await counts(),['—','—'])
  await seek('10:04:00')
  assert.deepEqual(await counts(),['0','1'])
  await field('Playhead').press('ArrowRight')
  assert.deepEqual(await counts(),['—','—'])
  await button('Next event').click()
  assert.equal(await field('Playhead').inputValue(),'300')
  assert.equal(await page.locator('[data-run-row] .status-label').innerText(),'Running')
  assert.match(await page.locator('[data-count-panel]').innerText(),/Stale · Last 1 job · 10:02:00/)
  await button('Earlier observation').click()
  assert.ok(await button('Show latest').isVisible())
  await button('Count details').click()
  await seek('10:06:00')
  assert.deepEqual(await counts(),['1','0'])
  assert.equal(await button('Count details').getAttribute('aria-expanded'),'true')
  assert.equal(await button('Show latest').isVisible(),false)
})
