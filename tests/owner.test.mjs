// Acceptance Test
// Traces to: L2-004, L2-008
// Description: Only an active same-origin session can open the private shell.
import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { start } from './server.mjs'

test('owner login, origin checks, logout and expiry', async t => {
  const {url,password} = await start(t)
  const browser = await chromium.launch()
  t.after(()=>browser.close())
  const page = await browser.newPage()
  page.setDefaultTimeout(3500)
  const api = page.request
  assert.equal((await api.get(url+'/api/session')).status(),401)
  for(const origin of ['', 'https://example.invalid'])
    assert.equal((await api.post(url+'/api/login',{headers:{origin},data:{password}})).status(),403)
  await page.goto(url)
  const input = page.getByLabel('Owner password')
  const signIn = async value => {
    await input.fill(value)
    await input.press('Enter')
  }
  await signIn('wrong')
  await page.getByText('Invalid password').waitFor()
  await signIn(password)
  const logout = page.getByText('Sign out')
  await logout.click()
  await input.waitFor()
  assert.equal((await api.get(url+'/api/session')).status(),401)
  await signIn(password)
  await logout.waitFor()
  await page.getByRole('heading',{name:'Home'}).waitFor()
  await page.context().clearCookies()
  // Two checks can expire together while the dashboard is open.
  let expired=0
  const both=page.waitForResponse(r=>r.url()===url+'/api/session' && r.status()===401 && ++expired===2)
  await page.evaluate(()=>{
    window.dispatchEvent(new Event('focus'))
    window.dispatchEvent(new Event('focus'))
  })
  await both
  await input.waitFor()
  await page.getByText('Session expired').waitFor()
  assert.equal(await logout.count(),0)
})
