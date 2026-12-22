// Acceptance Test
// Traces to: L2-001, L2-002, L2-005, L2-010
// Description: Require a permitted pin and keep it through rename and offline release.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner,pair} from './server.mjs'
import {DatabaseSync} from 'node:sqlite'
test('stable authorized pin',async t=>{
 const host=await owner(t)
 const {page,url,post}=host
 const {id,send}=await pair(host)
 const draft={title:'Test',description:'Release',machine:id}
 const save=()=>post('boards/home/drafts',draft)
 assert.equal((await save()).status(),400)
 assert.ok((await send('advertise',{name:'Worker',jobs:true,reachable:false})).ok())
 const {id:job}=await (await save()).json()
 assert.ok((await send('advertise',{name:'Renamed',jobs:true})).ok())
 const db=new DatabaseSync(host.db)
 db.exec('UPDATE machines SET contact=0')
 db.close()
 assert.equal((await post('boards/home/release/'+job,{machine:'unknown'})).status(),400)
 assert.ok((await post('boards/home/release/'+job,{machine:id})).ok())
 const snapshot=await (await page.request.get(url+'/api/boards/home')).json()
 assert.equal(snapshot.items[0].machine,id)
 assert.equal(snapshot.machines[0].name,'Renamed')
 assert.equal(snapshot.machines[0].online,false)
})
