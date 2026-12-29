// Acceptance Test
// Traces to: L2-006, issue 122
// Description: Match the job dialog and responsive header to the offline design.
import test from 'node:test'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {owner} from './server.mjs'

test('job composition matches the mock across phone, tablet and desktop',async t=>{
  const {page,click}=await owner(t)
  const mock=await page.context().browser().newPage({reducedMotion:"reduce"})
  await mock.goto(pathToFileURL('docs/mocks/dialogs/job/default.html').href+'?chrome=0')
  await click('New job')
  const measure=surface=>surface.evaluate(async()=>{
    await document.fonts.ready
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    await Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})))
    const box=selector=>[...document.querySelectorAll(selector)].find(el=>el.getClientRects().length).getBoundingClientRect()
    const prompt=box('.command__entry textarea')
    const assignment=box('.command__settings select')
    return {
      header:box('.topbar').height,
      panel:box('.dialog__panel').width,
      footer:box('.dialog__footer').height,
      prompt:prompt.width,
      stacked:assignment.top>=prompt.bottom
    }
  })
  for(const [width,height] of [[360,800],[768,1024],[1280,800]]){
    for(const surface of [page,mock])await surface.setViewportSize({width,height})
    assert.deepEqual(await measure(page),await measure(mock),String(width))
    assert.equal(await page.locator('[aria-label="Switch theme"]').count(),1)
    assert.equal(await page.locator('header [aria-label="Switch theme"]').count(),1)
  }
})
