// Acceptance Test
// Traces to: L2-004 AC13, issue 051
// Description: Authored and generated source files declare at most one type.
import test from 'node:test'
import assert from 'node:assert/strict'
import {globSync, readFileSync} from 'node:fs'

test('one file per type',()=>{
  const files=globSync(['backend/**/*.cs','frontend/**/*.ts'],{
    exclude:['**/obj/**','**/bin/**','**/node_modules/**','**/dist/**','**/.angular/**']
  })
  const violations=files.filter(file=>{
    const source=readFileSync(file,'utf8')
    const types=source.match(/^\s*(?:(?:export|default|abstract|sealed|static|partial|readonly|public|internal|protected|private|declare)\s+)*(?:class|struct|interface|enum|record|type)\s+\w+/gm)
    return types?.length>1
  })
  assert.deepEqual(violations,[])
})
