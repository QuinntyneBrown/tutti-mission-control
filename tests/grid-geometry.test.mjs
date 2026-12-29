// Acceptance Test
// Traces to: L2-016 AC2-3, AC5-7
// Description: Verify 12-column grid clamping, 6-wide row placement, downward collision reflow, gap filling and undo/redo snapshot isolation.
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  GRID_COLUMNS, MIN_TILE_WIDTH, MAX_TILE_WIDTH, MIN_TILE_HEIGHT,
  clampRect, rectsOverlap, resolveCollisions, findNextSpot, defaultTileRect, sortReadingOrder
} from '../frontend/src/app/dashboard/grid-geometry.ts'
import {LayoutHistory} from '../frontend/src/app/dashboard/layout-history.ts'

test('default four-card board uses non-overlapping 12-column placements and supports 6 cards across one row',()=>{
  assert.equal(GRID_COLUMNS,12)
  assert.equal(MIN_TILE_WIDTH,2)
  assert.equal(MAX_TILE_WIDTH,12)
  assert.equal(MIN_TILE_HEIGHT,2)

  const defaults=['counts','machines','runs','events'].map(type=>({id:type,...defaultTileRect(type)}))
  assert.deepEqual(defaults.map(t=>[t.id,t.x,t.y,t.w,t.h]),[
    ['counts',0,0,7,4],
    ['machines',7,0,5,4],
    ['runs',0,4,7,4],
    ['events',7,4,5,4]
  ])
  for(let i=0;i<defaults.length;i++){
    for(let j=i+1;j<defaults.length;j++){
      assert.equal(rectsOverlap(defaults[i],defaults[j]),false)
    }
  }

  // Pack 6 cards of width 2 across row 0
  const row=[]
  for(let i=0;i<6;i++){
    const spot=findNextSpot(row,2,2)
    assert.deepEqual(spot,{x:i*2,y:0,w:2,h:2})
    row.push(spot)
  }
  // 7th card wraps to row 2
  assert.deepEqual(findNextSpot(row,2,2),{x:0,y:2,w:2,h:2})
})

test('clampRect enforces 12-column bounds and minimum dimensions',()=>{
  assert.deepEqual(clampRect({x:-3,y:-2,w:1,h:1}),{x:0,y:0,w:2,h:2})
  assert.deepEqual(clampRect({x:11,y:5,w:4,h:3}),{x:8,y:5,w:4,h:3})
  assert.deepEqual(clampRect({x:5,y:1,w:20,h:0}),{x:0,y:1,w:12,h:2})
})

test('resolveCollisions shifts overlapping cards downward while keeping anchorId fixed',()=>{
  const cards=[
    {id:'a',x:0,y:0,w:7,h:4},
    {id:'b',x:7,y:0,w:5,h:4},
    {id:'c',x:0,y:4,w:7,h:4},
    {id:'d',x:0,y:2,w:12,h:4}
  ]
  const resolved=resolveCollisions(cards,'d')
  const byId=Object.fromEntries(resolved.map(t=>[t.id,t]))
  assert.deepEqual([byId.d.x,byId.d.y,byId.d.w,byId.d.h],[0,2,12,4],'anchor must stay put')
  assert.ok(byId.a.y>=6)
  assert.ok(byId.b.y>=6)
  assert.ok(byId.c.y>=10)
  for(let i=0;i<resolved.length;i++){
    for(let j=i+1;j<resolved.length;j++){
      assert.equal(rectsOverlap(resolved[i],resolved[j]),false,`overlap between ${resolved[i].id} and ${resolved[j].id}`)
    }
  }
  assert.deepEqual(sortReadingOrder(resolved).map(t=>t.id)[0],'d')
})

test('findNextSpot fills open gaps before extending downward',()=>{
  const existing=[
    {x:0,y:0,w:6,h:4},
    {x:0,y:4,w:12,h:4}
  ]
  assert.deepEqual(findNextSpot(existing,6,4),{x:6,y:0,w:6,h:4})
  assert.deepEqual(findNextSpot(existing,7,4),{x:0,y:8,w:7,h:4})
})

test('LayoutHistory supports bounded undo/redo, branch clearing, reset and deep-clone isolation',()=>{
  const history=new LayoutHistory()
  assert.equal(history.canUndo(),false)
  assert.equal(history.canRedo(),false)
  const initial=[{id:'a',x:0,y:0,w:6,h:4}]
  history.reset(initial)
  initial[0].x=99
  assert.equal(history.current()[0].x,0,'reset must clone initial snapshot')

  history.push([{id:'a',x:2,y:0,w:6,h:4}])
  history.push([{id:'a',x:4,y:0,w:6,h:4}])
  assert.equal(history.canUndo(),true)
  assert.equal(history.canRedo(),false)

  const u1=history.undo()
  assert.equal(u1[0].x,2)
  assert.equal(history.canRedo(),true)

  // Branch clears redo stack
  history.push([{id:'a',x:6,y:0,w:6,h:4}])
  assert.equal(history.canRedo(),false)
  assert.equal(history.undo()[0].x,2)
  assert.equal(history.redo()[0].x,6)
  assert.equal(history.redo(),null)

  // Undo back to initial then reset clears stacks
  assert.equal(history.undo()[0].x,2)
  assert.equal(history.undo()[0].x,0)
  assert.equal(history.undo(),null)
  history.reset([{id:'b',x:0,y:0,w:12,h:4}])
  assert.equal(history.canUndo(),false)
  assert.equal(history.canRedo(),false)
  assert.equal(history.current()[0].id,'b')
})
