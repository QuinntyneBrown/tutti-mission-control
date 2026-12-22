// Acceptance Test
// Traces to: L2-001, L2-002, L2-005
// Description: Require advertised versions and validate named inputs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner,pair} from './server.mjs'
test('workflow validation and stale version',async t=>{
 const host=await owner(t)
 const {page,post,click,button}=host
 const {send,id}=await pair(host)
 const advertise=key=>send('advertise',{name:'Worker',jobs:false,workflows:[{key,title:'Build',inputs:[{name:'branch',label:'Branch',required:true}]}]})
 await advertise('build@1')
 const run=inputs=>post('boards/home/workflows',{key:'build@1',submissionId:'run',machine:id,inputs})
 for(const values of [{},{branch:' '},{branch:'a',extra:'b'}])assert.equal((await run(values)).status(),400)
 await page.reload()
 await click('Run workflow')
 await page.getByLabel('Workflow version').selectOption('build@1')
 assert.ok(await button('Run').isDisabled())
 await page.getByLabel('Branch').fill('main')
 await advertise('build@2')
 await click('Run')
 await click('Refresh catalog')
 await page.getByLabel('Workflow version').selectOption('build@2')
 await page.getByLabel('Branch').fill('main')
 await click('Run')
 await button('Follow run').waitFor()
})
