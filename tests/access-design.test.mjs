// Acceptance Test
// Traces to: L2-004 AC1, L2-006 AC1–2, AC10–11, AC18, L2-008 AC1, AC6–8 and L2-015 AC3–4
// Description: Distinguish connection, session and authorization states without showing private sample data or submitting credentials.
import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { readdirSync } from 'node:fs'

test('access examples guard the owner boundary and support keyboard correction', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: {width: 320, height: 740} })
  page.setDefaultTimeout(3000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => {
    if (r.url().startsWith('http') || r.method() !== 'GET') errors.push(r.resourceType())
  })
  const open = state => page.goto(pathToFileURL('docs/mocks/pages/login/' + state + '.html') + '?chrome=0')
  const button = name => page.getByRole('button', {name, exact: true})
  const field = page.getByLabel('Owner password', { exact: true })
  await open('forbidden')
  assert.equal(await field.count(), 0)
  assert.equal(await page.locator('h1').innerText(), 'Access denied')
  await button('Sign out').press('Enter')
  await field.waitFor()
  await field.press('Enter')
  assert.equal(await field.getAttribute('aria-invalid'), 'true')
  await page.getByRole('link', {name:'Enter the owner password'}).press('Enter')
  assert.equal(await field.evaluate(el => document.activeElement === el), true)
  await field.fill('offline example')
  await button('Show password').press('Enter')
  assert.equal(await field.getAttribute('type'), 'text')
  await button('Switch to light theme').click()
  assert.equal(await field.inputValue(), 'offline example')
  await field.press('Escape')
  assert.equal(await field.getAttribute('type'), 'password')
  await field.press('Enter')
  await page.getByRole('heading', {name:'Job counts'}).waitFor()
  assert.doesNotMatch(page.url(), /example/)
  await button('Sign out').click()
  await field.waitFor()
  assert.equal(await field.inputValue(), '')
  assert.match(await page.locator('main').innerText(), /Signed out/)
  for (const file of readdirSync('docs/mocks/pages/login').filter(file => file.endsWith('.html'))) {
    await open(file.slice(0,-5))
    assert.doesNotMatch(await page.locator('body').innerText(), /Home lab|Studio|MC-07|#34|T-7830/)
    assert.equal(await page.locator('.console__tiles, .console__board, [role="dialog"]').count(), 0)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  }
  await open('loading')
  assert.equal(await field.count(), 0)
  await open('error')
  await button('Retry connection').click()
  await field.waitFor()
  await open('expired')
  assert.match(await page.locator('main').innerText(), /Session expired/)
  await open('submitting')
  assert.ok(await button('Signing in…').isDisabled())
  await open('limited')
  assert.equal(await field.count(), 0)
  await page.goto(pathToFileURL('docs/mocks/pages/live/local.html')+'?chrome=0')
  assert.equal(await button('Sign out').count(), 0)
  assert.equal(await field.count(), 0)
  assert.deepEqual(errors, [])
})
