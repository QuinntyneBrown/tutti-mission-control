// Acceptance Test
// Traces to: L2-004, L2-006
// Description: Switch a private board and reject duplicate or unknown boards.
import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {owner,start} from './server.mjs'

test('select a durable empty board',async t=>{
  const {page,click,post,url}=await owner(t)
  await click(/^Boards · /)
  await page.getByLabel('New private board').fill('Second')
  await click('Create board')
  await page.getByRole('heading',{name:'Second'}).waitFor()
  await page.reload()
  await page.getByRole('heading',{name:'Second'}).waitFor()
  await click('Board')
  for(const name of ['Backlog','Ready','In progress','Finished'])
    await page.getByRole('heading',{name}).waitFor()
  assert.equal((await post('boards',{name:' second '})).status(),409)
  assert.equal((await page.request.get(url+'/api/boards/unknown')).status(),403)
  await click(/^Boards · /)
  await click('Home')
  await page.getByRole('heading',{name:'Home'}).waitFor()
})

test('rename the default board and another board without changing selection', async t => {
  const {page,click,post,url,password,child,db}=await owner(t)
  await click(/^Boards · /)
  await page.getByLabel('New private board').fill('Second')
  await click('Create board')
  await page.getByRole('heading',{name:'Second'}).waitFor()
  await click(/^Boards · /)
  await click('Rename Home')
  const name=page.getByRole('textbox',{name:'Board name',exact:true})
  assert.equal(await name.inputValue(),'Home')
  await name.fill('Second')
  await name.press('Enter')
  await page.getByRole('alert').filter({hasText:'already in use'}).waitFor()
  await name.press('Escape')
  await page.getByRole('button',{name:'Rename Home',exact:true}).waitFor()
  await click('Rename Home')
  await name.fill(' Operations ')
  await click('Save name')
  await page.getByRole('button',{name:'Rename Operations',exact:true}).waitFor()
  await click('Close')
  await page.getByRole('heading',{name:'Second'}).waitFor()
  await click(/^Boards · /)
  await click('Rename Second')
  await name.fill('SECOND')
  await click('Save name')
  await page.getByRole('button',{name:'Rename SECOND',exact:true}).waitFor()
  await click('Close')
  await page.getByRole('heading',{name:'SECOND',exact:true}).waitFor()

  const signedOut = await page.request.post(url+'/api/boards/home/rename', {
    headers: { Origin: url, Cookie: 'other=value' }, data: { name: 'Unauthorized' }
  })
  assert.equal(signedOut.status(),401)
  assert.equal((await post('boards/home/rename',{name:' '})).status(),400)
  assert.equal((await post('boards/home/rename',{name:'x'.repeat(101)})).status(),400)
  assert.equal((await post('boards/missing/rename',{name:'Missing'})).status(),403)
  assert.equal((await post('boards',{name:'Home'})).status(),200)

  child.kill()
  await once(child,'exit')
  const restarted=await start(t,{DISPATCH_DB:db,DISPATCH_PASSWORD:password})
  await page.goto(restarted.url)
  await page.getByLabel('Owner password').fill(password)
  await click('Sign in')
  await page.getByRole('heading',{name:'Operations',exact:true}).waitFor()
  const boards=await (await page.request.get(restarted.url+'/api/boards')).json()
  assert.deepEqual(boards.filter(b=>b.id==='home'),[{id:'home',name:'Operations'}])
  assert.ok(boards.some(b=>b.name==='Home'&&b.id!=='home'))
})
