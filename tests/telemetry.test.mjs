// Acceptance Test
// Traces to: L2-009, L2-015
// Description: Check scope, replay, ordering and privacy at ingestion.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner,pair} from './server.mjs'
test('authorized observation archive',async t=>{
 const host=await owner(t),m=await pair(host)
 const event={id:'one',source:m.id,at:new Date().toISOString(),run:'',job:'',key:'active',value:{count:4}}
 const send=changes=>m.send('observe',{...event,...changes})
 for(const bad of [{id:''},{source:'wrong'},{key:'secret'},{at:'bad'},{run:'unknown'},{value:{count:'4'}},{value:{count:4,answer:'secret'}}])
   assert.ok([400,403].includes((await send(bad)).status()))
 const result=await (await send({})).json()
 assert.equal(result.sequence,1)
 assert.deepEqual(await (await send({})).json(),result)
 assert.equal((await send({value:{count:2}})).status(),409)
 assert.equal((await (await send({id:'two',at:new Date(Date.now()-60000).toISOString()})).json()).sequence,2)
 await host.post('boards/home/revoke/'+m.id,{})
 assert.equal((await send({})).status(),403)
})
