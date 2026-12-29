// Acceptance Test
// Traces to: L2-006, L2-011, L2-016
// Description: Save, restore and cancel an ordered per-board grid.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner} from './server.mjs'
test('edit and restore layout',async t=>{
 const {page,click,post}=await owner(t)
 await click('Edit layout')
 await click('Move down Job counts')
 await page.getByLabel('Size Job counts').selectOption('wide')
 await click('Remove Events')
 await click('Save layout')
 await page.getByText('Edit layout').waitFor()
 await page.reload()
 await page.locator('[data-col-span="12"]').waitFor()
 assert.deepEqual(await page.locator('.console__tile h2').allTextContents(),['Machines','Job counts','Runs'])
 await click('Maximize Runs')
 await page.keyboard.press('Escape')
 await click('Edit layout')
 await click('Restore all tiles')
 await click('Cancel')
 await page.getByText("Edit layout").waitFor()
 assert.equal(await page.locator('.console__tile').count(),3)
 assert.equal((await post('boards/home/layout',{tiles:[]})).status(),400)
})

// L2-017
test('two registered instances and unavailable type fallback',async t=>{
 const {page,click}=await owner(t)
 await click('Edit layout')
 await page.getByLabel('Tile type').selectOption('chart')
 await click('Add tile')
 await click('Add tile')
 await click('Save layout')
 await page.getByText('Layout saved').waitFor()
 assert.equal(await page.getByRole('heading',{name:'Telemetry chart'}).count(),2)
 await page.route('**/layout',async route=>{
  const res=await route.fetch(),layout=await res.json()
  layout.tiles.at(-1).type='missing'
  await route.fulfill({json:layout})
 })
 await page.reload()
 await page.getByText('Unavailable tile · missing').waitFor()
 assert.equal(await page.getByRole('heading',{name:'Telemetry chart'}).count(),1)
})

// L2-018
test('independent metric order and validation',async t=>{
 const {page,click,post}=await owner(t)
 await click('Edit layout')
 await click('Add tile')
 await page.getByLabel('Tile type').selectOption('list')
 await click('Add tile')
 await click('Configure Telemetry chart')
 await page.getByLabel('Waiting jobs').uncheck()
 await click('Apply metrics')
 await click('Save layout')
 await page.getByText('Layout saved').waitFor()
 await page.reload()
 await page.getByRole('heading',{name:'Telemetry list'}).waitFor()
 await click('Edit layout')
 await click('Configure Telemetry chart')
 assert.equal(await page.getByLabel('Waiting jobs').isChecked(),false)
 await click('Apply metrics')
 await click('Configure Telemetry list')
 assert.equal(await page.getByLabel('Waiting jobs').isChecked(),true)
})

test('accept 500 scoped metrics, reject 501 and unknown fields',async t=>{
 const {DatabaseSync}=await import('node:sqlite')
 const {db,post}=await owner(t)
 // The signed-in dashboard can refresh while this fixture seeds the machines.
 const store=new DatabaseSync(db,{timeout:3000})
 const insert=store.prepare("INSERT INTO machines(id,board,name,digest) VALUES(?,'home','Fixture',?)")
 const metrics=[]
 for(let i=0;i<250;i++){
  const id=crypto.randomUUID()
  insert.run(id,crypto.randomUUID())
  metrics.push('active:'+id,'waiting:'+id)
 }
 store.close()
 const save=(revision,metrics)=>post('boards/home/layout',{revision,range:15,machine:'',table:false,faults:false,
  tiles:[{id:crypto.randomUUID(),type:'chart',x:0,y:0,w:6,h:4,metrics}]})
 assert.equal((await save(0,metrics)).status(),200)
 assert.equal((await save(1,[...metrics,'waiting'])).status(),400)
 assert.equal((await save(1,['unknown'])).status(),400)
})

test('persist 12-column geometry, metadata and run filter; reject invalid bounds and overlap',async t=>{
 const {DatabaseSync}=await import('node:sqlite')
 const {db,page,url,post}=await owner(t)
 const machineId=crypto.randomUUID(), runId=crypto.randomUUID()
 const store=new DatabaseSync(db,{timeout:3000})
 store.prepare("INSERT INTO machines(id,board,name,digest) VALUES(?,'home','Air',?)").run(machineId,crypto.randomUUID())
 store.close()

 const base={revision:0,range:15,machine:'',run:runId,table:true,faults:false,tiles:[
  {id:crypto.randomUUID(),type:'counts',x:0,y:0,w:7,h:4,title:'Active & Waiting'},
  {id:crypto.randomUUID(),type:'events',x:7,y:0,w:5,h:4,faults:true},
  {id:crypto.randomUUID(),type:'table',x:0,y:4,w:12,h:4,title:'Air summary',source:machineId,summaryMinutes:5,metrics:['active:'+machineId]}
 ]}
 const ok=await post('boards/home/layout',base)
 assert.equal(ok.status(),200)
 const loaded=await (await page.request.get(url+'/api/boards/home/layout')).json()
 assert.equal(loaded.run,runId)
 assert.equal(loaded.tiles[0].x,0)
 assert.equal(loaded.tiles[0].w,7)
 assert.equal(loaded.tiles[0].title,'Active & Waiting')
 assert.equal(loaded.tiles[1].faults,true)
 assert.equal(loaded.tiles[2].source,machineId)
 assert.equal(loaded.tiles[2].summaryMinutes,5)

 const bad=(patch)=>post('boards/home/layout',{...base,revision:1,...patch})
 // overlap
 assert.equal((await bad({tiles:[
  {id:crypto.randomUUID(),type:'counts',x:0,y:0,w:7,h:4},
  {id:crypto.randomUUID(),type:'machines',x:6,y:0,w:5,h:4}
 ]})).status(),400)
 // x + w > 12
 assert.equal((await bad({tiles:[{id:crypto.randomUUID(),type:'counts',x:8,y:0,w:5,h:4}]})).status(),400)
 // w < 2
 assert.equal((await bad({tiles:[{id:crypto.randomUUID(),type:'counts',x:0,y:0,w:1,h:4}]})).status(),400)
 // h < 2
 assert.equal((await bad({tiles:[{id:crypto.randomUUID(),type:'counts',x:0,y:0,w:6,h:1}]})).status(),400)
 // title > 42 or whitespace
 assert.equal((await bad({tiles:[{id:crypto.randomUUID(),type:'counts',x:0,y:0,w:6,h:4,title:'x'.repeat(43)}]})).status(),400)
 assert.equal((await bad({tiles:[{id:crypto.randomUUID(),type:'counts',x:0,y:0,w:6,h:4,title:'   '}]})).status(),400)
 // unauthorized source
 assert.equal((await bad({tiles:[{id:crypto.randomUUID(),type:'chart',x:0,y:0,w:6,h:4,source:crypto.randomUUID(),metrics:['active']}]})).status(),400)
 // invalid summaryMinutes
 assert.equal((await bad({tiles:[{id:crypto.randomUUID(),type:'table',x:0,y:0,w:6,h:4,summaryMinutes:3,metrics:['active']}]})).status(),400)
 // new unknown type rejected
 assert.equal((await bad({tiles:[{id:crypto.randomUUID(),type:'rogue-plugin',x:0,y:0,w:6,h:4}]})).status(),400)
})

test('migrate legacy size-only layout on read and preserve unavailable plugin config on move',async t=>{
 const {DatabaseSync}=await import('node:sqlite')
 const {db,page,url,post}=await owner(t)
 const ids=[crypto.randomUUID(),crypto.randomUUID(),crypto.randomUUID(),crypto.randomUUID()]
 const legacy={revision:3,machine:'',range:15,table:false,faults:false,tiles:[
  {id:ids[0],type:'counts',size:'standard'},
  {id:ids[1],type:'machines',size:'standard'},
  {id:ids[2],type:'runs',size:'standard'},
  {id:ids[3],type:'events',size:'standard'}
 ]}
 const store=new DatabaseSync(db,{timeout:3000})
 store.prepare("UPDATE boards SET revision=3,layout=? WHERE id='home'").run(JSON.stringify(legacy))
 store.close()
 const migrated=await (await page.request.get(url+'/api/boards/home/layout')).json()
 assert.equal(migrated.run,'')
 assert.deepEqual(migrated.tiles.map(t=>[t.x,t.y,t.w,t.h]),[[0,0,7,4],[7,0,5,4],[0,4,7,4],[7,4,5,4]])

 // Seed unavailable plugin tile with opaque config, move it, verify config preserved verbatim
 const missingId=crypto.randomUUID()
 const withMissing={revision:4,machine:'',range:15,table:false,faults:false,run:'',tiles:[
  {id:ids[0],type:'counts',x:0,y:0,w:7,h:4},
  {id:missingId,type:'vendor-widget',x:7,y:0,w:5,h:4,config:{opaque:'keep-me',threshold:42}}
 ]}
 const store2=new DatabaseSync(db,{timeout:3000})
 store2.prepare("UPDATE boards SET revision=4,layout=? WHERE id='home'").run(JSON.stringify(withMissing))
 store2.close()
 const moved=await post('boards/home/layout',{...withMissing,tiles:[
  withMissing.tiles[0],
  {id:missingId,type:'vendor-widget',x:0,y:4,w:6,h:4,config:{opaque:'tampered'}}
 ]})
 assert.equal(moved.status(),200)
 const after=await moved.json()
 const kept=after.tiles.find(t=>t.id===missingId)
 assert.equal(kept.type,'vendor-widget')
 assert.equal(kept.y,4)
 assert.deepEqual(kept.config,{opaque:'keep-me',threshold:42})
})
