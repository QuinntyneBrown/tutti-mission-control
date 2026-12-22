// Acceptance Test
// Traces to: L2-001, L2-004, L2-006
// Description: A lost response must never cause a duplicate job.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner} from './server.mjs'

test('replay a committed job, detect changed content and isolate boards',async t=>{
  const {page,click,post,url}=await owner(t)
  for(const edit of [false,true]){
    await click('New job')
    const input=page.getByLabel('Prompt',{exact:true})
    await input.fill('Plan a release')
    await page.route('**/jobs',async route=>{
      await route.fetch()
      await route.abort()
    },{times:1})
    await click('Run')
    await page.getByText('Retry request').waitFor()
    if(edit)await input.fill('Different')
    await click('Retry request')
    await click(edit?'Inspect board':'Follow run')
  }
  const items=(await (await page.request.get(url+'/api/boards/home')).json()).items
  assert.equal(items.length,2)
  assert.ok(items.every(i=>i.status==='Ready' && i.title==='Plan a release'))
  const {id}=await (await post('boards',{name:'Other'})).json()
  assert.deepEqual((await (await page.request.get(url+'/api/boards/'+id)).json()).items,[])
})
