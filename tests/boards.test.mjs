// Acceptance Test
// Traces to: L2-004, L2-006
// Description: Switch a private board and reject duplicate or unknown boards.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner} from './server.mjs'

test('select a durable empty board',async t=>{
  const {page,click,post,url}=await owner(t)
  await click(/^Boards · /)
  await page.getByLabel('New private board').fill('Second')
  await click('Create board')
  await page.getByRole('heading',{name:'Second'}).waitFor()
  await page.reload()
  await page.getByRole('heading',{name:'Second'}).waitFor()
  await click('Board')
  for(const name of ['Backlog','Ready','In progress','Finished'])
    await page.getByRole('heading',{name}).waitFor()
  assert.equal((await post('boards',{name:' second '})).status(),409)
  assert.equal((await page.request.get(url+'/api/boards/unknown')).status(),403)
  await click(/^Boards · /)
  await click('Home')
  await page.getByRole('heading',{name:'Home'}).waitFor()
})
