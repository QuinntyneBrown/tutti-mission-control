// Acceptance Test
// Traces to: L2-011 AC7, L2-016 AC1-2, AC6-7, AC9, L2-017 AC1
// Description: Sticky in-place Edit toolbar with Add tile, Undo/Redo, Restore all tiles, empty-draft guard, Cancel, Save layout and Review isolation.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner,pair} from './server.mjs'

test('Edit toolbar adds duplicate registered tiles, supports Undo/Redo, guards empty drafts, cancels and saves',async t=>{
  const {page,click,button}=await owner(t)
  await click('Edit layout')
  await page.locator('[data-edit-toolbar="true"]').waitFor()
  assert.equal(await page.locator('.edit-toolbar__badge').textContent(),'Edit mode')
  const toolbar = page.locator('[data-edit-toolbar]')
  assert.equal(await toolbar.locator('.edit-toolbar__grid-tag').count(), 0)
  assert.doesNotMatch(await toolbar.innerText(), /12\s*×\s*∞/)
  assert.match(await toolbar.locator('[data-layout-context]').innerText(), /Home · Live/)
  for (const action of await page.locator('.tile-card__actions').all()) {
    const remove = action.getByRole('button', { name: /^Delete / });
    assert.equal((await remove.textContent()).trim(), '');
    assert.equal(await remove.locator('svg[aria-hidden=true] use[href="#mc-trash-2"]').count(), 1);
  }
  assert.equal(await page.locator('symbol[id=mc-trash-2]').count(), 1);
  const idleStatus = toolbar.locator('.edit-toolbar__status')
  assert.equal((await idleStatus.textContent()).trim(), '')
  assert.ok((await idleStatus.boundingBox()).height <= 1)
  assert.ok(await button('Undo').isDisabled())
  assert.ok(await button('Redo').isDisabled())

  // Add two chart tiles into distinct non-overlapping slots
  const expectTiles=async(n)=>page.waitForFunction(c=>document.querySelectorAll('.tile-grid__cell').length===c,n)
  await page.getByLabel('Tile type').selectOption('chart')
  await click('Add tile')
  await expectTiles(5)
  await click('Add tile')
  await expectTiles(6)
  assert.ok(await button('Undo').isEnabled())

  // Undo & Redo
  await click('Undo')
  await expectTiles(5)
  assert.ok(await button('Redo').isEnabled())
  await click('Redo')
  await expectTiles(6)

  // Save shows post-save .layout-notice and persists on reload
  await click('Save layout')
  await page.locator('.layout-notice').waitFor()
  await page.reload()
  await expectTiles(6)

  // Empty draft disables Save and shows .layout-editor__empty; Restore all recovers
  await click('Edit layout')
  for(let i=0;i<6;i++){
    await page.getByRole('button',{name:/^Delete /}).first().click()
    await expectTiles(5-i)
  }
  assert.ok(await button('Save layout').isDisabled())
  await page.locator('.layout-editor__empty').waitFor()
  await click('Restore all tiles')
  await expectTiles(4)
  assert.ok(await button('Save layout').isEnabled())

  // Cancel discards draft
  await click('Cancel')
  await expectTiles(6)
  await click('Edit layout')
  await idleStatus.waitFor({state:'attached'})
  assert.equal((await idleStatus.textContent()).trim(), '')
  await click('Restore all tiles')
  await idleStatus.filter({hasText:'Restored four default tiles'}).waitFor()
  await click('Cancel')
})

test('Editing layout during Review keeps work submission, machine admin and board switching disabled',async t=>{
  const host=await owner(t), m=await pair(host)
  await m.send('advertise',{name:'Worker',jobs:true,reachable:true})
  const {itemId}=await (await host.post('boards/home/jobs',{submissionId:'rev-e1',prompt:'Build'})).json()
  await m.send('claim',{requestId:'rev-c1'})
  const now=Date.now()
  await m.send('observe',{source:m.id,id:'rev-o1',run:itemId,job:'j1',at:new Date(now-5000).toISOString(),key:'state',value:{status:'Running'}})
  const {page,click,button}=host
  await page.reload()
  await click('Review interval')
  await page.getByRole('dialog').getByRole('combobox',{name:'Machine'}).selectOption(m.id)
  await page.getByLabel('Start (UTC)').fill(new Date(now-60000).toISOString())
  await page.getByLabel('End (UTC)').fill(new Date(now).toISOString())
  await click('Load interval')
  const playhead=await page.getByLabel('Playhead UTC').inputValue()

  await click('Edit layout')
  await page.locator('[data-edit-toolbar="true"]').waitFor()
  assert.match(await page.locator('[data-layout-context="true"]').textContent(),/Review/)
  assert.equal((await page.locator('.edit-toolbar__status').textContent()).trim(), '')
  assert.equal(await button('New job').count(),0)
  assert.equal(await button('Run workflow').count(),0)
  assert.equal(await button('Machines').count(),0)
  assert.equal(await button(/^Boards · /).count(),0)
  assert.equal(await page.getByLabel('Playhead UTC').inputValue(),playhead)
  await click('Cancel')
})

test('Edit mode renders inert card bodies, 1-12 ruler, dashed backdrop, unavailable placeholder and transfers focus on delete',async t=>{
  const {page,click}=await owner(t)
  await page.setViewportSize({width:1280,height:800})
  await click('Edit layout')
  await page.locator('.tile-grid-ruler').waitFor()
  assert.equal(await page.locator('.tile-grid-ruler span').count(),12)
  assert.ok(await page.locator('.tile-grid-backdrop').isVisible())
  assert.equal(await page.locator('.tile-card__chrome').count(),4)
  assert.equal(await page.locator('.tile-card__size, .tile-card__readonly').count(), 0)
  assert.equal(await page.locator('.tile-grid__cell .console__tile[inert]').count(),4)
  assert.equal(await page.locator('.tile-grid__focus').count(),0)

  // Ruler and backdrop hide below 768 px
  await page.setViewportSize({width:360,height:800})
  assert.ok(await page.locator('.tile-grid-ruler').isHidden())
  assert.ok(await page.locator('.tile-grid-backdrop').isHidden())
  await page.setViewportSize({width:1280,height:800})

  // Delete transfers focus to the next card's move handle
  await click('Delete Job counts')
  await page.waitForFunction(()=>document.querySelectorAll('.tile-grid__cell').length===3)
  assert.match(await page.evaluate(()=>document.activeElement?.getAttribute('aria-label')||''),/^Machines — move or resize/)

  // Unavailable plugin placeholder renders dashed chrome in Edit mode
  await page.route('**/layout',async route=>{
    if(route.request().method()!=='GET')return route.continue()
    const res=await route.fetch()
    const layout=await res.json()
    route.fulfill({json:{revision:1,machine:'',run:'',range:15,table:false,faults:false,tiles:[
      {id:crypto.randomUUID(),type:'counts',x:0,y:0,w:7,h:4},
      {id:crypto.randomUUID(),type:'missing-plugin',x:7,y:0,w:5,h:4}
    ]}})
  })
  await page.reload()
  await page.locator('[data-missing="true"]').waitFor()
  await click('Edit layout')
  assert.equal(await page.locator('.tile-grid__cell[data-missing="true"]').count(),1)
  await click('Delete missing-plugin')
  await page.waitForFunction(()=>document.querySelectorAll('.tile-grid__cell').length===1)
})

test('Pointer drag-to-move shows snap ghost preview, resolves collisions downward, cancels on Escape and persists on save',async t=>{
  const {page,click}=await owner(t)
  await page.setViewportSize({width:1280,height:800})
  await click('Edit layout')
  const handle=page.getByRole('button',{name:/^Job counts — move or resize/})
  await handle.waitFor()
  const box=await handle.boundingBox()
  const gridBox=await page.locator('.tile-grid').boundingBox()
  const colStep=(gridBox.width+12)/12

  // Start drag and move 3 columns right; verify ghost preview and dragging flag
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width/2+colStep*3,box.y+box.height/2,{steps:4})
  await page.locator('.tile-grid__ghost').waitFor()
  const ghostText=await page.locator('.tile-grid__ghost').textContent()
  assert.match(ghostText,/Col \d+ · Row \d+ · 7×4/)
  assert.equal(await page.locator('.tile-grid__cell[data-dragging="true"]').count(),1)

  // Cancel with Escape restores original position
  await page.keyboard.press('Escape')
  await page.locator('.tile-grid__ghost').waitFor({state:'detached'})
  await page.mouse.up()
  assert.equal(await page.locator('.tile-grid__cell').first().evaluate(el=>getComputedStyle(el).getPropertyValue('--col-start').trim()),'1')

  // Drag again and drop; assert non-overlapping geometry and reload persistence
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width/2+colStep*3,box.y+box.height/2,{steps:4})
  await page.mouse.up()
  const rects=await page.locator('.tile-grid__cell').evaluateAll(els=>els.map(el=>{
    const s=getComputedStyle(el)
    return {
      id:el.dataset.tileId,
      x:Number(s.getPropertyValue('--col-start'))-1,
      y:Number(s.getPropertyValue('--row-start'))-1,
      w:Number(s.getPropertyValue('--col-span')),
      h:Number(s.getPropertyValue('--row-span'))
    }
  }))
  const moved=rects.find(r=>r.w===7&&r.x>0)
  assert.ok(moved,'expected Job counts to move right')
  for(let i=0;i<rects.length;i++){
    for(let j=i+1;j<rects.length;j++){
      const a=rects[i],b=rects[j]
      const overlap=a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y
      assert.equal(overlap,false,`unexpected overlap ${JSON.stringify(a)} vs ${JSON.stringify(b)}`)
    }
  }
  await click('Save layout')
  await page.locator('.layout-notice').waitFor()
  await page.reload()
  const savedCol=await page.locator(`[data-tile-id="${moved.id}"]`).evaluate(el=>getComputedStyle(el).getPropertyValue('--col-start').trim())
  assert.equal(savedCol,String(moved.x+1))
})

test('East, south and corner resize handles clamp to 2-12 cols and 2+ rows with collision reflow, undo and save',async t=>{
  const {page,click}=await owner(t)
  await page.setViewportSize({width:1280,height:800})
  await click('Edit layout')
  const first=page.locator('.tile-grid__cell').first()
  const tileId=await first.getAttribute('data-tile-id')
  const gridBox=await page.locator('.tile-grid').boundingBox()
  const colStep=(gridBox.width+12)/12

  // East handle: shrink way past left clamps to w=2
  const east=first.locator('.tile-card__resize--e')
  await east.waitFor()
  const eb=await east.boundingBox()
  await page.mouse.move(eb.x+eb.width/2,eb.y+eb.height/2)
  await page.mouse.down()
  await page.mouse.move(eb.x-colStep*10,eb.y+eb.height/2,{steps:4})
  assert.match(await page.locator('.tile-grid__ghost').textContent(),/2×4/)
  await page.mouse.up()
  assert.equal(await first.evaluate(el=>getComputedStyle(el).getPropertyValue('--col-span').trim()),'2')

  // Undo restores w=7
  await click('Undo')
  await page.waitForFunction(id=>getComputedStyle(document.querySelector(`[data-tile-id="${id}"]`)).getPropertyValue('--col-span').trim()==='7',tileId)

  // Corner handle: grow right & down past bounds clamps w=12 and grows h
  const corner=first.locator('.tile-card__resize--se')
  const cb=await corner.boundingBox()
  await page.mouse.move(cb.x+cb.width/2,cb.y+cb.height/2)
  await page.mouse.down()
  await page.mouse.move(cb.x+colStep*10,cb.y+192,{steps:4})
  const ghost=await page.locator('.tile-grid__ghost').textContent()
  assert.match(ghost,/12×[5-9]/)
  await page.mouse.up()
  await page.waitForFunction(id=>getComputedStyle(document.querySelector(`[data-tile-id="${id}"]`)).getPropertyValue('--col-span').trim()==='12',tileId)

  // South handle: shrink way up clamps to h=2
  const south=first.locator('.tile-card__resize--s')
  await south.scrollIntoViewIfNeeded()
  const sb=await south.boundingBox()
  await page.mouse.move(sb.x+sb.width/2,sb.y+sb.height/2)
  await page.mouse.down()
  await page.mouse.move(sb.x+sb.width/2,sb.y-800,{steps:4})
  assert.match(await page.locator('.tile-grid__ghost').textContent(),/12×2/)
  await page.mouse.up()
  await page.waitForFunction(id=>getComputedStyle(document.querySelector(`[data-tile-id="${id}"]`)).getPropertyValue('--row-span').trim()==='2',tileId)

  // Persist on reload
  await click('Save layout')
  await page.locator('.layout-notice').waitFor()
  await page.reload()
  const reloaded=await page.locator(`[data-tile-id="${tileId}"]`).evaluate(el=>{
    const s=getComputedStyle(el)
    return [s.getPropertyValue('--col-span').trim(),s.getPropertyValue('--row-span').trim()]
  })
  assert.deepEqual(reloaded,['12','2'])

  // Resize handles are hidden below 768 px
  await click('Edit layout')
  await page.setViewportSize({width:360,height:800})
  assert.ok(await page.locator('.tile-card__resize--se').first().isHidden())
})

test('Keyboard Arrow moves, Shift+Arrow resizes, live announcements, theme persistence and WCAG 2.2 AA axe checks',async t=>{
  const {page,click,button}=await owner(t)
  await page.setViewportSize({width:1280,height:800})
  await click('Edit layout')
  const handle=page.getByRole('button',{name:/^Job counts — move or resize/})
  await handle.focus()

  await page.keyboard.press('ArrowRight')
  await page.waitForFunction(()=>document.querySelector('[data-grid-announcement]')?.textContent?.includes('column 2'))
  assert.match(await page.locator('[data-grid-announcement]').textContent(),/Job counts column 2, row 1, 7×4/)
  assert.match(await page.evaluate(()=>document.activeElement?.getAttribute('aria-label')||''),/^Job counts — move or resize/)

  await page.keyboard.press('Shift+ArrowRight')
  await page.waitForFunction(()=>document.querySelector('[data-grid-announcement]')?.textContent?.includes('8×4'))
  assert.match(await page.locator('[data-grid-announcement]').textContent(),/Job counts column 2, row 1, 8×4/)

  await page.keyboard.press('Shift+ArrowDown')
  await page.waitForFunction(()=>document.querySelector('[data-grid-announcement]')?.textContent?.includes('8×5'))

  // Switch theme preserves draft, undo stack and active editing state
  await page.getByRole('button',{name:'Switch theme'}).first().click()
  await page.locator('.console[data-theme="light"]').waitFor()
  assert.ok(await page.locator('[data-edit-toolbar="true"]').isVisible())
  assert.ok(await button('Undo').isEnabled())
  assert.match(await page.locator('[data-grid-announcement]').textContent(),/8×5/)

  // WCAG 2.2 AA axe scan across widths and themes in Edit mode
  await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'})
  for(const [width,theme] of [[320,'light'],[768,'dark'],[1280,'light'],[1280,'dark']]){
    await page.setViewportSize({width,height:800})
    if((await page.locator('.console').getAttribute('data-theme'))!==theme){
      await page.getByRole('button',{name:'Switch theme'}).first().click()
      await page.locator(`.console[data-theme="${theme}"]`).waitFor()
      await page.waitForTimeout(250)
    }
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const violations=await page.evaluate(async()=>{
      const res=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
      return res.violations.map(v=>[v.id,v.nodes[0]?.target,v.nodes[0]?.failureSummary])
    })
    assert.deepEqual(violations,[],`Edit mode ${width}px (${theme}) axe violations`)
  }
})

test('Live settings disclosure shows 5-filter diffs, marks filter-only edits dirty, preserves Review entry settings and hidden tile views',async t=>{
  const host=await owner(t), m=await pair(host)
  await m.send('advertise',{name:'Air',jobs:true,reachable:true})
  const {itemId}=await (await host.post('boards/home/jobs',{submissionId:'ls-1',prompt:'Check'})).json()
  await m.send('claim',{requestId:'ls-c'})
  const now=Date.now()
  await m.send('observe',{source:m.id,id:'ls-o',run:itemId,job:'j1',at:new Date(now-5000).toISOString(),key:'state',value:{status:'Running'}})
  const {page,click}=host
  await page.reload()
  await page.getByLabel('Machine filter').selectOption(m.id)
  await page.getByLabel('Time range').selectOption('5')
  await click('Table')
  await click('Faults')

  await click('Edit layout')
  const toggle=page.locator('.layout-editor__live-toggle')
  await toggle.waitFor()
  assert.equal(await toggle.getAttribute('aria-expanded'),'false')
  assert.equal(await page.locator('.layout-editor__state').textContent(),'Unsaved changes')
  const saveBtn=page.getByRole('button',{name:'Save layout'})
  const descId=await saveBtn.getAttribute('aria-describedby')
  assert.ok(descId)
  const descText=await page.locator(`#${descId}`).textContent()
  assert.match(descText,/Air/)
  assert.match(descText,/5 min/)
  assert.match(descText,/Table/)
  assert.match(descText,/Faults only/)

  // Enter/Space toggles disclosure keeping focus on button
  await toggle.focus()
  await page.keyboard.press('Enter')
  await page.locator('.layout-editor__live-toggle[aria-expanded="true"]').waitFor()
  const dl=await page.locator('.layout-editor__live dl').textContent()
  assert.match(dl,/Air/)
  assert.match(dl,/was All machines/)
  assert.match(dl,/was 15 min/)
  await page.keyboard.press(' ')
  await page.locator('.layout-editor__live-toggle[aria-expanded="false"]').waitFor()
  assert.ok(await toggle.evaluate(el=>el===document.activeElement))

  // Hide Job counts and Events, save, reload, restore defaults -> Table & Faults preserved
  await click('Delete Job counts')
  await click('Delete Events')
  await click('Save layout')
  await page.locator('.layout-notice').waitFor()
  await page.reload()
  await page.waitForFunction(()=>document.querySelectorAll('.tile-grid__cell').length===2)
  await click('Edit layout')
  await click('Restore all tiles')
  await click('Save layout')
  await page.locator('.layout-notice').waitFor()
  await page.reload()
  await page.locator('.job-count__grid').waitFor()
  assert.equal(await page.getByLabel('Machine filter').inputValue(),m.id)
  assert.equal(await page.getByLabel('Time range').inputValue(),'5')
  assert.equal(await page.getByRole('button',{name:'Faults',exact:true,pressed:true}).count(),1)

  // Review preserves Live entry settings even when entering Review for a different scope
  await click('Review interval')
  await page.getByRole('dialog').getByRole('combobox',{name:'Machine'}).selectOption(m.id)
  await page.getByLabel('Start (UTC)').fill(new Date(now-60000).toISOString())
  await page.getByLabel('End (UTC)').fill(new Date(now).toISOString())
  await click('Load interval')
  await click('Chart')
  await click('Edit layout')
  await page.locator('.layout-editor__live-toggle').click()
  assert.match(await page.locator('.layout-editor__live dl').textContent(),/Table/)
  await click('Cancel')
})

test('Revision conflict (409) offers Load saved version and Keep my draft; transient error offers Retry save',async t=>{
  const {page,click,post}=await owner(t)
  await click('Edit layout')
  await click('Delete Events')

  // Simulate another session saving a newer revision while we edit
  const concurrent=await post('boards/home/layout',{
    revision:0,machine:'',run:'',range:15,table:false,faults:false,
    tiles:[
      {id:crypto.randomUUID(),type:'counts',x:0,y:0,w:12,h:4},
      {id:crypto.randomUUID(),type:'runs',x:0,y:4,w:12,h:4}
    ]
  })
  assert.equal(concurrent.status(),200)

  await click('Save layout')
  await page.locator('.layout-editor__problem').waitFor()
  assert.match(await page.locator('.layout-editor__problem').textContent(),/newer layout was saved elsewhere/i)
  assert.equal(await page.locator('.tile-grid__cell').count(),3,'draft must stay intact on conflict')

  // Keep my draft syncs revision while preserving our 3-card draft so Save succeeds
  await click('Keep my draft')
  await page.locator('.layout-editor__problem').waitFor({state:'detached'})
  assert.equal(await page.locator('.tile-grid__cell').count(),3)
  await click('Save layout')
  await page.locator('.layout-notice').waitFor()
  await page.reload()
  await page.waitForFunction(() => document.querySelectorAll('.tile-grid__cell').length === 3)

  // Trigger a second conflict and choose Load saved version
  await click('Edit layout')
  await click('Delete Runs')
  const concurrent2=await post('boards/home/layout',{
    revision:2,machine:'',run:'',range:15,table:false,faults:false,
    tiles:[{id:crypto.randomUUID(),type:'counts',x:0,y:0,w:12,h:4}]
  })
  assert.equal(concurrent2.status(),200)
  await click('Save layout')
  await page.locator('.layout-editor__problem').waitFor()
  await click('Load saved version')
  await page.waitForFunction(()=>document.querySelectorAll('.tile-grid__cell').length===1)
  await click('Cancel')

  // Transient 500 error offers Retry save
  await click('Edit layout')
  await page.getByLabel('Tile type').selectOption('chart')
  await click('Add tile')
  let failOnce=true
  await page.route('**/layout',async route=>{
    if(route.request().method()==='POST'&&failOnce){failOnce=false;return route.fulfill({status:500})}
    return route.continue()
  })
  await click('Save layout')
  await page.locator('.layout-editor__problem').waitFor()
  await click('Retry save')
  await page.locator('.layout-notice').waitFor()
  await page.reload()
  await page.waitForFunction(()=>document.querySelectorAll('.tile-grid__cell').length===2)
  assert.equal(await page.locator('.tile-grid__cell').count(),2)
})
