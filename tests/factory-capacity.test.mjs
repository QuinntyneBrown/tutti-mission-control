// Acceptance Test
// Traces to: L2-006, L2-008, L2-010, L2-014, L2-015
// Description: Keep capacity scoped to a chosen reporting machine and expire it independently of job history.
import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import {owner,pair} from './server.mjs'

async function fixture(t,two=false){
 const host=await owner(t)
 const {page,click,button,url}=host
 const studio=await pair(host,'Studio')
 const air=two?await pair(host,'Air'):null
 const loft={name:'Loft',nodeId:randomUUID(),status:'online',accepting:true,unreachable:false,totalSlots:1,freeSlots:1,cpu:0}
 const desk={...loft,name:'Desk',nodeId:randomUUID(),accepting:false,totalSlots:2,freeSlots:2,cpu:null}
 const workers=[loft,desk]
 const counts={succeeded:4,cancelled:0,failed:1,running:1,queued:1,blocked:1}
 const at=new Date().toISOString()
 const recent=[{kind:'test',status:'Running',createdAt:at,startedAt:at},{kind:'design',status:'Failed',createdAt:at}]
 const report=async (source=studio,patch={})=>{
   const factory={counts:source===studio?counts:{...counts,succeeded:40},slots:source===studio?2:5,accepting:true,
     recent:source===studio?recent:[recent[0]],cpu:source===studio?37:22}
   const response=await source.send('advertise',{name:source===studio?'Studio':'Air',reachable:true,jobs:true,
     factory,peers:source===studio?workers:[loft],...patch})
   assert.ok(response.ok())
 }
 await report()
 if(air)await report(air)
 const endpoint=url+'/api/boards/home'
 const picker=page.getByLabel('Factory source')
 const open=async()=>{
   await page.reload()
   if(air)await picker.selectOption(studio.id)
   await page.getByRole('heading',{name:'Job activity'}).waitFor()
 }
 const slots=type=>page.locator('[data-slots="'+type+'"]')
 const read=()=>Promise.all(['configured','accepting','free'].map(k=>slots(k).innerText()))
 const pc=key=>page.locator('[data-computer="'+key+'"]')
 const refresh=async()=>{
   const read=page.waitForResponse(r=>r.url().includes('/observations'))
   await click('Refresh report')
   await read
 }
 return {...host,studio,air,loft,desk,report,endpoint,picker,open,slots,read,pc,refresh}
}

test('configured, accepting and reported free are independent, with no guessed zero',async t=>{
 const {page,studio,loft,desk,report,open,read,slots,pc,refresh,button}=await fixture(t)
 await open()
 const capacity=page.locator('[data-capacity]')
 assert.equal(await capacity.count(),1)
 assert.deepEqual(await read(),['5','3','1'])
 assert.match(await capacity.innerText(),/Total free is unknown/)
 assert.match(await pc(studio.id).innerText(),/Tutti reachable.*2 slots.*Free unknown/s)
 assert.match(await pc(desk.nodeId).innerText(),/Paused.*2.*excluded/s)
 assert.match(await pc(desk.nodeId).innerText(),/CPU unknown/)
 assert.equal(await pc(loft.nodeId).locator('meter').getAttribute('value'),'0')
 await report(studio,{peers:[{...loft,freeSlots:0},desk]})
 await refresh()
 await slots('free').filter({hasText:/^0$/}).waitFor()
 assert.deepEqual(await read(),['5','3','0'])
 assert.match(await capacity.innerText(),/Total free is unknown/)
 await report(studio,{peers:[{...loft,freeSlots:undefined},desk]})
 await refresh()
 await slots('free').filter({hasText:'—'}).waitFor()
 assert.match(await pc(loft.nodeId).innerText(),/Free unknown/)
 await report(studio,{reachable:null,peers:[loft,desk]})
 await refresh()
 await pc(studio.id).getByText(/Tutti check unknown/).waitFor()
 assert.equal(await slots('accepting').innerText(),'1')
 await report(studio,{reachable:false,peers:[loft,desk]})
 await refresh()
 await pc(studio.id).getByText(/Tutti unreachable/).waitFor()
 assert.equal(await slots('accepting').innerText(),'1')
 await report(studio,{peers:null})
 await refresh()
 await page.getByText(/Peer report unavailable/).waitFor()
 assert.equal(await pc(loft.nodeId).count(),0)
 assert.equal(await slots('free').count(),0)
 assert.ok(await button('New job').isEnabled())
})

test('the same peer belongs to two independent source groups and missing contact cannot supply openings',async t=>{
 const {page,click,studio,air,loft,desk,report,open,read,pc,refresh,picker}=await fixture(t,true)
 await open()
 assert.deepEqual(await read(),['5','3','1'])
 await picker.selectOption(air.id)
 await page.getByTestId('ledger-total').filter({hasText:'44'}).waitFor()
 assert.deepEqual(await read(),['6','6','1'])
 assert.equal(await pc(loft.nodeId).count(),1)
 await click('Machines')
 const modal=page.getByRole('dialog')
 for(const m of [studio,air]){
   const group=modal.locator('[data-reporter="'+m.id+'"]')
   await group.getByText('Loft',{exact:true}).waitFor()
   assert.match(await group.innerText(),/1 of 1 slots free/)
 }
 await click('Close')
 const peers=['offline','suspect','incompatible','online'].map(status=>({...loft,nodeId:randomUUID(),status,unreachable:status==='online'}))
 await report(air,{peers:[...peers,desk]})
 await refresh()
 await page.getByText(/Contact uncertain/).first().waitFor()
 assert.deepEqual(await read(),['11','5','—'])
 await click('Live')
 for(const m of [studio,air])await page.locator('[data-reporter="'+m.id+'"]').waitFor()
 await click('Factory')
 assert.equal(await picker.inputValue(),air.id)
})

test('60 seconds is current, 61 clears a held report between polls without silently selecting another reporter',async t=>{
 const {page,click,button,studio,air,report,open,picker,db,refresh,read}=await fixture(t,true)
 const clock=Math.floor(Date.now()/1000)
 const database=new DatabaseSync(db,{timeout:3000})
 database.prepare('UPDATE machines SET contact=? WHERE id=?').run(clock-25,studio.id)
 database.close()
 const at=age=>new Date((clock-25+age)*1000)
 await page.clock.setFixedTime(at(60))
 await open()
 await page.getByLabel('Filter recent jobs').selectOption('Failed')
 await click('Inspect sample')
 await button('Show latest').waitFor()
 assert.deepEqual(await read(),['5','3','1'])
 await page.clock.setFixedTime(at(61))
 await page.getByRole('heading',{name:'Report expired'}).waitFor()
 assert.equal(await picker.inputValue(),studio.id)
 assert.equal(await page.locator('meter,[data-job],[data-row],[data-testid=ledger-total],[data-slots]').count(),0)
 await click('Switch to Air')
 await page.getByTestId('ledger-total').filter({hasText:'44'}).waitFor()
 assert.equal(await picker.inputValue(),air.id)
 assert.equal(await page.getByLabel('Filter recent jobs').inputValue(),'')
 assert.equal(await button('Show latest').count(),0)
 await report(studio)
 await refresh()
 await picker.locator('option[value="'+studio.id+'"]').waitFor({state:'attached'})
 await page.locator('[data-source-returned]').filter({hasText:'Studio'}).waitFor()
 assert.equal(await picker.inputValue(),air.id)
 assert.deepEqual(await read(),['6','6','1'])
 await picker.selectOption(studio.id)
 await button('Inspect sample').waitFor()
 assert.equal(await page.getByLabel('Filter recent jobs').inputValue(),'')
})

test('refresh failure clears stale capacity, keeps the running job unresolved, and retry checks availability',async t=>{
 const {page,click,button,studio,report,endpoint,open,read}=await fixture(t)
 await open()
 await click('Inspect sample')
 await page.route(endpoint,route=>route.abort(),{times:1})
 await click('Refresh report')
 await page.getByText('Reconnecting',{exact:true}).waitFor()
 assert.ok(await button('New job').isDisabled())
 assert.ok(await button('Run workflow').isDisabled())
 assert.equal(await page.locator('meter,[data-slots],[data-job]').count(),0)
 assert.match(await page.locator('[data-contact-alert]').innerText(),/outcome.*unknown/i)
 await report(studio,{name:'Studio north'})
 await click('Retry')
 await button('Inspect sample').waitFor()
 assert.ok(await button('New job').isEnabled())
 assert.deepEqual(await read(),['5','3','1'])
 assert.equal(await page.locator('[data-job][data-status=Running]').count(),1)
 await click('Inspect sample')
 await page.route(endpoint,route=>route.fulfill({status:403}),{times:1})
 await click('Refresh report')
 await page.getByRole('heading',{name:'Access denied'}).waitFor()
 assert.equal(await page.locator('app-factory-overview,[data-job],[data-slots]').count(),0)
})

test('an earlier in-flight response cannot replace a renamed, explicitly selected source',async t=>{
 const {page,click,air,studio,report,open,picker,endpoint}=await fixture(t,true)
 await open()
 const filter=page.getByLabel('Filter recent jobs')
 await filter.selectOption('Failed')
 await report(studio,{name:'Studio north'})
 await click('Refresh report')
 await page.waitForFunction(()=>document.querySelector('select[aria-label="Factory source"] option:checked').textContent.includes('Studio north'))
 assert.equal(await filter.inputValue(),'Failed')
 assert.equal(await picker.inputValue(),studio.id)
 let paused,resume
 const intercepted=new Promise(resolve=>{paused=resolve})
 const held=new Promise(resolve=>{resume=resolve})
 await page.route(endpoint,async route=>{
   const response=await route.fetch()
   const json=await response.json()
   json.machines.reverse()
   json.machines.find(m=>m.id===air.id).factory.counts.succeeded=90
   paused()
   await held
   await route.fulfill({response,json})
 },{times:1})
 await click('Refresh report')
 await intercepted
 await picker.selectOption(air.id)
 await page.getByTestId('ledger-total').filter({hasText:'44'}).waitFor()
 const delayed=page.waitForResponse(async r=>r.url()===endpoint&&(await r.json()).machines.some(m=>m.factory?.counts.succeeded===90))
 resume()
 await delayed
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
 assert.equal(await picker.inputValue(),air.id)
 assert.equal(await page.getByTestId('ledger-total').innerText(),'44')
 assert.equal(await filter.inputValue(),'')
})

test('an absent report removes its held sample and switching boards clears the reporting identity',async t=>{
 const {page,click,studio,report,open,picker,refresh}=await fixture(t,true)
 await open()
 await click('Inspect sample')
 await report(studio,{factory:null,peers:null})
 await refresh()
 await page.getByRole('heading',{name:'Report unavailable'}).waitFor()
 assert.equal(await picker.inputValue(),studio.id)
 assert.equal(await page.locator('[data-job],[data-slots]').count(),0)
 await click('Switch to Air')
 await click('Inspect sample')
 await click(/^Boards · /)
 await page.getByLabel('New private board').fill('Second')
 await click('Create board')
 await page.getByRole('heading',{name:'Second',exact:true}).waitFor()
 assert.equal(await page.locator('[data-job],[data-slots],app-factory-overview').count(),0)
})

test('a paused reporter has zero accepting slots, while an unchecked service cannot confirm total free',async t=>{
 const {studio,desk,report,page,open,read,refresh,slots,endpoint}=await fixture(t)
 const current=async()=>(await (await page.request.get(endpoint)).json()).machines[0].factory
 const factory={...await current(),accepting:false}
 await report(studio,{factory,peers:[desk]})
 await open()
 assert.deepEqual(await read(),['4','0','0'])
 assert.match(await page.locator('[data-capacity]').innerText(),/Total free · 0/)
 await report(studio,{reachable:null,peers:[desk]})
 await refresh()
 await page.getByText(/Tutti check unknown/).first().waitFor()
 assert.equal(await slots('free').innerText(),'—')
 assert.match(await page.locator('[data-capacity]').innerText(),/Total free is unknown/)
})

test('open Machines and Live details discard capacity when the reporter expires between board reads',async t=>{
 const {page,studio,click,open,endpoint}=await fixture(t)
 const checkin=Date.parse((await (await page.request.get(endpoint)).json()).machines[0].contact)
 const at=age=>new Date(checkin+age*1000)
 await page.clock.setFixedTime(at(60))
 await open()
 await click('Live')
 await click('Machines')
 const dialog=page.getByRole('dialog')
 await dialog.getByText('Loft',{exact:true}).waitFor()
 await page.clock.setFixedTime(at(61))
 await dialog.getByText('Loft',{exact:true}).waitFor({state:'hidden'})
 assert.equal(await page.locator('[data-reporter="'+studio.id+'"]').count(),0)
 await click('Close')
 await page.clock.setFixedTime(at(60))
 await page.getByText('Loft',{exact:true}).waitFor()
 await click('Studio')
 await dialog.getByText(/2 configured/).waitFor()
 await page.clock.setFixedTime(at(61))
 await dialog.getByText(/Offline/).waitFor()
 assert.doesNotMatch(await dialog.innerText(),/configured|Accepting work|Tutti reachable/)
})

test('signing out while inspecting drops the dated report from the page',async t=>{
 const {click,page,open,button}=await fixture(t)
 await open()
 await click('Inspect sample')
 await button('Show latest').waitFor()
 await click('Sign out')
 await page.getByLabel('Owner password').waitFor()
 assert.equal(await page.locator('[data-slots],[data-job],[data-row],[data-ledger-stamp]').count(),0)
})
