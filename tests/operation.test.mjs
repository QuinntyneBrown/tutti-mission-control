// L2-007. Verify production configuration, cookie attributes and local documentation.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { request } from 'node:http'
import { createDispatch } from '../server.mjs'
import { createServer } from '../tools/issues-viewer/server.mjs'
import { spawnSync } from 'node:child_process'
import { chromium } from 'playwright'

test('Production requires HTTPS, a matching Host and a secure owner cookie', async (t) => {
  const missing = spawnSync(process.execPath, ['server.mjs'], {
    env: { NODE_ENV: 'production' },
    encoding: 'utf8',
  })
  assert.notEqual(missing.status, 0)
  assert.match(missing.stderr, /DISPATCH_ORIGIN/)
  const origin = 'https://board.example.org',
    password = randomUUID()
  const server = createDispatch({ origin, password })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  function send(host) {
    return new Promise((resolve, reject) => {
      const req = request(
        {
          host: '127.0.0.1',
          port: server.address().port,
          path: '/api/login',
          method: 'POST',
          headers: { host, origin, 'content-type': 'application/json' },
        },
        (res) => {
          res.resume()
          resolve(res)
        },
      )
      req.on('error', reject)
      req.end(JSON.stringify({ password }))
    })
  }
  assert.equal((await send('wrong.example.org')).statusCode, 421)
  const res = await send('board.example.org')
  assert.equal(res.statusCode, 200)
  const [cookie] = res.headers['set-cookie']
  for (const part of ['__Host-dispatch=', 'HttpOnly', 'SameSite=Strict', 'Secure', 'Path=/'])
    assert.ok(cookie.includes(part))
})

test('The local viewer indexes the delivery records and opens their details', async (t) => {
  const server = createServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const browser = await chromium.launch()
  t.after(async () => {
    await browser.close()
    server.close()
  })
  const page = await browser.newPage()
  page.setDefaultTimeout(3500)
  await page.goto('http://127.0.0.1:' + server.address().port)
  const rows = page.locator('.issue-row')
  await rows.first().waitFor()
  assert.ok((await rows.count()) >= 7)
  await rows.filter({ hasText: 'Authorize execution' }).click()
  await page.getByText('Reject unknown types and repeat releases.').first().waitFor()
})
