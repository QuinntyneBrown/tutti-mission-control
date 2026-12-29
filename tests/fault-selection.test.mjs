// Acceptance Test
// Traces to: L2-003, L2-009, L2-011, L2-013, L2-019
// Description: Reveal one failed delivery, preserve tied counts and limit command evidence to playback.
import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {owner,pair} from './server.mjs'

async function playback(t){
 const host=await owner(t)
 const {page,click,button}=host
 const worker=await pair(host)
 await worker.send('advertise',{name:'Worker',jobs:true,reachable:true})
 const {itemId:run}=await (await host.post('boards/home/jobs?share=1',{submissionId:'one',prompt:'Build'})).json()
 await worker.send('claim',{requestId:'one'})
 await worker.send('report',{id:run,status:'Running',result:'Private answer'})
 await worker.send('report',{id:run,status:'Succeeded',result:'Final answer'})
 const base=Date.now()-90000
 const at=second=>new Date(base+second*1000).toISOString()
 const db=new DatabaseSync(host.db,{timeout:3000})
 db.prepare('UPDATE jobs SET created=? WHERE id=?').run(at(0),run)
 for(const [status,second] of [['Ready',2],['Claimed',3],['Running',42],['Succeeded',65]]){
   db.prepare('UPDATE history SET at=? WHERE job=? AND status=?').run(at(second),run,status)
 }
 db.close()
 let seq=0
 const observe=async(job,status,second)=>{
   const result=await worker.send('observe',{source:worker.id,id:String(++seq),run,job,at:at(second),key:'state',value:{status}})
   assert.ok(result.ok())
   return (await result.json()).sequence
 }
 await observe('A','Queued',1)
 for(let i=4;i<=34;i++)await observe('B','Running',i)
 const failure=await observe('B','Failed',40)
 const start=await observe('C','Running',40)
 await observe('D','Failed',40)
 await observe('C','Succeeded',55)
 await page.reload()
 const load=async (from,to)=>{
   await click('Review interval')
   await page.getByRole('dialog').getByRole('combobox',{name:'Machine'}).selectOption(worker.id)
   await page.getByLabel('Start (UTC)').fill(at(from))
   await page.getByLabel('End (UTC)').fill(at(to))
   await click('Load interval')
   await page.getByText('Paused',{exact:true}).waitFor()
   await page.locator('dialog[open]').waitFor({state:'hidden'})
 }
 await load(0,75)
 const selected=page.locator('.dashboard__event[aria-pressed=true]')
 const time=()=>page.getByLabel('Playhead UTC').inputValue()
 return {...host,worker,run,at,base,failure,start,selected,time,load}
}

test('a fault jump reveals the delivery at phone, tablet, desktop and maximized widths',async t=>{
 const {page,click,button,selected,at,time,failure,start}=await playback(t)
 const jump=button('Jump to fault')
 for(const width of [360,991,992,1280]){
   await page.setViewportSize({width,height:900})
   if(width===1280)await click('Maximize Events')
   await page.locator('.dashboard__event').last().scrollIntoViewIfNeeded()
   await jump.focus()
   await jump.press('Enter')
   await page.getByText(at(40),{exact:true}).first().waitFor()
   assert.equal(await selected.count(),1)
   assert.equal(await selected.getAttribute('data-event-sequence'),String(failure))
   assert.ok(await jump.evaluate(n=>n===document.activeElement))
   await page.waitForFunction(()=>{
     const row=document.querySelector('.dashboard__event[aria-pressed=true]')
     const rect=row.getBoundingClientRect(),list=row.parentElement.getBoundingClientRect()
     return rect.top>=list.top-1&&rect.bottom<=list.bottom+1
   })
   assert.match(await page.locator('.event-log [role=status]').innerText(),/B.*Failed.*1 of 3/)
   assert.equal(await time(),at(40))
   if(width===1280)await click('Restore Events')
   const axis=page.locator('.job-count__time')
   await axis.waitFor()
   assert.ok(await axis.evaluate(el=>el.getBoundingClientRect().bottom<=el.closest('section').getBoundingClientRect().bottom+1))
   assert.equal(await page.locator('.dashboard__event[tabindex="0"]').count(),1)
 }
 await selected.focus()
 await page.keyboard.press('ArrowDown')
 assert.equal(await page.locator('.dashboard__event:focus').getAttribute('data-event-sequence'),String(start))
 assert.equal(await selected.getAttribute('data-event-sequence'),String(failure))
 await page.keyboard.press('End')
 assert.equal(await page.locator('.dashboard__event:focus').getAttribute('data-event-sequence'),'1')
 await page.keyboard.press('Home')
 await click('Same time')
 await page.locator('.dashboard__event[aria-pressed=true][data-event-sequence="'+start+'"]').waitFor()
 assert.equal(await time(),at(40))
 await page.getByText('Active 1',{exact:true}).waitFor()
 await page.getByText('Waiting 1',{exact:true}).waitFor()
 assert.equal(await page.locator('.job-count__marker[data-event-sequence]').getAttribute('data-event-sequence'),String(start))
 await click('Table')
 await page.locator('.job-count__table [aria-current=true]').filter({hasText:'C'}).waitFor()
 await click('Same time')
 await page.locator('.event-log [role=status]').filter({hasText:'3 of 3'}).waitFor()
 await click('Same time')
 await click('Faults')
 await page.getByRole('button',{name:'Faults',exact:true,pressed:true}).waitFor()
 assert.equal(await page.locator('.dashboard__event').count(),2)
 assert.equal(await selected.getAttribute('data-event-sequence'),String(failure))
 assert.equal(await time(),at(40))
 await page.getByText('Active 1',{exact:true}).waitFor()
 await click('All')
 await click('Same time')
 await click('Faults')
 await page.getByText(/Faults hides the selected event/).waitFor()
 assert.equal(await selected.count(),0)
 assert.equal(await time(),at(40))
 await click('Previous event')
 await page.getByText(at(34),{exact:true}).first().waitFor()
 assert.equal(await selected.count(),0)
 await click('Next event')
 await page.getByText(at(40),{exact:true}).first().waitFor()
 await click('Next event')
 await page.getByText(at(55),{exact:true}).first().waitFor()
 await click('Jump to fault')
 await selected.waitFor()
 await click('Review interval')
 await page.getByLabel('End (UTC)').fill(at(35))
 await click('Load interval')
 await page.getByRole('dialog').waitFor({state:'hidden'})
 assert.equal(await time(),at(35))
 assert.ok(await button('Jump to fault').isDisabled())
 assert.equal(await selected.count(),0)
})

test('a local failure leaves the command claimed and excludes later reports and answers',async t=>{
 const {url,page,click,button,base,run,worker,at}=await playback(t)
 const api=url+'/api/boards/home'
 const archive=await (await page.request.get(api+'/archive?machine='+worker.id+'&start='+(base+10000)+'&end='+(base+40000))).json()
 assert.deepEqual(archive.commands?.map(c=>[c.run,c.status]),[[run,'Claimed']])
 assert.doesNotMatch(JSON.stringify(archive),/answer/)
 await click('Jump to fault')
 await button('Build · Command · Claimed').waitFor()
 const response=page.waitForResponse(r=>r.url().includes('/history/'))
 await click('Locate in run')
 const history=await response
 assert.equal(new URL(history.url()).searchParams.get('through'),String(base+40000))
 assert.deepEqual((await history.json()).map(e=>e.status),['Ready','Claimed'])
 const dialog=page.getByRole('dialog')
 await dialog.getByText('Command · Claimed',{exact:true}).waitFor()
 assert.doesNotMatch(await dialog.innerText(),/Running|Succeeded|answer/)
 await click('Close')
 const throughEnd=await (await page.request.get(api+'/history/'+run+'?through='+(base+75000))).json()
 assert.equal(throughEnd.at(-1).status,'Succeeded')
 assert.doesNotMatch(JSON.stringify(throughEnd),/answer/)
 assert.match(await (await page.request.get(api+'/history/'+run)).text(),/Final answer/)
 await page.getByLabel('Playhead UTC').fill(at(1))
 await page.getByLabel('Playhead UTC').press('Tab')
 await click('Build · Command · Unknown')
 await dialog.getByText('Command · Unknown',{exact:true}).waitFor()
 assert.doesNotMatch(await dialog.innerText(),/Claimed|Running|Succeeded|answer/)
 await click('Close')
 await page.route('**/observations**',route=>route.abort(),{times:1})
 await click('Return to live')
 await page.getByText('Refresh failed').waitFor()
 assert.equal(await button('New job').count(),0)
 await click('Retry')
 await button('New job').waitFor()
 assert.ok(await button('New job').isEnabled())
})

test('a late command read cannot replace a new selection on the same run',async t=>{
 const {page,click}=await playback(t)
 let release,seen
 const hold=new Promise(resolve=>{release=resolve})
 const intercepted=new Promise(resolve=>{seen=resolve})
 await page.route('**/history/**',async route=>{
   const response=await route.fetch()
   seen()
   await hold
   await route.fulfill({response})
 },{times:1})
 await click('Build · Command · Succeeded')
 await intercepted
 await click('Close')
 await click('Jump to fault')
 await click('Locate in run')
 const dialog=page.getByRole('dialog')
 await dialog.locator('li').filter({hasText:'Claimed'}).waitFor()
 const complete=page.waitForResponse(r=>r.url().includes('/history/'))
 release()
 await (await complete).finished()
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
 assert.doesNotMatch(await dialog.innerText(),/Running|Succeeded|answer/)
 assert.match(await dialog.innerText(),/Command · Claimed/)
})
