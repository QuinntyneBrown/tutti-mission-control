// Acceptance Test — L2-007 AC9–10, L2-008. No host trust changes.
import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync,spawn,execFile} from 'node:child_process'
import {request} from 'node:https'
import {request as http,createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {once} from 'node:events'
import {start} from './server.mjs'

test('private machine listener isolates the owner and preserves machine authentication',async t=>{
 const name='machines.home.arpa',owner='tutti-mission-control.local'
 const api=await start(t,{DISPATCH_ORIGIN:'https://'+owner,DISPATCH_LOCAL_OWNER:'1'})
 const key=api.db+'.key',cert=api.db+'.pem'
 execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',key,'-out',cert,'-days','1','-subj','/CN='+name,'-addext','subjectAltName=DNS:'+name+',DNS:other.home.arpa'],{stdio:'ignore'})
 const otherCA=api.db+'.unrelated.pem'
 execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',api.db+'.other.key','-out',otherCA,'-days','1','-subj','/CN=another-root'],{stdio:'ignore'})
 async function launch(peer){
 const gateway=spawn('dotnet',['backend/MissionControl.Gateway/bin/Release/net10.0/MissionControl.Gateway.dll'],{env:{
  ...process.env,GATEWAY_PORT:'0',GATEWAY_CERT:cert,GATEWAY_KEY:key,TUTTI_PORT:'1',
  MACHINE_BIND:'127.0.0.1',MACHINE_PEER:peer,DISPATCH_PORT:new URL(api.url).port}})
 t.after(()=>gateway.kill())
 return new Promise((resolve,reject)=>{
  gateway.once('exit',()=>reject(Error('Gateway exited')))
  gateway.stdout.on('data',s=>{const m=String(s).match(/listening on: https:\/\/127\.0\.0\.1:(\d+)/);if(m)resolve(+m[1])})
 })
 }
 const port=await launch('127.0.0.1')
 const restricted=await launch('192.168.1.1')
 function call(path,method='GET',body,headers={},servername=name,listener=port){
  return new Promise((resolve,reject)=>{
   request({host:'127.0.0.1',port:listener,servername,ca:readFileSync(cert),method,path,agent:false,
    headers:{Host:name+':'+listener,'Content-Type':'application/json',...headers}},res=>{
     let data=''
     res.on('data',s=>data+=s)
     res.on('end',()=>resolve({status:res.statusCode,scope:res.headers['x-tutti-scope'],data}))
   }).on('error',reject).end(JSON.stringify(body))
  })
 }
 await assert.rejects(call('/machine/session','GET',undefined,{},name,restricted),{code:'ECONNRESET'})
 const probe=await call('/machine/session')
 assert.equal(probe.status,403)
 assert.equal(probe.scope,'home-machines-v1')
 for(const path of ['/','/api/session','/machine/session?x','/machine/%73ession','/machine/session/','/machine/../api/session'])
  assert.equal((await call(path)).status,404)
 assert.equal((await call('/machine/session','POST',{})).status,404)
 assert.equal((await call('/machine/session','GET',null,{'X-HTTP-Method-Override':'POST'})).status,404)
 assert.equal((await call('/machine/session','GET',null,{Host:owner})).status,421)
 assert.equal((await call('/machine/session','GET',null,{},'other.home.arpa')).status,421)
 const pair=()=>new Promise((resolve,reject)=>{
  http(api.url+'/api/boards/home/pair',{method:'POST',headers:{Host:owner,Origin:'https://'+owner,'Content-Type':'application/json'}},res=>{
   let data=''
   res.on('data',s=>data+=s)
   res.on('end',()=>res.statusCode===200?resolve(JSON.parse(data)):reject(Error('pair failed')))
  }).on('error',reject).end('{}')
 })
 const {code}=await pair()
 const result=await call('/machine/enroll','POST',{name:'Worker',code})
 assert.equal(result.status,200)
 const {token,id}=JSON.parse(result.data)
 const auth={Authorization:'Bearer '+token}
 const session=await call('/machine/session','GET',undefined,auth)
 assert.equal(session.status,200)
 assert.equal(session.scope,probe.scope)
 assert.equal(JSON.parse(session.data).id,id)
 assert.equal((await call('/machine/advertise','POST',{name:'Worker',jobs:false},auth)).status,204)
 for(const path of ['claim','report','observe'])assert.notEqual((await call('/machine/'+path,'POST',{})).status,404)
 // Test the Windows setup companion on the current runtime with a private test authority.
 const local=createServer((req,res)=>{
  res.setHeader('content-type','application/json')
  if(req.url==='/api/node')return res.end('{"cpu":12,"slots":2,"accepting":true}')
  if(req.url==='/api/peers')return res.end('[]')
  if(req.url==='/api/metrics')return res.end(['running','queued','blocked','succeeded','failed','cancelled'].map(k=>`jobs{status="${k}"} 0`).join('\n'))
  res.end('{"items":[]}')
 }).listen(0,'127.0.0.1')
 await once(local,'listening')
 t.after(()=>local.close())
 const env={...process.env,DISPATCH_URL:'https://'+name+':'+port,DISPATCH_NAME:'Bench',
  DISPATCH_ADDRESS:'127.0.0.1',DISPATCH_CA:cert,DISPATCH_JOURNAL:api.db+'.journal',
  TUTTI_URL:'http://127.0.0.1:'+local.address().port,TUTTI_TOKEN:'fixture'}
 function run(action,code='',extra={}){
  const project=action==='--once'?'MissionControl.Connector':'HomeCheck'
  return new Promise(resolve=>{
   const proc=execFile('dotnet',[`backend/${project}/bin/Release/net10.0/${project}.dll`,action],
    {env:{...env,...extra},timeout:15000},error=>resolve(error?.code??0))
   proc.stdin.end('fixture\n'+code+'\n')
  })
 }
 assert.equal(await run('Boundary'),0)
 assert.equal(await run('Probe'),0)
 assert.equal(await run('Probe','',{DISPATCH_CA:otherCA}),11)
 assert.equal(await run('Probe','',{DISPATCH_CA:key}),10)
 const fresh=await pair()
 assert.equal(await run('Pair',fresh.code),0)
 assert.equal(await run('Pair',fresh.code),13)
 assert.equal(await run('Check'),0)
 assert.equal(await run('Guard'),0)
 assert.equal(await run('--once'),0)
 api.child.kill()
 await once(api.child,'exit')
 assert.equal((await call('/machine/session')).status,502)
})
