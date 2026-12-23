// Acceptance Test
// Traces to: L2-001 AC1–2, AC5 and AC11, L2-002 AC3–4, L2-003 AC2–3, AC5–6 and AC8, L2-004 AC1 and AC8–9, L2-005 AC7, L2-006 AC1, AC7–14 and AC18–19,
// L2-008 AC1 and AC8, L2-009 AC3, L2-010 AC1 and AC8, L2-011 AC1–2, AC6 and AC9, L2-012 AC4, L2-014 AC1–2 and AC7, L2-015 AC3–6
// Description: Follow a private dashboard across connection changes without issuing work against an old snapshot.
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

test('Live retains the last confirmed UTC time until both delivery and machine checks succeed',async t=>{
  const {page,button,field}=await example(t,'pages/live/reconnecting',360)
  const status=page.locator('[data-feed-summary]')
  const feed=page.locator('[data-feed-status]')
  const last=page.locator('[data-feed-utc]')
  assert.match(await status.innerText(),/Reconnecting/)
  assert.equal(await last.innerText(),'10:15:00 UTC')
  assert.doesNotMatch(await page.locator('main').innerText(),/Current ·/)
  for(const label of ['New job','Run workflow','Machines','Edit layout'])assert.ok(await button(label).isDisabled(),label)
  await status.click()
  assert.match(await page.locator('[data-feed-details]').innerText(),/42/)
  await button('Retry connection').click()
  assert.ok(await button('New job').isDisabled())
  assert.equal(await last.innerText(),'10:15:00 UTC')
  assert.equal(await button('Retry connection').count(),0)
  await page.locator('[data-feed-status][data-phase="resumed"]').waitFor()
  assert.match(await feed.innerText(),/No work was resubmitted/)
  assert.equal(await last.innerText(),'10:15:20 UTC')
  assert.ok(await button('Run workflow').isEnabled())
  assert.equal(await field('Trailing range').inputValue(),'900')
  await button('Dismiss update').click()
  assert.ok(await status.evaluate(n=>n===document.activeElement))
})

test('Interrupted Live keeps owner filters and cannot bypass pause through Board',async t=>{
  const {page,open,button,field}=await example(t,'pages/live/paused-run',320)
  assert.equal(await field('Machine filter').inputValue(),'MC-07')
  assert.equal(await field('Trailing range').inputValue(),'300')
  assert.ok(await button('Clear run filter #34').isVisible())
  await button('Retry connection').click()
  await page.locator('[data-feed-status][data-phase="resumed"]').waitFor()
  assert.equal(await field('Machine filter').inputValue(),'MC-07')
  assert.equal(await field('Trailing range').inputValue(),'300')
  assert.ok(await button('Clear run filter #34').isVisible())
  await open('pages/live/offline')
  await button('Board').click()
  await page.locator('[data-work="24"]').waitFor()
  assert.ok(await button('New issue').isDisabled())
  assert.ok(await page.locator('[data-work="24"]').isDisabled())
  await button('Live').click()
  assert.ok(await button('New job').isDisabled())
})

test('Retry errors preserve last known readings, while missing grants expose no snapshot',async t=>{
  const {page,open,button}=await example(t,'pages/live/fail-once',768)
  await button('Retry connection').click()
  await page.locator('[data-feed-status][data-phase="failed"]').waitFor()
  assert.ok(await button('New job').isDisabled())
  assert.equal(await page.locator('[data-feed-utc]').innerText(),'10:15:00 UTC')
  await button('Retry connection').click()
  await page.locator('[data-feed-status][data-phase="resumed"]').waitFor()
  await open('pages/live/expired-cursor')
  await button('Refresh snapshot').click()
  await page.locator('[data-feed-status][data-phase="replaced"]').waitFor()
  assert.equal(await page.locator('[data-live-node="MC-07"]').count(),1)
  for(const path of ['pages/live/forbidden','pages/board/forbidden','pages/live/session-lost']){
    await open(path)
    assert.equal(await page.locator('[data-live-node],[data-work],.console__shell').count(),0)
    assert.doesNotMatch(await page.locator('body').innerText(),/Home lab|MC-07|MC-18|Verify checkout/)
  }
})

test('Feedback links identify an existing item and dismiss one update at a time',async t=>{
  const {page,button}=await example(t,'notifications/feedback/stacked',320)
  const notes=page.locator('[data-owner-note]:visible')
  assert.equal(await notes.count(),3)
  await button('Dismiss update for #34').click()
  assert.equal(await notes.count(),2)
  await button('Find #23').click()
  const pin=page.locator('[data-work="23"]')
  assert.ok(await pin.evaluate(n=>n===document.activeElement))
  assert.match(await pin.innerText(),/Ready/)
  assert.equal(await notes.count(),2)
})

test('Live keeps connection context while scrolling and restores keyboard focus at the filters',async t=>{
  const {page}=await example(t,'pages/live/paused-run',320)
  await page.evaluate(()=>window.scrollTo(0,980))
  const back=page.locator('[data-feed-back]')
  await back.waitFor()
  for(const text of ['MC-07','#34','5 min','10:15:00 UTC'])assert.ok((await back.innerText()).includes(text))
  await back.focus()
  await page.keyboard.press('Enter')
  const status=page.locator('[data-feed-summary]')
  assert.ok(await status.evaluate(n=>n===document.activeElement))
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  assert.ok(await status.evaluate(n=>n===document.activeElement))
})

test('An interruption and a refused start lead to different histories',async t=>{
  const {page,open,button}=await example(t,'notifications/feedback/stopped')
  for(const [view,expected] of [['stopped',/Claim retained/],['failure',/withdrawn before start/],['info',/Awaiting claim/]]){
    await open('notifications/feedback/'+view)
    await button('Find #35').click()
    const card=page.locator('[data-work="35"]')
    assert.match(await card.innerText(),expected)
    await page.keyboard.press('Enter')
    await page.locator('[data-record="35"]').waitFor()
    await page.keyboard.press('Escape')
    assert.ok(await card.evaluate(n=>n===document.activeElement))
  }
})

test('Opening the snapshot Board cannot hide a lost grant during retry',async t=>{
  const {page,open,button}=await example(t,'pages/live/resume-denied')
  await button('Board').click()
  await button('Retry connection').click()
  await page.locator('.access').waitFor()
  assert.match(await page.locator('.access').innerText(),/Access denied/)
  assert.equal(await page.locator('[data-work]').count(),0)
  await open('pages/live/resume-expired')
  await button('Retry connection').click()
  await page.locator('#owner-password').waitFor()
  assert.equal(await page.locator('[data-live-node]').count(),0)
})
