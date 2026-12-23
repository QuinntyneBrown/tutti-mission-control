// Acceptance Test
// Traces to: L2-006 AC1 and AC10–18, L2-013 AC4 and AC8, L2-015 AC3–6,
// L2-016 AC1–9, L2-017 AC1 and AC3–5, L2-018 AC3 and AC5–6
// Description: Edit the dashboard by identity and verify temporary focus, reversal and board-scoped saves.
import {test,before,after} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'

let browser
before(async()=>{browser=await chromium.launch()})
after(async()=>{await browser?.close()})

async function example(t,path='pages/live/default',width=1280){
  const page=await browser.newPage({viewport:{width,height:850}})
  const errors=[]
  page.setDefaultTimeout(4800)
  page.on('pageerror',e=>errors.push(e.message))
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])})
  const open=ref=>page.goto(pathToFileURL('docs/mocks/'+ref+'.html')+'?chrome=0')
  const button=name=>page.getByRole('button',{name,exact:true})
  const field=name=>page.getByLabel(name,{exact:true})
  const keys=selector=>page.locator(selector).evaluateAll(list=>list.map(item=>item.dataset.tileId||item.dataset.draftId))
  const grid=()=>keys('[data-grid] > [data-tile-id]')
  const order=()=>keys('[data-draft-id]')
  await open(path)
  return {page,open,button,field,grid,order}
}

test('Preview movement and resizing support undo, redo and cancellation without changing the saved grid',async t=>{
  const {page,button,field,grid,order}=await example(t)
  assert.deepEqual(await grid(),['0','1','2','3'])
  await button('Edit layout').click()
  assert.deepEqual(await order(),await grid())
  await button('Move down Job counts').press('Enter')
  assert.deepEqual(await order(),['1','0','2','3'])
  assert.equal(await button('Move down Job counts').evaluate(el=>el===document.activeElement),true)
  await field('Size of Job counts').selectOption('3')
  assert.equal(await page.locator('[data-draft-id="0"]').getAttribute('data-size'),'3')
  await button('Undo change').click()
  assert.equal(await page.locator('[data-draft-id="0"]').getAttribute('data-size'),'0')
  await button('Redo change').click()
  assert.equal(await page.locator('[data-draft-id="0"]').getAttribute('data-size'),'3')
  await button('Cancel').click()
  assert.deepEqual(await grid(),['0','1','2','3'])
  assert.ok(await button('Edit layout').evaluate(el=>el===document.activeElement))
})

test('Two chart instances keep distinct identities through removal, undo and reload',async t=>{
  const {page,button,field,grid,order}=await example(t,'pages/live/default',360)
  await button('Edit layout').click()
  assert.equal(await page.locator('[data-layout-editor]').count(),1)
  for(const title of ['Morning','Afternoon']){
    await field('Tile type').selectOption('Telemetry chart')
    await button('Add tile').click()
    await field('Tile title').fill(title)
  }
  const ids=await order()
  assert.equal(new Set(ids).size,6)
  await button('Remove Afternoon').click()
  assert.deepEqual(await order(),ids.slice(0,5))
  await button('Undo change').click()
  assert.deepEqual(await order(),ids)
  await button('Save layout').click()
  await page.locator('[role=dialog]').waitFor({state:'detached'})
  await page.reload()
  assert.deepEqual(await grid(),ids)
  assert.ok(await button('Maximize Morning').isVisible())
  assert.ok(await button('Maximize Afternoon').isVisible())
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('mission-demo-layout:Home lab')))
  assert.doesNotMatch(JSON.stringify(saved),/events":|data-observed|history|response|password|token|playhead|focused|telemetryPayload/i)
})

test('Review editing and temporary maximize retain UTC, restore focus and cannot authorize work',async t=>{
  const {page,button,field,grid}=await example(t,'pages/review/at-fault',992)
  assert.deepEqual(await grid(),['0','1','2','3'])
  await button('Maximize Events').press('Enter')
  assert.equal(await page.locator('[data-tile-id]:visible').count(),1)
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('[data-tile-id]:visible').count(),4)
  assert.ok(await button('Maximize Events').evaluate(el=>el===document.activeElement))
  await button('Edit layout').press('Enter')
  assert.match(await page.locator('[data-layout-context]').innerText(),/Review.*10:02:50 UTC/)
  await button('Move down Job counts').click()
  await button('Save layout').click()
  await page.locator('[role=dialog]').waitFor({state:'detached'})
  assert.equal(await field('Playhead').inputValue(),'170')
  assert.deepEqual(await grid(),['1','0','2','3'])
  assert.ok(await button('New job').isDisabled())
  assert.ok(await button('Machines').isDisabled())
  assert.ok(await page.locator('[data-choose-board]').isDisabled())
})

test('A newer revision cannot be overwritten by an unaware draft, and recovered edits stay reversible',async t=>{
  const {page,button,field,grid,order}=await example(t)
  await button('Edit layout').click()
  await field('Tile title').fill('Investigate')
  await page.evaluate(()=>{
    const tiles=[...document.querySelectorAll('[data-tile-id]')].map(row=>JSON.parse(row.dataset.tile)).reverse()
    localStorage.setItem('mission-demo-layout:Home lab',JSON.stringify({revision:8,tiles}))
  })
  await button('Save layout').click()
  await button('Load saved version').waitFor()
  assert.equal(await field('Tile title').inputValue(),'Investigate')
  assert.deepEqual(await grid(),['0','1','2','3'])
  await button('Load saved version').click()
  assert.deepEqual(await order(),['3','2','1','0'])
  await button('Undo change').click()
  assert.equal(await field('Tile title').inputValue(),'Investigate')
  await button('Save layout').click()
  await page.locator('[role=dialog]').waitFor({state:'detached'})
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('mission-demo-layout:Home lab')))
  assert.equal(saved.revision,9)
  assert.equal(saved.tiles[0].title,'Investigate')
})

test('Saving one board keeps the original Live range, source, events filter and table presentation',async t=>{
  const {page,open,button,field}=await example(t,'pages/live/filter-air')
  await field('Trailing range').selectOption('300')
  await button('Table').click()
  await button('Faults').click()
  await button('Edit layout').click()
  await field('Size of Job counts').selectOption('1')
  await button('Save layout').click()
  await page.locator('[role=dialog]').waitFor({state:'detached'})
  await open('pages/live/default')
  await page.waitForFunction(()=>document.querySelector('[aria-label="Machine filter"]')?.value==='MC-12')
  assert.equal(await field('Trailing range').inputValue(),'300')
  assert.equal(await button('Table').getAttribute('aria-pressed'),'true')
  assert.equal(await button('Faults').getAttribute('aria-pressed'),'true')
  assert.equal(await page.locator('[data-tile-id="0"]').getAttribute('data-wide'),'true')
})

test('When the focused tile is removed its next neighbour receives focus and the whole layout returns',async t=>{
  const {page,button,grid}=await example(t)
  await button('Maximize Machines').click()
  await button('Edit layout').click()
  await page.locator('[data-draft-id="1"]').click()
  await button('Remove Machines').click()
  await button('Save layout').click()
  await page.locator('[role=dialog]').waitFor({state:'detached'})
  await page.waitForFunction(()=>document.activeElement?.hasAttribute('data-maximize'))
  assert.deepEqual(await grid(),['0','2','3'])
  assert.ok(await button('Maximize Runs').evaluate(el=>el===document.activeElement))
  assert.equal(await page.locator('[data-tile-id]:visible').count(),3)
})

test('Review saves preserve the original Live presentation and filtering, including across reloads',async t=>{
  const {page,button,field}=await example(t)
  await button('Table').click()
  await button('Faults').click()
  await button('Review').click()
  await field('Playhead').waitFor()
  await button('Chart').click()
  await button('Edit layout').click()
  await field('Size of Job counts').selectOption('2')
  await button('Save layout').click()
  await page.locator('[role=dialog]').waitFor({state:'detached'})
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('mission-demo-layout:Home lab')))
  assert.ok(saved.table && saved.faults)
  await button('Return to live').click()
  await page.locator('[data-playback]').waitFor({state:'detached'})
  for(const reload of [false,true]){
    if(reload)await page.reload()
    assert.equal(await button('Table').getAttribute('aria-pressed'),'true')
    assert.equal(await button('Faults').getAttribute('aria-pressed'),'true')
  }
})
