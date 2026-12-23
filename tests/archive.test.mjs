// Acceptance Test
// Traces to: L2-012, L2-014, L2-015
// Description: Bound history, preserve baselines, aggregates and review a completed run.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner,pair} from './server.mjs'
import {DatabaseSync} from 'node:sqlite'
test('archive pages, earlier baseline and numeric buckets',async t=>{
 const host=await owner(t),m=await pair(host)
 // The signed-in dashboard can refresh while this fixture seeds the archive.
 const db=new DatabaseSync(host.db,{timeout:3000})
 const start=Date.now()-10000
 const insert=db.prepare('INSERT INTO observations VALUES(?,?,?,?,?,?,?)')
 for(let i=-1;i<235;i++){
  const at=new Date(start+i).toISOString()
  insert.run('home',m.id,String(i),i+2,at,start+i,JSON.stringify({source:m.id,id:String(i),at,key:'active',value:{count:[4,9,2,5][i]??5},job:'',run:''}))
 }
 db.close()
 const get=s=>host.page.request.get(host.url+'/api/boards/home/archive?machine='+m.id+'&start='+start+s)
 assert.equal((await get('&end='+start)).status(),400)
 const pages=[]
 for(const page of [0,1,2])pages.push(await (await get('&end='+(start+234)+'&page='+page)).json())
 assert.deepEqual(pages.map(p=>p.rows.length),[100,100,35])
 assert.equal(pages[0].baseline[0].sequence,1)
 assert.equal(new Set(pages.flatMap(p=>p.rows.map(r=>r.sequence))).size,235)
 const {rows}=await (await get('&end='+(start+3)+'&buckets=1')).json()
 assert.equal(rows.length,1)
 assert.deepEqual([rows[0].min,rows[0].max,rows[0].data.value.count],[2,9,5])
})

test('review completed run after revocation',async t=>{
 const host=await owner(t),m=await pair(host)
 await m.send('advertise',{name:'Fixture',jobs:true})
 const {itemId:id}=await (await host.post('boards/home/jobs',{submissionId:'a',prompt:'Inspect'})).json()
 await m.send('claim',{requestId:'a'})
 await m.send('report',{id,status:'Running'})
 await m.send('report',{id,status:'Succeeded'})
 await host.post('boards/home/revoke/'+m.id,{})
 await host.page.reload()
 await host.click('Inspect · Succeeded')
 await host.click('Review telemetry')
 await host.page.getByText('Paused',{exact:true}).waitFor()
 await host.page.getByText('Missing',{exact:true}).waitFor()
 assert.equal(await host.button('New job').count(),0)
})
