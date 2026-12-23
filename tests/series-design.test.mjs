// Acceptance Test
// Traces to: L2-006 AC1 and AC10–18, L2-012 AC2–5, L2-013 AC1 and AC4,
// L2-014 AC3–6, L2-015 AC3–6, L2-016 AC2 and AC6–9, L2-017 AC1–5 and L2-018 AC1–6
// Description: Compare ordered, source-scoped chart and value tiles while preserving a valid dashboard.
import {before,after,test} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'

let browser
before(async()=>{browser=await chromium.launch()})
after(async()=>{await browser?.close()})
async function sample(t,ref,width=1280){
  const page=await browser.newPage({viewport:{width,height:875},hasTouch:true})
  const problems=[]
  page.on('pageerror',e=>problems.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))problems.push('Unexpected remote request')})
  page.setDefaultTimeout(4200)
  t.after(async()=>{await page.close();assert.deepEqual(problems,[])})
  const button=name=>page.getByRole('button',{name,exact:true})
  const field=name=>page.getByLabel(name,{exact:true})
  const tile=id=>page.locator('[data-tile-id="'+id+'"]')
  const save=async()=>{
    await button('Save layout').click()
    await page.locator('[role=dialog]').waitFor({state:'detached'})
  }
  await page.goto(pathToFileURL('docs/mocks/'+ref+'.html')+'?chrome=0')
  return {page,button,field,tile,save}
}

test('Per-instance display, source and metric order survive undo, save and reload on a phone',async t=>{
  const {page,button,field,save}=await sample(t,'pages/live/default',360)
  await button('Edit layout').tap()
  await button('Add tile').tap()
  await field('Tile title').fill('Desk comparison')
  assert.equal(await page.locator('[data-configure-tile]').count(),1)
  await button('Configure Desk comparison').tap()
  await field('Presentation').selectOption('Table')
  await field('Source').selectOption('MC-07')
  await button('Move Waiting first').tap()
  await button('Apply metrics').tap()
  await button('Undo change').tap()
  await button('Redo change').tap()
  await button('Add tile').tap()
  await field('Tile title').fill('Other reporter')
  await button('Configure Other reporter').tap()
  await field('Source').selectOption('MC-12')
  await field('Waiting jobs').uncheck()
  await button('Apply metrics').tap()
  await save()
  await page.reload()
  const table=page.locator('[data-kind="Telemetry table"] [data-count-brief] table')
  assert.deepEqual(await table.locator('tbody th').allTextContents(),['Waiting','Active'])
  assert.match(await table.innerText(),/Studio.*MC-07/s)
  const chart=page.locator('[data-kind="Telemetry chart"]')
  assert.match(await chart.innerText(),/Air.*MC-12/s)
  assert.equal(await chart.locator('[data-count-metric=waiting]').count(),0)
  assert.ok(await chart.locator('[data-series-mark=active]').count()>0)
  const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('mission-demo-layout:Home lab')))
  assert.equal(stored.tiles.length,6)
  assert.doesNotMatch(JSON.stringify(stored),/samples|records|credentials|password|observations|jobs":|token|history/)
})

test('Reject an empty selection and return to the unchanged chart without committing a partial edit',async t=>{
  const {page,button,field}=await sample(t,'dialogs/layout/configure')
  assert.equal(await page.locator('[data-series-editor]:visible').count(),1)
  await field('Waiting jobs').uncheck()
  await field('Active jobs').uncheck()
  await button('Apply metrics').click()
  assert.match(await page.locator('[data-series-error]').innerText(),/at least one/i)
  assert.ok(await page.locator('[data-layout-save]').isDisabled())
  assert.ok(await page.locator('[data-layout-save]').isHidden())
  await page.keyboard.press('Escape')
  assert.ok(await button('Configure Telemetry chart').evaluate(el=>el===document.activeElement))
  await button('Configure Telemetry chart').click()
  assert.ok(await field('Active jobs').isChecked())
  assert.ok(await field('Waiting jobs').isChecked())
})

test('A selection of 501 is rejected in place, and 500 distinct approved identifiers can be applied',async t=>{
  const {page,button,field,save}=await sample(t,'dialogs/layout/limit')
  assert.equal(await page.locator('[data-series-total]').count(),1)
  assert.match(await page.locator('[data-series-total]').innerText(),/501/)
  await button('Apply metrics').click()
  assert.match(await page.locator('[data-series-error]').innerText(),/500/)
  await field('Include board total').uncheck()
  assert.match(await page.locator('[data-series-total]').innerText(),/500 of 500/)
  await button('Apply metrics').click()
  await save()
  assert.match(await page.locator('[data-kind="Telemetry chart"]').innerText(),/500 identifiers/)
})

test('Each chart, table and list follows the same playhead without leaking a later observation',async t=>{
  const {page,field,button}=await sample(t,'pages/review/series')
  const clock=field('Playhead')
  for(const time of [360,240,301,119]){
    await clock.fill(String(time))
    const current=page.locator('[data-count-panel]')
    assert.equal(await current.count(),3)
    assert.deepEqual(await current.evaluateAll(els=>els.map(e=>JSON.parse(e.dataset.input).until)),[time,time,time])
    assert.ok(await page.locator('[data-series-mark],[data-metric-time],[data-observed]:visible').evaluateAll((els,now)=>
      els.every(el=>Number(el.dataset.at||el.dataset.metricTime||el.dataset.observed||0)<=now),time))
    const values=page.locator('[data-count-brief]:visible')
    assert.equal(await values.count(),2)
    if(time===301)assert.match(await values.first().innerText(),/Stale/)
    if(time===119)assert.match(await values.last().innerText(),/No measurement/)
    assert.equal(await page.locator('[data-count-brief] table:visible').count(),1)
    assert.equal(await page.locator('[data-count-brief] ul:visible').count(),1)
  }
  assert.ok(await button('New job').isDisabled())
})

test('Matching charts share one reading until the last consumer leaves, and changing the resolution splits it',async t=>{
  const {page,button,field,tile,save}=await sample(t,'pages/live/series-share')
  const grid=page.locator('[data-grid]')
  const count=()=>grid.getAttribute('data-series-groups')
  assert.equal(await count(),'1')
  await tile('trend').locator('[data-count-disclose]').click()
  assert.match(await tile('trend').innerText(),/3 tiles/)
  await button('Edit layout').click()
  await button('Configure Intake').click()
  await field('Presentation').selectOption('Table')
  await button('Apply metrics').click()
  await save()
  assert.equal(await count(),'2')
  await button('Edit layout').click()
  for(const id of ['compare','expanded','trend']){
    await page.locator('[data-draft-id="'+id+'"]').click()
    await page.locator('[data-layout-remove]').click()
  }
  await save()
  assert.equal(await count(),'0')
  assert.equal(await page.locator('[data-count-panel]').count(),0)
  assert.ok(await button('Maximize Events').isVisible())
})

test('A chart retains four readings while the one-minute table reports minimum, maximum and last',async t=>{
  const {page,tile}=await sample(t,'pages/live/series-bucket')
  const chart=tile('trend')
  assert.equal(await chart.locator('[data-series-mark=active]').count(),4)
  await chart.locator('[data-count-view=table]').click()
  assert.deepEqual(await chart.locator('[data-count-grid] tbody tr td:first-of-type b').allTextContents(),['5','2','9','4'])
  const value=tile('latest').locator('[data-latest-metric=active] [data-low]')
  assert.deepEqual(await value.evaluate(el=>[el.dataset.low,el.dataset.high,el.dataset.last]),['2','9','5'])
  assert.match(await tile('latest').innerText(),/Studio.*MC-07.*10:14:56 UTC/s)
  assert.match(await page.locator('[data-kind="Telemetry list"]').innerText(),/Current/)
})

test('Duplicate registrations and malformed, textual, unknown and unauthorized inputs retain the previous settings',async t=>{
  const {page,field,button,save}=await sample(t,'dialogs/layout/duplicate')
  assert.equal(await page.locator('[data-tile-type] option').filter({hasText:'Telemetry chart'}).count(),1)
  assert.match(await page.locator('[data-register-issue]').innerText(),/twice/)
  for(const [key,explanation] of [['invalid-format',/text/],['invalid-metric',/unrecognized/],['invalid-settings',/could not be read/],['invalid-scope',/outside the board/]]){
    await page.goto(pathToFileURL('docs/mocks/dialogs/layout/'+key+'.html')+'?chrome=0')
    assert.match(await page.locator('[data-series-error]').innerText(),explanation)
    await button('Apply metrics').click()
    assert.ok(await button('Use previous selection').isVisible())
    await button('Use previous selection').click()
    assert.equal(await field('Source').inputValue(),'')
    assert.ok(await field('Active jobs').isChecked())
    assert.ok(await field('Waiting jobs').isChecked())
    await button('Apply metrics').click()
    await save()
  }
})

test('Partial and missing readings identify the current contributors and keep old values outside the total',async t=>{
  const {tile}=await sample(t,'pages/live/series-partial')
  const row=tile('latest').locator('[data-latest-metric=active]')
  assert.match(await row.innerText(),/0 jobs.*Partial.*1 of 2/s)
  const source=row.locator('[data-contributing-sources]')
  assert.equal(await source.count(),1)
  assert.equal(await source.textContent(),'Air · MC-12')
  await row.locator('summary').click()
  assert.match(await row.innerText(),/Studio.*MC-07.*2 jobs.*10:09:00.*Stale/s)
  const missing=tile('latest').locator('[data-latest-metric=waiting]')
  assert.match(await missing.innerText(),/No measurement/)
  assert.doesNotMatch(await missing.innerText(),/0 jobs/)
})

test('A source-scoped chart cannot broaden a dashboard filter or display another machine’s observations',async t=>{
  const {field,tile}=await sample(t,'pages/live/series-pins',768)
  await field('Machine filter').selectOption('MC-07')
  assert.match(await tile('other').innerText(),/outside the dashboard selection/)
  assert.equal(await tile('other').locator('[data-series-mark]:visible').count(),0)
  assert.ok(await tile('trend').locator('[data-series-mark]:visible').count()>0)
  await field('Machine filter').selectOption('')
  assert.ok(await tile('other').locator('[data-series-mark]:visible').count()>0)
  assert.match(await tile('other').innerText(),/Air.*MC-12/s)
})

test('Replacing unsupported saved settings preserves position without mounting untrusted content',async t=>{
  const {page,button,field,save}=await sample(t,'pages/live/default')
  await page.evaluate(()=>{
    const tiles=[...document.querySelectorAll('[data-tile-id]')].map(el=>JSON.parse(el.dataset.tile))
    tiles.splice(2,0,{id:'bad',title:'Old chart',kind:'Telemetry chart',wide:true,tall:false,metric:'unknown',component:'external.invalid/example'})
    localStorage.setItem('mission-demo-layout:Home lab',JSON.stringify({revision:7,tiles}))
  })
  await page.reload()
  const unknown=page.locator('[data-tile-id=bad]')
  assert.match(await unknown.innerText(),/unavailable/i)
  assert.equal(await unknown.locator('[data-count-panel]').count(),0)
  await button('Edit layout').click()
  await page.locator('[data-draft-id=bad]').click()
  assert.equal(await page.locator('[data-repair-settings]:visible').count(),1)
  await button('Replace with a chart').click()
  assert.equal(await field('Position').inputValue(),'2')
  assert.equal(await field('Size of Old chart').inputValue(),'1')
  await button('Undo change').click()
  await button('Replace with a chart').click()
  await save()
  assert.equal(await unknown.locator('[data-count-panel]').count(),1)
  assert.doesNotMatch(await page.evaluate(()=>localStorage.getItem('mission-demo-layout:Home lab')),/external\.invalid|component|unknown/)
})

test('Resolving the limit by dropping a metric keeps the board total and all remaining scoped keys',async t=>{
  const {page,field,button,save}=await sample(t,'dialogs/layout/limit')
  await field('Waiting jobs').uncheck()
  assert.match(await page.locator('[data-series-total]').innerText(),/251 of 500/)
  await button('Apply metrics').click()
  await save()
  const chart=page.locator('[data-kind="Telemetry chart"]')
  assert.match(await chart.innerText(),/251 identifiers/)
  await button('Edit layout').click()
  await page.locator('[data-draft-id=settings]').click()
  await button('Configure Telemetry chart').click()
  assert.equal(await field('Include board total').isChecked(),true)
  assert.equal(await field('Waiting jobs').isChecked(),false)
})
