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
