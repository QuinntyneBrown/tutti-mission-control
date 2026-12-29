// Acceptance Test
// Traces to: L2-003, L2-010, L2-011, L2-013, L2-015
// Description: Inspect each observed waiting visit, keeping gaps and unstarted attempts out of completed waits.
import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {owner,pair} from './server.mjs'

async function fixture(t,rows){
 const host=await owner(t)
 const worker=await pair(host)
 const {click,page,post}=host
 await worker.send('advertise',{name:'Worker',jobs:true})
 const {itemId:run}=await (await post('boards/home/jobs',{submissionId:'wait',prompt:'Trace'})).json()
 await worker.send('claim',{requestId:'one'})
 const base=Math.floor(Date.now()/1000)*1000-600000
 const at=second=>new Date(base+second*1000).toISOString()
 for(const [index,[time,job,status]] of rows.entries()){
   const response=await worker.send('observe',{source:worker.id,id:String(index+1),run,job,key:'state',at:at(time),value:{status}})
   assert.ok(response.ok())
 }
 const db=new DatabaseSync(host.db,{timeout:3000})
 db.prepare('UPDATE jobs SET created=? WHERE id=?').run(at(0),run)
 db.prepare('UPDATE history SET at=? WHERE job=?').run(at(0),run)
 db.close()
 const report=async (time,jobs)=>{
   assert.ok((await worker.send('report',{id:run,status:'Claimed',jobs})).ok())
   const db=new DatabaseSync(host.db,{timeout:3000})
   db.prepare('UPDATE history SET at=? WHERE id=(SELECT max(id) FROM history WHERE job=?)').run(at(time),run)
   db.close()
 }
 const review=async(second,from=0)=>{
   await page.reload()
   await click('Review interval')
   await page.getByRole('dialog').getByRole('combobox',{name:'Machine'}).selectOption(worker.id)
   await page.getByLabel('Start (UTC)').fill(at(from))
   await page.getByLabel('End (UTC)').fill(at(second))
   await click('Load interval')
   await page.getByText('Paused',{exact:true}).waitFor()
 }
 const details=page.getByRole('dialog')
 const waits=job=>details.locator('[data-wait-job="'+job+'"]')
 const duration=(locator,name)=>locator.locator('[data-wait="'+name+'"]').innerText()
 return {...host,run,at,report,review,waits,details,duration}
}

test('285 seconds blocked then 120 seconds queued gives 405 seconds with evidence for the right visit',async t=>{
 const {page,click,at,report,review,waits,duration,details,url}=await fixture(t,[
   [415,'C','Running'],[295,'C','Queued'],[10,'C','Blocked'],[180,'C','Blocked'],[415,'B','Failed']
 ])
 await report(11,[{id:'C',state:'Blocked',observedAt:at(10),reason:'Waiting for input'}])
 await report(181,[{id:'C',state:'Blocked',observedAt:at(180),reason:'Waiting for approval'}])
 await report(296,[
   {id:'C',state:'Queued',observedAt:at(295),reason:'No available worker'},
   {id:'D',state:'Queued',observedAt:at(295),reason:'Wrong job'},
   {id:'C',state:'Blocked',observedAt:at(295),reason:'Wrong phase'},
   {id:'C',state:'Queued',observedAt:at(301),reason:'Wrong instant'}
 ])
 await report(525,[{id:'C',state:'Queued',observedAt:at(295),reason:'Future reason'}])
 await review(415)
 await click('Table')
 await page.getByText('120 s',{exact:true}).waitFor()
 await page.locator('.dashboard__event').filter({hasText:'C · Running'}).click()
 await click('Locate in run')
 const wait=waits('C')
 await wait.waitFor()
 const body=details.locator('.dialog__body')
 assert.equal(await body.getAttribute('tabindex'),'0')
 await body.focus()
 await body.press('End')
 await page.waitForFunction(()=>document.querySelector('dialog[open] .dialog__body').scrollTop>0)
 assert.equal(await wait.count(),1)
 assert.equal(await duration(wait,'Blocked'),'4m 45s')
 assert.equal(await duration(wait,'Queued'),'2m')
 assert.equal(await duration(wait,'Total waiting'),'6m 45s')
 const visits=wait.locator('ol li')
 assert.equal(await visits.count(),2)
 await visits.first().getByText(/Waiting for approval/).waitFor()
 const text=await visits.allTextContents()
 assert.ok(text[0].includes(at(10))&&text[0].includes(at(295))&&text[0].includes('Waiting for input'))
 assert.ok(text[1].includes(at(295))&&text[1].includes(at(415))&&text[1].includes('No available worker'))
 assert.doesNotMatch(await details.innerText(),/Wrong|Future reason/)
 const telemetry=await (await page.request.get(url+'/api/boards/home/observations')).json()
 assert.ok(telemetry.every(r=>Object.keys(r.data.value).join()==='status'))
 await click('Close')
 await page.getByLabel('Playhead UTC').fill(at(414))
 await page.getByLabel('Playhead UTC').press('Tab')
 await page.getByText('Waiting 1',{exact:true}).waitFor()
 await click('Trace · Command · Claimed')
 await wait.getByText('Open wait',{exact:true}).waitFor()
 assert.equal(await duration(wait,'Current queue age'),'1m 59s')
 assert.equal(await duration(wait,'Total open age'),'6m 44s')
 assert.equal(await duration(wait,'Completed queue wait'),'Unknown')
 assert.ok(!(await wait.innerText()).includes(at(415)))
})

test('each repeat visit contributes once and aborted attempts cannot complete the next wait',async t=>{
 const {page,click,waits,duration,review,at}=await fixture(t,[
   [1,'R','Blocked'],[21,'R','Queued'],[61,'R','Blocked'],[81,'R','Queued'],[111,'R','Running'],
   [10,'S','Queued'],[55,'S','Cancelled'],[85,'S','Accepted'],[100,'S','Blocked'],[120,'S','Queued'],
   [21,'U','Queued'],[30,'U','Interrupted'],[50,'U','Running'],
   [20,'F','Queued'],[30,'F','Failed'],[60,'F','Queued'],[76,'F','Running']
 ])
 await review(140)
 await click('Table')
 await page.getByText('70 s',{exact:true}).waitFor()
 await page.getByText('16 s',{exact:true}).waitFor()
 await click('Trace · Command · Claimed')
 const repeats=waits('R')
 assert.equal(await duration(repeats,'Blocked'),'40s')
 assert.equal(await duration(repeats,'Queued'),'1m 10s')
 assert.equal(await duration(repeats,'Total waiting'),'1m 50s')
 assert.deepEqual(await repeats.locator('ol [data-phase]').evaluateAll(els=>els.map(n=>n.dataset.phase)),['Blocked','Queued','Blocked','Queued'])
 const cancelled=waits('S').filter({hasText:'Cancelled'})
 assert.ok((await cancelled.innerText()).includes(at(55)))
 assert.equal(await duration(cancelled,'Completed queue wait'),'Unknown')
 const open=waits('S').filter({hasText:'Open wait'})
 assert.equal(await duration(open,'Current queue age'),'20s')
 assert.equal(await duration(open,'Total open age'),'40s')
 assert.equal(await duration(waits('U').filter({hasText:'Interrupted'}),'Completed queue wait'),'Unknown')
 assert.equal(await duration(waits('U').filter({hasText:'Start observed'}),'Queued'),'Unknown')
})

test('missing entry and missing start stay unknown, ten open queues supply no completed waits',async t=>{
 const {page,click,waits,review,at,duration,report}=await fixture(t,[
   [10,'G','Blocked'],[415,'G','Running'],[40,'H','Running'],
   ...Array.from({length:10},(_,i)=>[50,'Q'+i,'Queued'])
 ])
 await report(15,[{id:'G',state:'Blocked',reason:'Undated claim'}])
 await review(500)
 await page.getByText('Waiting 10',{exact:true}).waitFor()
 await click('Table')
 assert.equal(await page.locator('.job-count__table').getByText(/^\d+ s$/).count(),0)
 await click('Trace · Command · Claimed')
 const gap=waits('G')
 assert.equal(await duration(gap,'Blocked'),'Unknown')
 assert.equal(await duration(gap,'Queued'),'Unknown')
 assert.equal(await duration(gap,'Total waiting'),'6m 45s')
 assert.equal(await duration(waits('H'),'Total waiting'),'Unknown')
 assert.match(await gap.innerText(),/Queue entry missing/)
 assert.match(await gap.innerText(),/Reason not reported/)
 assert.doesNotMatch(await gap.innerText(),/Undated/)
 assert.equal(await page.getByText('Open wait',{exact:true}).count(),10)
 assert.ok((await waits('Q1').innerText()).includes(at(500)))
 await click('Close')
 await review(500,350)
 await click('Trace · Command · Claimed')
 assert.equal(await duration(gap,'Total waiting'),'6m 45s')
})

test('a replay window starting inside a second queue preserves both visits without adding earlier events',async t=>{
 const {page,click,waits,review,duration}=await fixture(t,[
   [10,'R','Queued'],[50,'R','Blocked'],[75,'R','Queued'],[85,'R','Queued'],[110,'R','Running']
 ])
 await review(130,90)
 await click('Table')
 await page.getByText('75 s',{exact:true}).waitFor()
 assert.equal(await page.locator('.dashboard__event').count(),1)
 assert.equal(await page.locator('.job-count__table tbody tr').count(),1)
 await click('Trace · Command · Claimed')
 assert.equal(await duration(waits('R'),'Queued'),'1m 15s')
 assert.equal(await duration(waits('R'),'Blocked'),'25s')
 assert.equal(await duration(waits('R'),'Total waiting'),'1m 40s')
})
