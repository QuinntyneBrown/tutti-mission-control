// Acceptance Test
// Traces to: L2-010 AC3 and AC13–15, L2-009 AC4, L2-011 AC3, L2-012 AC4–5, L2-018 AC1–3
// Description: Check the evidence behind Live and Review counts on the compiled dashboard.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { owner, pair } from './server.mjs'

async function setup(t) {
  const host = await owner(t)
  const {page} = host
  const a = await pair(host, 'First')
  const b = await pair(host, 'Second')
  const now = Date.now()-1000
  const at = seconds => new Date(now + seconds*1000).toISOString()
  let sequence = 0
  async function observe(machine, seconds, key, value, run='', job='') {
    const response = await machine.send('observe', {
      id: String(++sequence), source:machine.id, at:at(seconds), run, job, key,
      value: key === 'state' ? {status:value} : {count:value}
    })
    assert.equal(response.status(),200)
  }
  const tile = page.locator('.console__tile').filter({has:page.getByRole('heading',{name:'Job counts'})})
  const metric = name => tile.locator('[data-count-metric="'+name+'"]')
  return {...host,a,b,at,observe,tile,metric}
}

test('A stale two, a current zero and an unreported metric have three different meanings', async t => {
  const {a,b,at,observe,page,tile,metric,click} = await setup(t)
  await observe(a,-360,'active',2)
  await observe(b,-15,'active',0)
  await observe(b,-210,'active',6)
  await page.reload()
  await tile.locator('svg[role="img"]').waitFor()
  assert.match(await tile.innerText(),/Partial/)
  assert.match(await metric('active').innerText(),/Active 0[\s\S]*1 current report/)
  assert.match(await metric('waiting').innerText(),/No measurement/)
  assert.equal(await tile.locator('[data-series-line="waiting"]').count(),0)
  await click('Count details')
  const details = tile.getByRole('region',{name:'Count details'})
  const first = details.locator('[data-count-reporter="'+a.id+'"]').first()
  assert.match(await first.innerText(),/First[\s\S]*2 jobs[\s\S]*Stale/)
  assert.ok((await first.innerText()).includes(at(-360)))
  assert.ok((await details.innerText()).includes(at(-15)))
  await click('Table')
  const table = tile.getByRole('region',{name:'Job count history'})
  assert.match(await table.locator('tbody tr').last().innerText(),/0[\s\S]*Partial[\s\S]*No measurement/)
  await page.getByLabel('Machine filter').selectOption(a.id)
  await metric('active').filter({hasText:'Stale'}).waitFor()
  assert.match(await metric('active').innerText(),/Stale/)
  assert.doesNotMatch(await metric('active').innerText(),/Active 2/)
  await page.getByLabel('Machine filter').selectOption(b.id)
  await metric('active').locator('[data-status=Current]').waitFor()
  assert.match(await metric('active').innerText(),/Active 0[\s\S]*Current/)
  assert.doesNotMatch(await tile.innerText(),/First/)
})

test('The per-metric expiry boundary works in both directions and in an independent tile',async t=>{
  const {a,at,observe,page,click,metric} = await setup(t)
  await observe(a,-180,'active',3)
  await observe(a,-180,'active',0)
  await observe(a,-65,'waiting',1)
  await page.reload()
  await click('Edit layout')
  await page.getByLabel('Tile type').selectOption('list')
  await click('Add tile')
  await click('Save layout')
  await click('Review interval')
  await page.getByRole('dialog').getByRole('combobox',{name:'Machine'}).selectOption(a.id)
  await page.getByLabel('Start (UTC)').fill(at(-200))
  await page.getByLabel('End (UTC)').fill(at(0))
  await click('Load interval')
  const seek=page.getByLabel('Playhead UTC')
  const active=page.locator('app-metric-tile [data-metric="active"]')
  for(const [second,status] of [[-60,'Current'],[-59,'Stale'],[-60,'Current']]){
    await seek.fill(at(second))
    await seek.press('Tab')
    await page.getByText(at(second),{exact:true}).first().waitFor()
    assert.match(await metric('active').innerText(),new RegExp(status))
    assert.match(await active.innerText(),new RegExp(status))
    assert.match(await metric('waiting').innerText(),/Waiting 1[\s\S]*Current/)
    if(status==='Current')assert.match(await metric('active').innerText(),/Active 0/)
  }
  assert.equal(await page.locator('[data-series-mark="active"]').count(),1)
})

test('State transitions survive silence, group simultaneous updates and stay separate from measurements', async t=>{
  const {a,observe,post,page,metric,click,tile}=await setup(t)
  await a.send('advertise',{name:'First',jobs:true})
  const {itemId}=await (await post('boards/home/jobs',{submissionId:'count',prompt:'Inspect'})).json()
  await a.send('claim',{requestId:'count'})
  await observe(a,-501,'state','Queued',itemId,'B')
  await observe(a,-500,'state','Running',itemId,'B')
  await observe(a,-450,'state','Failed',itemId,'B')
  await observe(a,-450,'state','Running',itemId,'C')
  await observe(a,-450,'state','Running',itemId,'C')
  await observe(a,-30,'active',8)
  await page.reload()
  await tile.locator('svg[role="img"]').waitFor()
  assert.match(await metric('active').innerText(),/Active 1/)
  assert.doesNotMatch(await metric('active').innerText(),/Stale/)
  await click('Count details')
  await tile.locator('[data-count-job="C"]').waitFor()
  assert.equal(await tile.locator('[data-count-job="C"]').count(),1)
  await click('Table')
  await tile.locator('tbody tr').first().waitFor()
  assert.equal(await tile.locator('tbody tr').count(),3)
  await page.getByLabel('Count basis').selectOption('reports')
  await metric('active').getByText('Active 8',{exact:true}).waitFor()
  assert.match(await metric('active').innerText(),/Active 8/)
  assert.match(await metric('waiting').innerText(),/No measurement/)
  await page.getByLabel('Count basis').selectOption('jobs')
  await metric('active').getByText('Active 1',{exact:true}).waitFor()
  assert.match(await metric('active').innerText(),/Active 1/)
})

test('Live expires the right metric between polls and point inspection survives switching views', async t=>{
  const {a,at,observe,page,metric,tile,click}=await setup(t)
  await observe(a,-160,'waiting',7)
  await observe(a,-117,'active',0)
  await page.clock.install({time:new Date(at(0))})
  await page.reload()
  await metric('active').locator('[data-status=Current]').waitFor()
  assert.match(await metric('waiting').innerText(),/Stale/)
  await page.clock.fastForward(4100)
  await metric('active').locator('[data-status=Stale]').waitFor()
  assert.match(await metric('active').innerText(),/Last 0/)
  await tile.getByRole('slider').press('Home')
  await metric('waiting').getByText('Waiting 7',{exact:true}).waitFor()
  await click('Table')
  await tile.locator('tbody button[aria-pressed=true]').waitFor()
  assert.equal(await tile.locator('tbody button[aria-pressed=true]').innerText(),at(-160))
  await click('Chart')
  await click('Show latest')
  await metric('waiting').locator('[data-status=Stale]').waitFor()
})
