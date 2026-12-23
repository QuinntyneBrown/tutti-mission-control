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
 await page.locator('.dashboard__wide').waitFor()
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
  tiles:[{id:crypto.randomUUID(),type:'chart',size:'standard',metrics}]})
 assert.equal((await save(0,metrics)).status(),200)
 assert.equal((await save(1,[...metrics,'waiting'])).status(),400)
 assert.equal((await save(1,['unknown'])).status(),400)
})
