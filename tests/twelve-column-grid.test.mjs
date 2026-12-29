// Acceptance Test
// Traces to: L2-006 AC12, AC18, L2-011 AC5-6, L2-016 AC5
// Description: Render Live and Review cards on the 12-column guttered grid from 768 px and collapse to 1 column below 768 px without overwriting saved coordinates.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner} from './server.mjs'

test('Live renders default 12-column guttered card grid from 768 px and stacks to 1 column below without losing coordinates',async t=>{
  const {page}=await owner(t)
  await page.setViewportSize({width:1280,height:800})
  await page.locator('.tile-grid__cell').first().waitFor()

  const gridInfo=async()=>page.evaluate(()=>{
    const grid=document.querySelector('.tile-grid')
    const stage=document.querySelector('.tile-grid-stage')
    const cells=[...document.querySelectorAll('.tile-grid__cell')].map(el=>{
      const r=el.getBoundingClientRect()
      const s=getComputedStyle(el)
      return {
        title:el.querySelector('h2')?.textContent?.trim(),
        colStart:s.getPropertyValue('--col-start').trim(),
        colSpan:s.getPropertyValue('--col-span').trim(),
        rowStart:s.getPropertyValue('--row-start').trim(),
        rowSpan:s.getPropertyValue('--row-span').trim(),
        x:Math.round(r.left), y:Math.round(r.top), w:Math.round(r.width), h:Math.round(r.height)
      }
    })
    return {
      hasStage:!!stage,
      templateColumns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,
      gap:parseFloat(getComputedStyle(grid).columnGap),
      overflowX:document.documentElement.scrollWidth>window.innerWidth+1,
      cells
    }
  })

  for(const [width,height,theme] of [[1280,800,'dark'],[768,1024,'light']]){
    await page.setViewportSize({width,height})
    if((await page.locator('.console').getAttribute('data-theme'))!==theme){
      await page.getByRole('button',{name:'Switch theme'}).first().click()
    }
    const info=await gridInfo()
    assert.ok(info.hasStage,'expected .tile-grid-stage')
    assert.equal(info.templateColumns,12,`expected 12 CSS grid tracks at ${width}px`)
    assert.equal(info.gap,12,`expected 12px gutter at ${width}px`)
    assert.equal(info.overflowX,false,`unexpected horizontal overflow at ${width}px`)
    assert.deepEqual(info.cells.map(c=>[c.colStart,c.colSpan,c.rowStart,c.rowSpan]),[
      ['1','7','1','4'],
      ['8','5','1','4'],
      ['1','7','5','4'],
      ['8','5','5','4']
    ])
    // Top pair sits side by side with a 12px horizontal gutter
    assert.ok(Math.abs(info.cells[0].y-info.cells[1].y)<=2)
    assert.ok(Math.abs((info.cells[1].x-(info.cells[0].x+info.cells[0].w))-12)<=2)
  }

  for(const [width,height] of [[767,900],[360,800]]){
    await page.setViewportSize({width,height})
    const info=await gridInfo()
    assert.equal(info.templateColumns,1,`expected 1 column at ${width}px`)
    assert.equal(info.overflowX,false,`unexpected horizontal overflow at ${width}px`)
    // Saved coordinates remain untouched in CSS custom properties
    assert.deepEqual(info.cells.map(c=>[c.colStart,c.colSpan]),[
      ['1','7'],['8','5'],['1','7'],['8','5']
    ])
    assert.ok(info.cells[1].y>=info.cells[0].y+info.cells[0].h-2)
  }

  // Widening back restores side-by-side 12-column placement
  await page.setViewportSize({width:1280,height:800})
  const restored=await gridInfo()
  assert.equal(restored.templateColumns,12)
  assert.ok(Math.abs(restored.cells[0].y-restored.cells[1].y)<=2)
})
