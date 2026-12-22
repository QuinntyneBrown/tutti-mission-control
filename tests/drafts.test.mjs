// Acceptance Test
// Traces to: L2-001, L2-006
// Description: Validate drafts and release an existing item once.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner} from './server.mjs'
test('Backlog to Ready once',async t=>{
 const {click,button,page,post}=await owner(t)
 await click('Board')
 await click('New issue')
 await page.getByLabel('Title',{exact:true}).fill('Idea')
 await page.getByLabel('Description').fill('  ')
 assert.ok(await button('Save to Backlog').isDisabled())
 await page.getByLabel('Description').fill('Build this')
 await click('Save to Backlog')
 await click('Idea · Backlog')
 await click('Move to Ready')
 const id=await page.locator('dialog .mono').innerText()
 assert.equal((await post('boards/home/release/'+id,{})).status(),409)
 await click('Close')
 await button('Idea · Ready').waitFor()
})
