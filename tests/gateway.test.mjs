// Acceptance Test
// Traces to: L2-007, L2-008
// Description: Route a temporary TLS listener with explicit SNI and Host and no persistent trust changes.
import test from 'node:test'
import {chromium} from 'playwright'
import {createHash,X509Certificate} from 'node:crypto'
import assert from 'node:assert/strict'
import {start} from './server.mjs'
import {execFileSync,spawn,spawnSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {once} from 'node:events'
import {request} from 'node:https'
import {createServer} from 'node:http'

for (const name of ['tutti-dispatch.local','tutti-mission-control.local']) {
 test('trusted local owner at '+name,t=>verifyLocalOwner(t,name))
}

async function verifyLocalOwner(t,name) {
 const origin='https://'+name
 const host=await start(t,{DISPATCH_LOCAL_OWNER:'1',DISPATCH_ORIGIN:origin,DISPATCH_PASSWORD:''})
 const key=host.db+'.key',cert=host.db+'.pem'
 execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',key,'-out',cert,'-days','1','-subj','/CN='+name,'-addext','subjectAltName=DNS:'+name+',DNS:tutti.local'],{stdio:'ignore'})
 const other=createServer((req,res)=>res.end('Tutti')).listen(0,'127.0.0.1')
 await once(other,'listening')
 t.after(()=>other.close())
 const gateway=spawn('dotnet',['backend/MissionControl.Gateway/bin/Release/net10.0/MissionControl.Gateway.dll'],{env:{...process.env,GATEWAY_PORT:'0',GATEWAY_CERT:cert,GATEWAY_KEY:key,DISPATCH_PORT:new URL(host.url).port,TUTTI_PORT:other.address().port}})
 t.after(()=>gateway.kill())
 const port=await new Promise((resolve,reject)=>{
  gateway.on('exit',()=>reject(Error('gateway exited')))
  gateway.stdout.on('data',s=>{const m=String(s).match(/listening on: https:\/\/127\.0\.0\.1:(\d+)/);if(m)resolve(+m[1])})
 })
 function get(servername,Host,path='/api/session',headers={}){
  return new Promise((resolve,reject)=>{
   request({host:'127.0.0.1',port,servername,ca:readFileSync(cert),headers:{Host,...headers},path,agent:false},res=>{
    let body=''
    res.on('data',s=>body+=s)
    res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body}))
   }).on('error',reject).end()
  })
 }
 const session=await get(name,name)
 assert.equal(session.status,200)
 assert.equal(JSON.parse(session.body).localOwner,true)
 assert.ok(!session.headers['set-cookie'])
 for(const route of ["/api/login/","/api/logout/"])assert.equal((await get(name,name,route)).status,403)
 assert.equal((await get(name,'tutti.local')).status,421)
 assert.equal((await get('tutti.local',name)).status,421)
 assert.equal((await get('tutti.local','tutti.local')).body,'Tutti')
 assert.equal((await get(name,name,'/api/boards',{Origin:'https://example.invalid'})).status,403)
 assert.equal((await get(name,name,'/api/boards',{Authorization:'Bearer invalid'})).status,403)
 const spki=new X509Certificate(readFileSync(cert)).publicKey.export({type:'spki',format:'der'})
 const pin=createHash('sha256').update(spki).digest('base64')
 const browser=await chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP '+name+':443 127.0.0.1:'+port,'--ignore-certificate-errors-spki-list='+pin]})
 t.after(()=>browser.close())
 const page=await browser.newPage({viewport:{width:360,height:800}})
 page.setDefaultTimeout(4000)
 const requests=[]
 page.on('request',request=>requests.push(new URL(request.url()).pathname))
 await page.goto(origin)
 await page.getByRole('heading',{name:'Home'}).waitFor()
 assert.ok(!requests.includes('/api/login'))
 assert.equal(await page.getByLabel('Owner password').count(),0)
 assert.equal(await page.getByText('Sign out').count(),0)
 assert.deepEqual(await page.context().cookies(),[])
 host.child.kill()
 await once(host.child,'exit')
 assert.equal((await get(name,name)).status,502)
}

test('local owner rejects a lookalike origin at startup',()=>{
 const result=spawnSync('dotnet',['backend/MissionControl.Api/bin/Release/net10.0/MissionControl.Api.dll'],{
  env:{...process.env,DISPATCH_PORT:'0',DISPATCH_LOCAL_OWNER:'1',DISPATCH_DB:':memory:',
   DISPATCH_ORIGIN:'https://tutti-mission-control.local.example.invalid'},
  encoding:'utf8',timeout:5000
 })
 assert.ifError(result.error)
 assert.match(result.stderr,/Local access requires/)
})
