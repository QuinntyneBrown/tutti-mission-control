// Acceptance Test
// Traces to: L2-003, L2-005, L2-015
// Description: Exercise the real worker against a loopback Tutti API with isolated temporary data.
import test from 'node:test'
import assert from 'node:assert/strict'
import {owner,start} from './server.mjs'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {randomUUID} from 'node:crypto'
import {copyFileSync,writeFileSync} from 'node:fs'

async function fixture(t,mode){
 const {page,post,url,db,child}=await owner(t)
 const token=randomUUID(),submitted=[]
 const local=createServer(async(req,res)=>{
  assert.equal(req.headers.authorization,'Bearer '+token)
  res.setHeader('content-type','application/json')
  if(req.method==='POST'){
   assert.equal(req.url,'/api/jobs')
   let text=''
   for await(const chunk of req)text+=chunk
   submitted.push(JSON.parse(text))
   if(mode==='uncertain')return res.destroy()
   return res.end(JSON.stringify({jobId:randomUUID()}))
  }
  if(mode==="known" && req.url.match(/jobs\/[a-f0-9-]+$/) && !submitted.resumed){submitted.resumed=true;res.statusCode=503;return res.end()}
  if(req.url.includes("/events")){submitted.events=req.headers.accept;res.setHeader("content-type","text/event-stream");return res.end('retry: 1000\n\nevent: status\ndata: {"status":"Succeeded"}\n\n')}
  res.end(JSON.stringify({status:'Succeeded',result:{summary:'private',output:'answer',outputFromSummary:false}}))
 }).listen(0,'127.0.0.1')
 await once(local,'listening')
 t.after(()=>local.close())
 const {code}=await (await post('boards/home/pair',{})).json()
 const file=db+'.json'
 writeFileSync(file,JSON.stringify([{key:'build@1',title:'Build',inputs:[{name:'branch',label:'Branch',required:true}],steps:['Build {{branch}}','Check']}]))
 const run=(extra={})=>promisify(execFile)('dotnet',['backend/MissionControl.Connector/bin/Release/net10.0/MissionControl.Connector.dll','--once'],{env:{
  ...process.env,DISPATCH_URL:url,DISPATCH_NAME:'Worker',DISPATCH_PAIR_CODE:code,DISPATCH_JOBS:'1',DISPATCH_TEMPLATES:file,
  DISPATCH_JOURNAL:db+'.journal',TUTTI_URL:'http://127.0.0.1:'+local.address().port,TUTTI_TOKEN:token,...extra}})
 const read=async path=>(await page.request.get(url+'/api/boards/home'+path)).json()
 return {run,submitted,post,read,db,child,page}
}

test('approved jobs execute locally without answer disclosure',async t=>{
 const {run,submitted,post,read}=await fixture(t)
 await assert.rejects(run({TUTTI_URL:'https://example.invalid'}))
 await assert.rejects(run({DISPATCH_URL:'http://example.invalid'}))
 const {itemId}=await (await post('boards/home/jobs',{submissionId:'1',prompt:'Hello'})).json()
 await run()
 assert.equal(submitted[0].prompt,'Hello')
 const history=await read('/history/'+itemId)
 assert.equal(history.at(-1).status,'Succeeded')
 assert.doesNotMatch(JSON.stringify(history),/private|answer/)
 const board=await read('')
 assert.doesNotMatch(JSON.stringify(board.machines),/Build \{\{/)
 await post('boards/home/workflows',{submissionId:'2',key:'build@1',inputs:{branch:'main'},machine:''})
 await run()
 await run()
 assert.deepEqual(submitted.map(j=>j.prompt),['Hello','Build main','Check'])
})

test('both permissions required to return text',async t=>{
 const {run,post,read}=await fixture(t)
 for(const [id,owner,worker] of [['1',1,0],['2',0,1],['3',1,1]]){
   const {itemId}=await (await post('boards/home/jobs?share='+owner,{submissionId:id,prompt:'Check'})).json()
   await run({DISPATCH_RESULTS:String(worker)})
   const {report}= (await read('/history/'+itemId)).at(-1)
   assert.equal(report.result,owner&&worker?'answer':null)
 }
})

// L2-005 AC6, AC7, AC12
for(const mode of ['known','uncertain'])test('restart after '+mode+' submission',async t=>{
 const {run,submitted,post,read}=await fixture(t,mode)
 const {itemId}=await (await post('boards/home/jobs',{submissionId:'once',prompt:'Hello'})).json()
 await assert.rejects(run())
 await run()
 assert.equal(submitted.length,1)
 const latest=(await read('/history/'+itemId)).at(-1)
 assert.equal(latest.status,mode==='known'?'Succeeded':'Failed')
 if(mode==='known')assert.equal(submitted.events,"text/event-stream")
 else assert.match(latest.report.result,/Inspect Tutti/)
})

// L2-007 AC8. Restore a stopped snapshot, including the board pairing.
test('recover completed prompt and workflow from backup',async t=>{
 const {run,post,db,child,page}=await fixture(t)
 await post('boards/home/jobs',{submissionId:'p',prompt:'First'})
 await run()
 await post('boards/home/workflows',{submissionId:'w',key:'build@1',inputs:{branch:'main'},machine:''})
 await run()
 await run()
 const old=(await page.context().cookies()).find(c=>c.name==='owner')
 child.kill()
 await once(child,'exit')
 const copy=db+'.restore'
 copyFileSync(db,copy)
 const restored=await start(t,{DISPATCH_DB:copy})
 const path=restored.url+'/api/boards/home'
 assert.equal((await page.request.get(path,{headers:{Cookie:'owner='+old.value}})).status(),401)
 await page.goto(restored.url)
 await page.getByLabel('Owner password').fill(restored.password)
 await page.getByLabel('Owner password').press('Enter')
 await page.getByText('Sign out').waitFor()
 const board=await (await page.request.get(path)).json()
 assert.deepEqual(board.items.map(i=>i.status),['Succeeded','Succeeded'])
 assert.equal(board.machines.length,1)
 const telemetry=await (await page.request.get(path+'/observations')).json()
 assert.equal(telemetry.length,3)
 assert.doesNotMatch(JSON.stringify(telemetry),/private|answer|prompt/)
})
