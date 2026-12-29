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
  assert.equal(await page.locator('.edit-toolbar__grid-tag').textContent(),'12×∞')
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
    await page.getByRole('button',{name:/^Remove /}).first().click()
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
  assert.equal(await button('New job').count(),0)
  assert.equal(await button('Run workflow').count(),0)
  assert.equal(await button('Machines').count(),0)
  assert.equal(await button('Boards').count(),0)
  assert.equal(await page.getByLabel('Playhead UTC').inputValue(),playhead)
  await click('Cancel')
})
