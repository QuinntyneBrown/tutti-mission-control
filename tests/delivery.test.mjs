// Acceptance Test
// Traces to: L2-004, L2-006, L2-007, L2-015
// Description: Exercise the production Angular build across breakpoints, keyboard and WCAG rules.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner} from './server.mjs'

test('responsive keyboard dispatch and theme matrix',async t=>{
 const {page,click,button}=await owner(t)
 const widths=[320,360,575,576,639,640,767,768,991,992,1199,1200,1280]
 await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'})
 const issues=[]
 async function audit(name){
   await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))))
   const result=await page.evaluate(async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
   if(result.length)issues.push([name,result])
 }
 async function matrix(selector,columns){
   for(const width of widths){
     await page.setViewportSize({width,height:800})
     const [pageWidth,count]=await page.locator(selector).evaluate(el=>[document.documentElement.scrollWidth,getComputedStyle(el).gridTemplateColumns.split(' ').length])
     if(pageWidth!==width||count!==columns(width))issues.push([selector,width,pageWidth,count])
   }
 }
 for(const theme of ['dark','light']){
  await matrix('.console__tiles',w=>w>=768?12:1)
  await audit('live '+theme)
  await click('Board')
  await matrix('.console__board',w=>w>=992?4:w>=640?2:1)
  await audit('board '+theme)
  await button('New job').focus()
  await page.keyboard.press('Enter')
  const prompt=page.getByLabel('Prompt',{exact:true})
  await prompt.fill('Keep this text')
  await audit('compose '+theme)
  await page.setViewportSize({width:767,height:800})
  const size=await page.locator('dialog section').boundingBox()
  if(size.width!==767||size.height!==800)issues.push(['job dialog',size])
  assert.equal(await page.locator('dialog [aria-label="Switch theme"]').count(),0)
  // Exercise a global palette change without moving focus out of the modal.
  await page.locator('header [aria-label="Switch theme"]').dispatchEvent('click')
  assert.equal(await page.locator('.app').getAttribute('data-theme'),theme==='dark'?'light':'dark')
  assert.equal(await prompt.inputValue(),'Keep this text')
  await page.keyboard.press('Escape')
  await page.locator('dialog[open]').waitFor({state:'hidden'})
  assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'New job')
  if(theme==='dark'&&await page.locator('.app').getAttribute('data-theme')==='dark')await click('Switch theme')
  await click('Live')
 }
 assert.deepEqual(issues,[])
})

test('sign in, machines, command details and offline playback remain accessible',async t=>{
 const {page,click,post}=await owner(t)
 const {pair}=await import('./server.mjs')
 const m=await pair({page,post,url:new URL(page.url()).origin})
 await m.send('advertise',{name:'Worker',jobs:true,reachable:true})
 const {itemId:id}=await (await post('boards/home/jobs',{submissionId:'run',prompt:'Build'})).json()
 await m.send('claim',{requestId:'work'})
 await m.send('report',{id,status:'Running'})
 await m.send('observe',{source:m.id,id:'1',at:new Date().toISOString(),run:id,job:'test',key:'state',value:{status:'Running'}})
 await m.send('report',{id,status:'Succeeded'})
 await page.reload()
 await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'})
 const issues=[]
 async function audit(name){
   for(const width of [320,1280]){
     await page.setViewportSize({width,height:800})
   await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))))
     const result=await page.evaluate(async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes[0].target]))
     if(result.length)issues.push([name,width,result])
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   }
 }
 for(const theme of ['dark','light']){
   if(theme==='light'){await click('Switch theme');await page.waitForTimeout(250)}
   await page.getByText('Active 1',{exact:true}).waitFor()
   await audit('populated '+theme)
   await click('Machines')
   await page.getByText('Revoke access').waitFor()
   await audit('machines '+theme)
   await click('Close')
   await click('Build · Succeeded')
   await page.getByText('Review telemetry').waitFor()
   await audit('details '+theme)
   await click('Review telemetry')
   await page.getByText('Paused',{exact:true}).waitFor()
   await audit('playback '+theme)
   await click('Return to live')
   await click('Clear run')
 }
 await click('Sign out')
 await page.getByLabel('Owner password').waitFor()
 await audit('sign in')
 await click('Switch theme')
 await page.waitForTimeout(250)
 await audit('sign in alternate')
 assert.deepEqual(issues,[])
})
