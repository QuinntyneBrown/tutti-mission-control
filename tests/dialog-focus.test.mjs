// Acceptance Test
// Traces to: L2-006 AC1, AC9-11, AC13, AC17-18
// Description: Keep the focused or invalid field, its label and its correction visible inside dialog__body across short viewports, Tab and resize.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner} from './server.mjs'

async function assertActiveVisible(page, label){
  const result=await page.evaluate(async()=>{
    await document.fonts.ready
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    const el=document.activeElement
    const body=el?.closest('[role="dialog"] .dialog__body, dialog .dialog__body')
    if(!el||!body)return {ok:false,reason:'active element not inside .dialog__body',tag:el?.tagName}
    const vr=body.getBoundingClientRect()
    const er=el.getBoundingClientRect()
    const top=Math.max(0,vr.top), bottom=Math.min(innerHeight,vr.bottom)
    const cx=er.left+er.width/2, cy=er.top+er.height/2
    const hit=document.elementFromPoint(cx,cy)
    return {
      ok:er.top>=top-1 && er.bottom<=bottom+1 && (hit===el||el.contains(hit)) && scrollX===0 && scrollY===0,
      top, bottom, field:[er.top,er.bottom], rootScroll:[scrollX,scrollY],
      tag:el.tagName, hitTag:hit?.tagName
    }
  })
  assert.ok(result.ok,`${label}: ${JSON.stringify(result)}`)
}

test('Workspace dialogs focus initial control inside .dialog__body and keep it visible across viewports and themes',async t=>{
  const {page,click}=await owner(t)
  for(const [width,height,theme] of [[320,568,'dark'],[360,800,'light'],[768,1024,'dark'],[1280,800,'light']]){
    await page.setViewportSize({width,height})
    if(theme==='light'){
      const btn=page.getByRole('button',{name:'Switch theme'}).first()
      if((await page.locator('.console').getAttribute('data-theme'))!=='light')await btn.click()
    } else if((await page.locator('.console').getAttribute('data-theme'))!=='dark'){
      await page.getByRole('button',{name:'Switch theme'}).first().click()
    }
    await click('New job')
    await page.getByRole('dialog').waitFor()
    await assertActiveVisible(page,`New job ${width}x${height} ${theme}`)
    await click('Close')

    await click(/^Boards · /)
    await page.getByRole('dialog').waitFor()
    await assertActiveVisible(page,`Boards ${width}x${height} ${theme}`)
    await click('Close')
  }
})

test('Invalid New issue and Review interval fields link aria-invalid/aria-describedby and stay visible with Tab and resize',async t=>{
  const {page,click}=await owner(t)
  await page.setViewportSize({width:320,height:568})

  await click('Board')
  await click('New issue')
  await page.getByRole('dialog').waitFor()
  const title=page.getByLabel('Title')
  await title.fill('   ')
  assert.equal(await title.getAttribute('aria-invalid'),'true','blank title should set aria-invalid="true"')
  const titleDesc=await title.getAttribute('aria-describedby')
  assert.ok(titleDesc,'invalid title should link aria-describedby')
  await assertActiveVisible(page,'New issue invalid title')
  const titleNote=await page.locator(`#${titleDesc}`).evaluate(el=>{
    const b=el.closest('.dialog__body').getBoundingClientRect()
    return [el.getBoundingClientRect().top,el.getBoundingClientRect().bottom,b.top,b.bottom]
  })
  assert.ok(titleNote[0]>=titleNote[2]-1 && titleNote[1]<=titleNote[3]+1,`title error not visible: ${JSON.stringify(titleNote)}`)

  await page.keyboard.press('Tab')
  await assertActiveVisible(page,'New issue Tab next')
  await click('Close')

  await click('Review interval')
  await page.getByRole('dialog').waitFor()
  await page.getByLabel('Start (UTC)').fill('not-a-date')
  await click('Load interval')
  await page.locator('#interval-error').waitFor()
  const start=page.getByLabel('Start (UTC)')
  assert.equal(await start.getAttribute('aria-invalid'),'true','invalid interval should set aria-invalid="true"')
  await start.focus()
  await assertActiveVisible(page,'Review interval invalid start')

  // Resize from desktop to short phone keeps active field visible
  await page.setViewportSize({width:1280,height:800})
  await assertActiveVisible(page,'Review interval desktop')
  await page.setViewportSize({width:320,height:568})
  await assertActiveVisible(page,'Review interval reflow to phone')
})
