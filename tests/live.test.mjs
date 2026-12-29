// Acceptance Test
// Traces to: L2-009, L2-010, L2-011, L2-015
// Description: Count the latest state of each tracked job across delayed deliveries.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner,pair} from './server.mjs'
export async function live(t){
 const host=await owner(t),m=await pair(host)
 await m.send('advertise',{name:'Worker',jobs:true,reachable:false})
 const {itemId}=await (await host.post('boards/home/jobs',{submissionId:'1',prompt:'Deploy'})).json()
 await m.send('claim',{requestId:'a'})
 const now=Date.now()
 for(const [index,[job,status,ago]] of [['a','Running',10],['b','Queued',15],['c','Blocked',15],['d','Failed',5],['a','Queued',190]].entries()){
  const response=await m.send('observe',{source:m.id,id:String(index),run:itemId,job,at:new Date(now-ago*1000).toISOString(),key:'state',value:{status}})
  assert.ok(response.ok())
 }
 await host.page.reload()
 return {...host,m,itemId,now}
}
test('live tiles and stable machine filter',async t=>{
 const {page,click}=await live(t)
 await page.getByText('Active 1',{exact:true}).waitFor()
 await page.getByText('Waiting 2',{exact:true}).waitFor()
 await click('Worker')
 await page.getByText(/Tutti unreachable/).waitFor()
 await click('Filter dashboard')
 await page.waitForFunction(()=>document.querySelector("select").value!=="")
 assert.ok(await page.getByLabel('Machine filter').inputValue())
 assert.deepEqual(await page.locator('.console__tile h2').allTextContents(),['Job counts','Machines','Runs','Events'])
})

// L2-010, L2-011
test('inspect delays and faults without changing counts',async t=>{
 const {page,click}=await live(t)
 await click('Table')
 await page.getByText('180 s').waitFor()
 await click('Faults')
 await page.getByRole('button',{name:'Faults',exact:true,pressed:true}).waitFor()
 assert.equal(await page.locator('.dashboard__event').count(),1)
 await page.getByText('Waiting 2',{exact:true}).waitFor()
 await page.locator('.dashboard__event').click()
 await page.getByText(/Event at/).waitFor()
 await click('Close')
 await click('Clear run')
})

// L2-014, L2-015
test('resume a scoped cursor and freeze commands during interruption',async t=>{
 const {page,url,button,click}=await live(t)
 await page.clock.install()
 await page.reload()
 await page.getByText('Active 1',{exact:true}).waitFor()
 const status=page.locator('.console__meta').filter({has:page.locator('.dashboard__feed')})
 assert.equal((await status.innerText()).trim(),'Connected')
 const feed=url+'/api/boards/home/observations'
 assert.equal((await page.request.get(feed+'?after=wrong.1')).status(),400)
 const delta=await (await page.request.get(feed+'?after=home.3')).json()
 assert.deepEqual(delta.map(s=>s.sequence),[4,5])
 await page.route('**/observations**',r=>r.abort(),{times:1})
 await page.clock.fastForward(5100)
 await page.getByText('Reconnecting',{exact:true}).waitFor({timeout:8500})
 assert.match(await status.innerText(),/Offline\s+\d{2}:\d{2}:\d{2} UTC/)
 assert.ok(await button('New job').isDisabled())
 await click('Retry')
 await page.getByText('Reconnecting',{exact:true}).waitFor({state:'hidden'})
 assert.equal((await status.innerText()).trim(),'Connected')
 assert.equal(await page.locator('.dashboard__event').count(),5)
})

// L2-012, L2-013, L2-014
test('synchronized playback and failed return to live',async t=>{
 const {page,click,button,m,now}=await live(t)
 await click('Review interval')
 await page.getByRole('dialog').getByRole('combobox',{name:'Machine'}).selectOption(m.id)
 await page.getByLabel('Start (UTC)').fill(new Date(now-200000).toISOString())
 await page.getByLabel('End (UTC)').fill(new Date(now).toISOString())
 await click('Load interval')
 await click('Previous event')
 await page.getByText(new Date(now-5000).toISOString(),{exact:true}).first().waitFor()
 await click('Previous event')
 await page.getByText('Active 1',{exact:true}).waitFor()
 await click('Jump to fault')
 await page.route('**/observations**',r=>r.abort(),{times:1})
 await click('Return to live')
 await page.getByText('Refresh failed').waitFor()
 assert.equal(await button('New job').count(),0)
 await click('Retry')
 await button('New job').waitFor()
 assert.ok(await button('New job').isEnabled())
})

// L2-019
test('reverse at twice speed and cross an interval',async t=>{
 const {page,click,m,now}=await live(t)
 await page.clock.install()
 await page.reload()
 await click('Review interval')
 await page.getByRole('dialog').getByRole('combobox',{name:'Machine'}).selectOption(m.id)
 await page.getByLabel('Start (UTC)').fill(new Date(now-10000).toISOString())
 await page.getByLabel('End (UTC)').fill(new Date(now).toISOString())
 await click('Load interval')
 await click('Backward')
 await page.getByLabel('Playback speed').selectOption('2')
 await click('Continuous')
 const prefetch=page.waitForResponse(r=>r.url().includes('/archive?'))
 await click('Play')
 await prefetch
 await page.clock.runFor(3000)
 const instant=page.getByLabel('Playhead UTC')
 assert.ok(Math.abs(Date.parse(await instant.inputValue())-(now-6000))<1000)
 await page.clock.runFor(3000)
 assert.ok(Date.parse(await instant.inputValue())<now-10000)
 await click('Pause')
})
