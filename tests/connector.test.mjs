// Acceptance Test
// Traces to: L2-003, L2-005, L2-010, L2-015
// Description: Exercise the real worker against a loopback Tutti API with isolated temporary data.
import test from 'node:test'
import {DatabaseSync} from 'node:sqlite'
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
  if(mode?.factory && req.url!='/api/jobs?limit=1'){
   assert.equal(req.headers.authorization,undefined)
   if(req.url==='/api/node')return res.end(JSON.stringify({cpu:24,slots:4,accepting:true}))
   if(req.url==='/api/jobs?limit=100')return res.end(JSON.stringify({items:mode.recent}))
   if(req.url==='/api/metrics')return res.end(['running','blocked','queued','succeeded','failed','cancelled'].map((key,i)=>`jobs{status="${key}"} ${i}`).join('\n'))
  }
  if(req.url==='/api/peers'){
   assert.equal(req.headers.authorization,undefined)
   if(mode.fail){res.statusCode=503;return res.end()}
   return res.end(JSON.stringify(mode.peers))
  }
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
  if(mode?.waiting)return res.end(JSON.stringify({status:mode.waiting,waiting:{message:'Waiting in '+mode.waiting}}))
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

// L2-010 AC7–9
test('Tutti peers are visible without pairing or granting assignment',async t=>{
 const peer={nodeId:randomUUID(),name:'Workshop',status:'online',accepting:true,unreachable:false,
  freeSlots:2,totalSlots:4,address:'private-address',runningJobs:['private-job']}
 const mode={peers:[peer,{...peer,nodeId:randomUUID(),name:'Notebook',status:'offline'}]}
 const {run,read,page,post,submitted,db}=await fixture(t,mode)
 const discover={DISPATCH_PEERS:'1'}
 await run()
 assert.doesNotMatch(JSON.stringify(await read('')),/Workshop/)
 await run(discover)
 const {machines}=await read('')
 assert.equal(machines.length,1)
 assert.equal(machines[0].peers.length,2)
 assert.doesNotMatch(JSON.stringify(machines),/private-address|private-job/)
 await page.reload()
 await page.getByText('Workshop',{exact:true}).waitFor()
 await page.getByText('Online · 2 of 4 slots free',{exact:true}).waitFor()
 await page.getByRole('button',{name:'Machines',exact:true}).click()
 const dialog=page.locator('dialog[open]')
 await dialog.getByText('Notebook',{exact:true}).waitFor()
 assert.equal(await dialog.getByText('Revoke access').count(),1)
 assert.doesNotMatch(await page.getByLabel('Machine filter').innerText(),/Workshop/)
 const assignment=await post('boards/home/jobs?machine='+peer.nodeId,{submissionId:'peer',prompt:'Cannot pin a peer'})
 assert.equal(assignment.status(),400)
 const database=new DatabaseSync(db)
 try {database.exec('UPDATE machines SET contact=unixepoch()-61')} finally {database.close()}
 assert.equal((await read('')).machines[0].peers,null)
 mode.peers=[peer,peer]
 await run(discover)
 assert.equal((await read('')).machines[0].peers,null)
 mode.peers=[]
 await run(discover)
 assert.deepEqual((await read('')).machines[0].peers,[])
 mode.fail=true
 await post('boards/home/jobs',{submissionId:'1',prompt:'Still works'})
 await run(discover)
 assert.equal((await read('')).machines[0].peers,null)
 assert.equal(submitted.length,1)
})

// L2-010 AC10–12
test('opt-in factory dashboard shows real readings without job content',async t=>{
 const mode={factory:true,peers:[],recent:[{kind:'test',status:'Succeeded',createdAt:new Date().toISOString(),
  title:'private-title',jobId:'private-id',repository:'private-repo',prompt:'private-prompt'}]}
 const {run,page,read}=await fixture(t,mode)
 await run()
 assert.equal((await read('')).machines[0].factory,null)
 const config={DISPATCH_FACTORY:'1',DISPATCH_PEERS:'1'}
 await run(config)
 const board=await read('')
 assert.equal(board.machines[0].factory.counts.succeeded,3)
 assert.doesNotMatch(JSON.stringify(board),/private-/)
 await page.reload()
 await page.getByText('24%',{exact:true}).waitFor()
 await page.getByLabel('Filter recent jobs').selectOption('Failed')
 await page.getByText('No matching jobs').waitFor()
 await page.getByRole('button',{name:'Live',exact:true}).click()
 await page.getByRole('heading',{name:'Job counts'}).waitFor()
 mode.recent=[]
 await run(config)
 await page.reload()
 await page.getByText('No recent jobs',{exact:true}).first().waitFor()
})

test('the worker dates a waiting reason with its own observation, including across retries',async t=>{
 const mode={waiting:'Blocked'}
 const {run,read,post,page}=await fixture(t,mode)
 const {itemId}=await (await post('boards/home/jobs',{submissionId:'hold',prompt:'Wait'})).json()
 await run()
 await run()
 mode.waiting='Queued'
 await run()
 const observations=await read('/observations')
 assert.deepEqual(observations.map(row=>row.data.value),[{status:'Blocked'},{status:'Queued'}])
 const reports=(await read('/history/'+itemId)).filter(entry=>entry.report)
 assert.equal(reports.length,2)
 for(const [i,entry] of reports.entries()){
   const ref=entry.report.jobs[0]
   assert.equal(ref.id,observations[i].data.job)
   assert.equal(ref.observedAt,observations[i].data.at)
   assert.equal(ref.reason,'Waiting in '+ref.state)
   assert.equal(entry.status,'Claimed')
 }
 await page.reload()
 await page.getByRole('button',{name:'Wait · Claimed'}).click()
 await page.locator('.wait-evidence__phases').getByText(/Waiting in Blocked/).waitFor()
 await page.locator('.wait-evidence__phases').getByText(/Waiting in Queued/).waitFor()
 assert.doesNotMatch(JSON.stringify(observations),/Waiting in|answer/)
})
