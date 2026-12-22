// Acceptance Test
// Traces to: L2-002, L2-004
// Description: Concurrent claim, replay and matching.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner,pair} from './server.mjs'
test('one claim, replay and exact versions',async t=>{
 const host=await owner(t)
 const workers=[await pair(host,'A')]
 workers.push(await pair(host,'B'))
 const ad=key=>({name:'Worker',jobs:true,workflows:[{title:'Test',key,inputs:[]}]})
 for(const w of workers)await w.send('advertise',ad('test@1'))
 const post=(path,data)=>host.post('boards/home/'+path,data)
 const workflow=await (await post('workflows',{submissionId:'a',key:'test@1',machine:'',inputs:{}})).json()
 for(const w of workers)await w.send('advertise',ad('test@2'))
 const job=await (await post('jobs',{submissionId:'b',prompt:'Hello'})).json()
 const claim=w=>w.send('claim',{requestId:'first'})
 const results=await Promise.all(workers.map(claim))
 assert.deepEqual(results.map(r=>r.status()).sort(),[200,204])
 const winner=workers[results.findIndex(r=>r.ok()&&r.status()===200)]
 const replay=await (await claim(winner)).json()
 assert.equal(replay.id,job.itemId)
 assert.equal(replay.claimant,winner.id)
 await winner.send('advertise',ad('test@1'))
 const next=await (await winner.send('claim',{requestId:'second'})).json()
 assert.equal(next.id,workflow.itemId)
 assert.equal(next.workflow.key,'test@1')
})
