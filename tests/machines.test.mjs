// Acceptance Test
// Traces to: L2-004, L2-006
// Description: One-time pairing and revocation.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner} from './server.mjs'
test('pair, replace and revoke',async t=>{
 const {page,url,click}=await owner(t)
 await click('Machines')
 await click('Pair machine')
 const code=()=>page.locator('dialog code').innerText()
 const old=await code()
 await click('Replace code')
 await page.locator('dialog code').filter({hasNotText:old}).waitFor()
 const pair=code=>page.request.post(url+'/machine/enroll',{data:{code,name:'Worker'}})
 assert.equal((await pair(old)).status(),403)
 const next=await code()
 const {token}=await (await pair(next)).json()
 assert.equal((await pair(next)).status(),403)
 const headers={Authorization:'Bearer '+token}
 assert.equal((await page.request.get(url+'/api/session',{headers})).status(),403)
 const check=()=>page.request.get(url+'/machine/session',{headers})
 assert.ok((await check()).ok())
 await click('Done')
 await click('Revoke access')
 await click('Cancel')
 assert.ok((await check()).ok())
 await click('Revoke access')
 await click('Confirm revocation')
 await page.getByText('No paired machines').waitFor()
 assert.equal((await check()).status(),403)
})
