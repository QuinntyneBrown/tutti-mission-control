import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:net'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'

export async function start(t, overrides={}) {
  const dir=mkdtempSync(join(tmpdir(),'mission-'))
  const portProbe=createServer().listen(0,'127.0.0.1')
  await once(portProbe,'listening')
  const port=portProbe.address().port
  portProbe.close()
  const url='http://127.0.0.1:'+port
  const password=randomUUID()
  const db=join(dir,'board.db')
  const child=spawn('dotnet',['backend/MissionControl.Api/bin/Release/net10.0/MissionControl.Api.dll'],{
    env:{...process.env,ASPNETCORE_ENVIRONMENT:'Development',DISPATCH_PORT:port,
      DISPATCH_ORIGIN:url,DISPATCH_PASSWORD:password,DISPATCH_DB:db,...overrides},
    stdio:['ignore','pipe','inherit']
  })
  t.after(async()=>{
    if(child.exitCode===null && !child.signalCode){child.kill();await once(child,'exit')}
    rmSync(dir,{recursive:true,force:true})
  })
  await new Promise((resolve,reject)=>{
    child.once('exit',()=>reject(Error('Host exited')))
    child.stdout.on('data',line=>{if(line.includes('Now listening'))resolve()})
  })
  return {url,password,db,child}
}

export async function owner(t) {
  const {chromium}=await import('playwright')
  const host=await start(t)
  const browser=await chromium.launch()
  t.after(()=>browser.close())
  const page=await browser.newPage()
  page.setDefaultTimeout(3000)
  await page.goto(host.url)
  await page.getByLabel('Owner password').fill(host.password)
  await page.getByRole('button',{name:'Sign in'}).click()
  await page.getByText("Sign out").waitFor()
  const button=name=>page.getByRole('button',{name,exact:true})
  const click=name=>button(name).click()
  const post=(path,data)=>page.request.post(host.url+'/api/'+path,{headers:{Origin:host.url},data})
  return {...host,page,button,click,post}
}

export async function pair(host,name='Worker') {
 const {page,url,post}=host
 const {code}=await (await post('boards/home/pair',{})).json()
 const {id,token}=await (await page.request.post(url+'/machine/enroll',{data:{code,name}})).json()
 const send=(path,data)=>page.request.post(url+'/machine/'+path,{headers:{Authorization:'Bearer '+token},data})
 return {send,id,token}
}
