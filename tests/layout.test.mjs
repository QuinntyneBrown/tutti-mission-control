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
