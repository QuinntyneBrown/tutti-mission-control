// Acceptance Test
// Traces to: L2-003, L2-006, L2-011
// Description: Authenticate history writes, preserve queued references and reject terminal mutations.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner,pair} from './server.mjs'
test('only claimant advances run history',async t=>{
 const host=await owner(t), worker=await pair(host), other=await pair(host)
 await worker.send('advertise',{name:'Worker',jobs:true})
 const {itemId}=await (await host.post('boards/home/jobs',{submissionId:'a',prompt:'Compile'})).json()
 await worker.send('claim',{requestId:'a'})
 const jobs=[{id:'local1',state:'Queued',reason:'Capacity'}]
 const report=(status,result='',agent=worker)=>agent.send('report',{id:itemId,status,result,jobs})
 assert.equal((await report('Running','',other)).status(),403)
 assert.equal((await report('Succeeded')).status(),409)
 assert.equal((await report('Failed','x'.repeat(4097))).status(),400)
 for(const status of ['Claimed','Running','Running','Succeeded','Succeeded']){
  if(status!=='Claimed')jobs[0].state=status
  assert.ok((await report(status)).ok())
 }
 assert.equal((await report('Failed')).status(),409)
 await host.page.reload()
 await host.click('Compile · Succeeded')
 const timeline=host.page.locator('dialog li')
 await timeline.last().waitFor()
 assert.equal(await timeline.count(),5)
 await host.page.getByText('local1',{exact:false}).first().waitFor()
})
