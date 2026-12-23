// Acceptance Test
// Traces to: L2-002 AC2–5, L2-003 AC5–7, L2-005 AC2 and AC11, L2-006 AC1, AC3, AC5–6, AC9–11 and AC17–18,
// L2-010 AC1–2 and AC6–9, L2-011 AC2 and AC9, L2-013 AC1 and AC8
// Description: Inspect availability, source identity and read-only peer results in the offline owner views.
import {test,before,after} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'

let browser
before(async()=>{browser=await chromium.launch()})
after(async()=>{await browser?.close()})

async function example(t,path,width=320){
  const page=await browser.newPage({viewport:{width,height:815}})
  const errors=[]
  page.setDefaultTimeout(3800)
  page.on('pageerror',e=>errors.push(e.message))
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])})
  const open=ref=>page.goto(pathToFileURL('docs/mocks/'+ref+'.html')+'?chrome=0')
  const button=name=>page.getByRole('button',{name,exact:true})
  const field=name=>page.getByLabel(name,{exact:true})
  await open(path)
  return {page,open,button,field}
}

test('Machine directory restores a search and filters Live by stable ID',async t=>{
  const {page,open,button,field}=await example(t,'dialogs/machines/default')
  const rows=page.locator('[data-paired-machine]:visible')
  assert.equal(await rows.count(),4)
  await field('Find a machine').fill('MC-24')
  assert.equal(await rows.count(),1)
  await rows.first().press('Enter')
  const detail=page.locator('[data-machine-detail]:visible')
  assert.equal(await detail.getAttribute('data-machine-detail'),'MC-24')
  assert.equal(await detail.locator('[data-connector]').textContent(),'Online')
  assert.equal(await detail.locator('[data-api]').textContent(),'Unreachable')
  await page.keyboard.press('Escape')
  assert.equal(await rows.first().evaluate(e=>e===document.activeElement),true)
  assert.equal(await field('Find a machine').inputValue(),'MC-24')
  await rows.first().click()
  await button('Filter dashboard').click()
  await page.getByRole('main').waitFor()
  assert.equal(await field('Machine filter').inputValue(),'MC-24')
  await open('dialogs/machines/duplicates')
  await field('Find a machine').fill('Studio')
  assert.equal(await rows.count(),2)
  await field('Find a machine').fill('Studio MC-12')
  assert.equal(await rows.count(),1)
  assert.equal(await rows.getAttribute('data-paired-machine'),'MC-12')
})

test('Machine details separate claims, unreported API checks and expiring peer capacity',async t=>{
  const {page,open,button}=await example(t,'dialogs/machine/default',768)
  const detail=page.locator('[data-machine-detail]:visible')
  assert.equal(await detail.count(),1)
  assert.equal(await detail.locator('[data-claim-id="34"]').count(),1)
  assert.equal(await detail.locator('[data-claim-id="33"]').count(),0)
  const peers=detail.locator('[data-peer-list]')
  assert.equal(await peers.locator('button,select,a').count(),0)
  assert.match(await peers.textContent(),/slots free/)
  await open('dialogs/machine/unknown')
  assert.equal(await detail.locator('[data-api]').textContent(),'Unknown')
  await open('dialogs/machine/boundary')
  assert.match(await peers.textContent(),/slots free/)
  await open('dialogs/machine/expired')
  assert.equal(await detail.locator('[data-connector]').textContent(),'Offline')
  assert.equal(await peers.locator('[data-peer-node]').count(),0)
  assert.doesNotMatch(await peers.textContent(),/slots free/)
  await open('dialogs/machine/discovery-missing')
  assert.equal(await detail.locator('[data-connector]').textContent(),'Online')
  assert.equal(await peers.locator('[data-peer-node]').count(),0)
  assert.ok(await button('Filter dashboard').isEnabled())
})

test('Peer inspection keeps a reporting source, hides paused capacity and excludes owner actions in Review',async t=>{
  const {page,open,button}=await example(t,'dialogs/machine/peer-many')
  const profile=page.locator('[data-machine-detail]:visible')
  const query=profile.getByRole('searchbox',{name:'Find a peer'})
  await query.fill('000000000021')
  assert.equal(await profile.locator('[data-peer-node]:visible').count(),1)
  await query.fill('not in this report')
  assert.match(await profile.innerText(),/No matching peers/)
  await open('dialogs/machine/peer-paused')
  const nodes=profile.locator('[data-peer-list]')
  assert.match(await nodes.textContent(),/Paused/)
  assert.doesNotMatch(await nodes.textContent(),/slots free/)
  await open('dialogs/machine/peer-cpu')
  assert.match(await nodes.textContent(),/CPU Unknown/)
  assert.match(await nodes.textContent(),/CPU 0%/)
  await open('dialogs/machine/review')
  assert.equal(await button('Revoke access').count(),0)
  assert.equal(await button('Filter dashboard').count(),0)
  const row=profile.locator('[data-claim-id]').first()
  const id=await row.getAttribute('data-claim-id')
  await row.click()
  await page.getByRole('dialog',{name:'Run #'+id,exact:true}).waitFor()
  assert.equal(await page.locator('[data-answer-text]').count(),0)
})
