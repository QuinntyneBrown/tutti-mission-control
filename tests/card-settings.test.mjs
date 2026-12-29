// Acceptance Test
// Traces to: L2-006 AC1, AC10-11, AC17-18, L2-016 AC4, AC6
// Description: Focused Card settings modal edits card title, 12-column geometry, quick width presets and deletion with short-screen focus safety, Escape return and WCAG 2.2 AA compliance.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner} from './server.mjs'

test('Card settings modal validates title, applies geometry/presets, supports Delete card, Escape focus return and theme persistence',async t=>{
  const {page,click}=await owner(t)
  await page.setViewportSize({width:320,height:568})
  await click('Edit layout')
  await click('Settings for Job counts')
  const modal=page.locator('[data-card-settings-modal="true"]')
  await modal.waitFor()

  assert.equal(await modal.locator('[aria-label="Switch theme"]').count(),0)

  // Blank title validation shows aria-invalid and error inside visible body
  const title=modal.getByLabel('Card title')
  await title.fill('')
  await modal.getByText('Enter a title before applying changes.').waitFor()
  assert.equal(await title.getAttribute('aria-invalid'),'true')
  const errBox=await modal.getByText('Enter a title before applying changes.').evaluate(el=>{
    const body=el.closest('.dialog__body').getBoundingClientRect()
    const r=el.getBoundingClientRect()
    return {top:r.top,bottom:r.bottom,bodyTop:body.top,bodyBottom:body.bottom}
  })
  assert.ok(errBox.top>=errBox.bodyTop-1 && errBox.bottom<=errBox.bodyBottom+1,`error clipped: ${JSON.stringify(errBox)}`)

  // Type valid title, change global theme -> edits preserved
  await title.fill('Live queue')
  await page.locator('header [aria-label="Switch theme"]').dispatchEvent('click')
  await page.locator('.console[data-theme="light"]').waitFor()
  assert.equal(await title.inputValue(),'Live queue')

  // Escape discards edits and returns focus to card's Settings button
  await page.keyboard.press('Escape')
  await modal.waitFor({state:'hidden'})
  assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('aria-label')),'Settings for Job counts')

  // Reopen, edit title + geometry + quick width preset 12 (Full), Apply, Save, reload
  await page.setViewportSize({width:1280,height:800})
  await click('Settings for Job counts')
  await modal.waitFor()
  await modal.getByLabel('Card title').fill('Live queue')
  await modal.getByLabel('Row (1+)').fill('2')
  await modal.getByRole('button',{name:'12 (Full)',exact:true}).click()
  await modal.locator('.card-settings__presets button[aria-pressed="true"]',{hasText:'12 (Full)'}).waitFor()
  await modal.getByRole('button',{name:'Apply',exact:true}).click()
  await modal.waitFor({state:'hidden'})
  await page.locator('.tile-card__title',{hasText:'Live queue'}).waitFor()

  await click('Save layout')
  await page.locator('.layout-notice').waitFor()
  await page.reload()
  await page.locator('.tile-grid__cell[data-col-span="12"]').waitFor()
  assert.match(await page.locator('.tile-grid__cell[data-col-span="12"] h2').textContent(),/Live queue/)

  // Delete card from modal footer
  await click('Edit layout')
  await click('Settings for Events')
  await modal.waitFor()
  await modal.getByRole('button',{name:'Delete card',exact:true}).click()
  await modal.waitFor({state:'hidden'})
  await page.waitForFunction(()=>document.querySelectorAll('.tile-grid__cell').length===3)

  // WCAG 2.2 AA axe scan across phone, tablet and desktop in both themes
  await click('Settings for Live queue')
  await modal.waitFor()
  await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'})
  for(const [width,height,theme] of [[320,568,'light'],[768,1024,'dark'],[1280,800,'light'],[1280,800,'dark']]){
    await page.setViewportSize({width,height})
    if((await page.locator('.console').getAttribute('data-theme'))!==theme){
      await page.locator('header [aria-label="Switch theme"]').dispatchEvent('click')
      await page.locator(`.console[data-theme="${theme}"]`).waitFor()
      await page.waitForTimeout(250)
    }
    const violations=await page.evaluate(async()=>{
      const res=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
      return res.violations.map(v=>[v.id,v.nodes[0]?.target,v.nodes[0]?.failureSummary])
    })
    assert.deepEqual(violations,[],`Card settings ${width}x${height} (${theme}) axe violations`)
  }
})

test('Events filter setting and unavailable saved plugin replacement preserve 12-column geometry',async t=>{
  const {page,click}=await owner(t)
  await click('Edit layout')
  await click('Settings for Events')
  const modal=page.locator('[data-card-settings-modal="true"]')
  await modal.waitFor()
  await modal.getByLabel('Events filter').selectOption('faults')
  await modal.getByRole('button',{name:'Apply',exact:true}).click()
  await modal.waitFor({state:'hidden'})
  await click('Save layout')
  await page.locator('.layout-notice').waitFor()
  await page.reload()
  await page.getByRole('button',{name:'Faults',exact:true,pressed:true}).waitFor()

  // Seed unavailable plugin tile via route mock and replace with chart preserving (x,y,w,h)
  const missingId=crypto.randomUUID()
  await page.route('**/layout',async route=>{
    if(route.request().method()!=='GET')return route.continue()
    return route.fulfill({json:{revision:1,machine:'',run:'',range:15,table:false,faults:false,tiles:[
      {id:crypto.randomUUID(),type:'counts',x:0,y:0,w:7,h:4},
      {id:missingId,type:'legacy-plugin',x:7,y:0,w:5,h:4,config:{opaque:'drop-on-replace'}}
    ]}})
  })
  await page.reload()
  await page.locator('[data-missing="true"]').waitFor()
  await click('Edit layout')
  await click('Settings for legacy-plugin')
  await modal.waitFor()
  await modal.getByText(/not installed/i).waitFor()
  await modal.getByRole('button',{name:'Replace with a chart',exact:true}).click()
  await modal.getByRole('button',{name:'Apply',exact:true}).click()
  await modal.waitFor({state:'hidden'})
  const cell=page.locator(`[data-tile-id="${missingId}"]:not([data-missing])`)
  await cell.waitFor()
  assert.equal(await cell.getAttribute('data-missing'),null)
  const geom=await cell.evaluate(el=>{const s=getComputedStyle(el);return [s.getPropertyValue('--col-start').trim(),s.getPropertyValue('--col-span').trim()]})
  assert.deepEqual(geom,['8','5'])
  await page.unroute('**/layout')
  await click('Save layout')
  await page.locator('.layout-notice').waitFor()
  await page.reload()
  await page.locator(`[data-tile-id="${missingId}"]`).waitFor()
  await page.getByRole('heading',{name:'legacy-plugin'}).waitFor()
})

test('telemetry series editor configures presentation, source, summary interval, ordered metrics and live preview',async t=>{
  const {DatabaseSync}=await import('node:sqlite')
  const {db,page,click}=await owner(t)
  const machineId=crypto.randomUUID()
  const store=new DatabaseSync(db,{timeout:3000})
  store.prepare("INSERT INTO machines(id,board,name,digest) VALUES(?,'home','Studio-M4',?)").run(machineId,crypto.randomUUID())
  store.close()
  await page.reload()
  await page.locator('.tile-grid__cell').first().waitFor()

  await click('Edit layout')
  await page.getByLabel('Tile type').selectOption('chart')
  await click('Add tile')
  await click('Settings for Telemetry chart')
  const modal=page.locator('[data-card-settings-modal="true"]')
  await modal.waitFor()

  // Chart hides Summary interval; Table shows it
  assert.equal(await modal.getByLabel('Summary interval').count(),0)
  await modal.getByLabel('Presentation').selectOption('table')
  await modal.getByLabel('Summary interval').selectOption('5')
  await modal.getByLabel('Source').selectOption(machineId)

  // Live preview reflects presentation, source, interval, and only-this-card notice
  const preview=modal.locator('.series-editor__preview')
  await preview.waitFor()
  const previewText=await preview.textContent()
  assert.match(previewText,/Tile preview/i)
  assert.match(previewText,/Table/i)
  assert.match(previewText,/5 minutes/i)
  assert.match(previewText,/Studio-M4/)
  assert.match(previewText,/only this card/i)

  // Reorder metrics: move Waiting jobs up before Active jobs
  const waitingRow=modal.locator('.series-editor__row').filter({hasText:'Waiting jobs'})
  await waitingRow.getByRole('button',{name:/Move up/i}).click()
  await modal.locator('.series-editor__row').first().locator('input[data-metric-key="waiting"]').waitFor()
  const orderAfterMove=await modal.locator('.series-editor__row input[type="checkbox"]:checked').evaluateAll(els=>els.map(e=>e.getAttribute('data-metric-key')))
  assert.deepEqual(orderAfterMove,['waiting','active'])

  // Apply, Undo reverts, Redo restores, Save & reload persists
  await modal.getByRole('button',{name:'Apply',exact:true}).click()
  await modal.waitFor({state:'hidden'})
  await click('Undo')
  await click('Settings for Telemetry chart')
  await modal.waitFor()
  assert.equal(await modal.getByLabel('Presentation').inputValue(),'chart')
  await modal.getByRole('button',{name:'Cancel',exact:true}).click()
  await modal.waitFor({state:'hidden'})

  await click('Redo')
  await click('Save layout')
  await page.locator('.layout-notice').waitFor()
  await page.reload()
  await page.getByRole('heading',{name:'Telemetry table'}).waitFor()

  await click('Edit layout')
  await click('Settings for Telemetry table')
  await modal.waitFor()
  assert.equal(await modal.getByLabel('Presentation').inputValue(),'table')
  assert.equal(await modal.getByLabel('Source').inputValue(),machineId)
  assert.equal(await modal.getByLabel('Summary interval').inputValue(),'5')
  const savedOrder=await modal.locator('.series-editor__row input[type="checkbox"]:checked').evaluateAll(els=>els.map(e=>e.getAttribute('data-metric-key')))
  assert.deepEqual(savedOrder,['waiting','active'])
  assert.equal(await modal.getByLabel('Presentation').inputValue(),'table')
})

test('Card settings enforces 1–500 identifier budget with field errors, Use previous selection recovery and axe compliance',async t=>{
  const {DatabaseSync}=await import('node:sqlite')
  const {db,page,click}=await owner(t)
  await click('Edit layout')
  await page.getByLabel('Tile type').selectOption('chart')
  await click('Add tile')
  await click('Settings for Telemetry chart')
  const modal=page.locator('[data-card-settings-modal="true"]')
  await modal.waitFor()

  // Live count starts at 2 of 500 identifiers
  await modal.locator('[data-identifier-count]',{hasText:'2 of 500 identifiers'}).waitFor()

  // Empty selection (0) rejected in place; Escape leaves card unchanged
  await modal.getByRole('checkbox',{name:'Active jobs',exact:true}).uncheck()
  await modal.getByRole('checkbox',{name:'Waiting jobs',exact:true}).uncheck()
  await modal.locator('[data-identifier-count]',{hasText:'0 of 500 identifiers'}).waitFor()
  await modal.getByRole('button',{name:'Apply',exact:true}).click()
  const issue=modal.locator('.series-editor__issue[role="alert"]')
  await issue.waitFor()
  assert.match(await issue.textContent(),/1 to 500|at least one/i)
  await page.keyboard.press('Escape')
  await modal.waitFor({state:'hidden'})
  await click('Settings for Telemetry chart')
  await modal.waitFor()
  await modal.locator('[data-identifier-count]',{hasText:'2 of 500 identifiers'}).waitFor()
  await modal.getByRole('button',{name:'Cancel',exact:true}).click()
  await modal.waitFor({state:'hidden'})

  // Seed 250 machines (502 total catalog identifiers: active, waiting + 250*2)
  const store=new DatabaseSync(db,{timeout:3000})
  const insert=store.prepare("INSERT INTO machines(id,board,name,digest) VALUES(?,'home','Node',?)")
  for(let i=0;i<250;i++) insert.run(crypto.randomUUID(),crypto.randomUUID())
  store.close()
  await page.reload()
  await page.locator('.tile-grid__cell').first().waitFor()
  await click('Edit layout')
  await page.getByLabel('Tile type').selectOption('chart')
  await click('Add tile')
  await click('Settings for Telemetry chart')
  await modal.waitFor()

  // Selecting 502 > 500 rejected in place; Use previous selection restores 2
  await modal.getByRole('button',{name:'Select all catalog metrics',exact:true}).click()
  await modal.locator('[data-identifier-count]',{hasText:'502 of 500 identifiers'}).waitFor()
  await modal.getByRole('button',{name:'Apply',exact:true}).click()
  await issue.waitFor()
  assert.match(await issue.textContent(),/500/)
  await modal.getByRole('button',{name:'Use previous selection',exact:true}).click()
  await issue.waitFor({state:'hidden'})
  await modal.locator('[data-identifier-count]',{hasText:'2 of 500 identifiers'}).waitFor()

  // Selecting exactly 500 succeeds and saves
  await modal.getByRole('button',{name:'Select all catalog metrics',exact:true}).click()
  await modal.getByRole('checkbox',{name:'Active jobs',exact:true}).uncheck()
  await modal.getByRole('checkbox',{name:'Waiting jobs',exact:true}).uncheck()
  await modal.locator('[data-identifier-count]',{hasText:'500 of 500 identifiers'}).waitFor()

  // WCAG 2.2 AA axe scan with series editor open in dark and light themes
  await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'})
  for(const theme of ['dark','light']){
    if((await page.locator('.console').getAttribute('data-theme'))!==theme){
      await page.locator('header [aria-label="Switch theme"]').dispatchEvent('click')
      await page.locator(`.console[data-theme="${theme}"]`).waitFor()
      await page.waitForTimeout(250)
    }
    const violations=await page.evaluate(async()=>{
      const res=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
      return res.violations.map(v=>[v.id,v.nodes[0]?.target,v.nodes[0]?.failureSummary])
    })
    assert.deepEqual(violations,[],`Series editor (${theme}) axe violations`)
  }

  await modal.getByRole('button',{name:'Apply',exact:true}).click()
  await modal.waitFor({state:'hidden'})
  await click('Save layout')
  await page.locator('.layout-notice').waitFor()
})
