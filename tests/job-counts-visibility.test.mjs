// Acceptance Test
// Traces to: L2-006 AC1, AC12-14, L2-011 AC3, AC9
// Description: Keep the complete selected Job counts table reading visible below sticky headings across resizes, stepping, Tab inspection and late reports.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner,pair} from './server.mjs'

async function seedCounts(t){
  const host=await owner(t), m=await pair(host)
  await m.send('advertise',{name:'Worker',jobs:true,reachable:true})
  const {itemId}=await (await host.post('boards/home/jobs',{submissionId:'vis-1',prompt:'Build'})).json()
  await m.send('claim',{requestId:'vis-claim'})
  const base=Date.now()-180000
  const statuses=['Queued','Blocked','Queued','Running','Queued','Blocked','Running','Queued','Running','Queued']
  for(let i=0;i<statuses.length;i++){
    const res=await m.send('observe',{
      source:m.id,id:'obs-'+i,run:itemId,job:'job-'+i,
      at:new Date(base+i*15000).toISOString(),key:'state',value:{status:statuses[i]}
    })
    assert.ok(res.ok())
  }
  await host.page.setViewportSize({width:568,height:320})
  await host.page.reload()
  await host.click('Table')
  await host.page.locator('.job-count__grid tbody tr').first().waitFor()
  return {...host,m,itemId,base}
}

async function rowVisibility(page, selector){
  return page.evaluate((sel)=>{
    const grid=document.querySelector('.job-count__grid')
    const thead=grid.querySelector('thead')
    const target=grid.querySelector(sel)
    const row=target?.closest('tr')
    if(!grid||!thead||!row)return null
    const gr=grid.getBoundingClientRect()
    const hr=thead.getBoundingClientRect()
    const rr=row.getBoundingClientRect()
    return {
      top:rr.top, bottom:rr.bottom,
      headBottom:hr.bottom, gridBottom:gr.bottom,
      gridTop:gr.top, scrollTop:grid.scrollTop,
      clientHeight:grid.clientHeight,
      minHeight:grid.style.getPropertyValue('--count-minimum')
    }
  }, selector)
}

test('selected Job counts reading stays fully visible below sticky thead across resize, rotation and stepping',async t=>{
  const {page,click}=await seedCounts(t)
  const rows=page.locator('.job-count__table tbody .job-count__sample')
  const count=await rows.count()
  assert.ok(count>=8,'expected at least 8 observation rows')

  // Select a middle observation
  await rows.nth(4).click()
  await page.waitForTimeout(150)
  let vis=await rowVisibility(page,'.job-count__sample[aria-pressed="true"]')
  assert.ok(vis,'expected visible selected row')
  assert.ok(vis.top>=vis.headBottom-1,`row top ${vis.top} obscured by thead bottom ${vis.headBottom}`)
  assert.ok(vis.bottom<=vis.gridBottom+1,`row bottom ${vis.bottom} clipped below grid bottom ${vis.gridBottom}`)
  assert.ok(vis.minHeight,'expected --count-minimum to be measured')

  // Rotate / resize: 568x320 -> 320x568 -> 568x320
  for(const [width,height] of [[320,568],[568,320]]){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(200)
    vis=await rowVisibility(page,'.job-count__sample[aria-pressed="true"]')
    assert.ok(vis.top>=vis.headBottom-1,`after resize ${width}x${height} row top ${vis.top} < head ${vis.headBottom}`)
    assert.ok(vis.bottom<=vis.gridBottom+1,`after resize ${width}x${height} row bottom ${vis.bottom} > grid ${vis.gridBottom}`)
  }

  // Step earlier and later
  await click('Earlier observation')
  await page.waitForTimeout(150)
  vis=await rowVisibility(page,'.job-count__sample[aria-pressed="true"]')
  assert.ok(vis.top>=vis.headBottom-1 && vis.bottom<=vis.gridBottom+1,`after earlier step ${JSON.stringify(vis)}`)

  await click('Later observation')
  await page.waitForTimeout(150)
  vis=await rowVisibility(page,'.job-count__sample[aria-pressed="true"]')
  assert.ok(vis.top>=vis.headBottom-1 && vis.bottom<=vis.gridBottom+1,`after later step ${JSON.stringify(vis)}`)
})

test('Tab reveals each complete row without changing selection, and late reports preserve manual scroll and held reading',async t=>{
  const {page,click,m,itemId}=await seedCounts(t)
  const samples=page.locator('.job-count__table tbody .job-count__sample')
  await samples.nth(2).click()
  const heldTime=await samples.nth(2).textContent()
  await page.waitForTimeout(150)

  // Move focus with Tab and verify focused row is revealed while selection stays on row 2
  await samples.nth(2).focus()
  await page.keyboard.press('Tab')
  await page.waitForTimeout(150)
  const focusedInfo=await page.evaluate(()=>{
    const grid=document.querySelector('.job-count__grid')
    const active=document.activeElement
    const held=grid.querySelector('.job-count__sample[aria-pressed="true"]')
    const row=active?.closest('tr')
    if(!grid||!active||!row||!held)return null
    const gr=grid.getBoundingClientRect(), hr=grid.querySelector('thead').getBoundingClientRect(), rr=row.getBoundingClientRect()
    return {
      isSample:active.classList.contains('job-count__sample'),
      sameAsHeld:active===held,
      heldText:held.textContent,
      visible:rr.top>=hr.bottom-1 && rr.bottom<=gr.bottom+1,
      rr:[rr.top,rr.bottom], headBottom:hr.bottom, gridBottom:gr.bottom
    }
  })
  assert.ok(focusedInfo?.isSample,'Tab should move to next row sample button')
  assert.equal(focusedInfo.sameAsHeld,false,'Tab must not change selection')
  assert.equal(focusedInfo.heldText,heldTime)
  assert.ok(focusedInfo.visible,`Tab-focused row not fully visible: ${JSON.stringify(focusedInfo)}`)

  // Scroll manually and emit a new observation; manual scroll and held selection must persist
  const manualScroll=await page.evaluate(()=>{
    const grid=document.querySelector('.job-count__grid')
    grid.scrollTop=grid.scrollHeight
    return grid.scrollTop
  })
  assert.ok(manualScroll>0,'expected scrollable table')

  const late=await m.send('observe',{
    source:m.id,id:'obs-late',run:itemId,job:'job-late',
    at:new Date().toISOString(),key:'state',value:{status:'Running'}
  })
  assert.ok(late.ok())
  await page.waitForFunction(()=>true)
  // Wait for next poll cycle or trigger via visibility check
  await page.waitForTimeout(5500)
  const after=await page.evaluate(()=>{
    const grid=document.querySelector('.job-count__grid')
    const held=grid.querySelector('.job-count__sample[aria-pressed="true"]')
    return {scrollTop:grid.scrollTop, heldText:held?.textContent, rowCount:grid.querySelectorAll('tbody tr').length}
  })
  assert.equal(after.heldText,heldTime,'late report must not clobber held selection')
  assert.ok(after.rowCount>=11,'late observation should appear in table')
  assert.ok(Math.abs(after.scrollTop-manualScroll)<=2,`manual scroll should persist: before=${manualScroll}, after=${after.scrollTop}`)

  // Show latest updates to include the new observation
  await click('Show latest')
  await page.getByText(/Through /).waitFor()
})
