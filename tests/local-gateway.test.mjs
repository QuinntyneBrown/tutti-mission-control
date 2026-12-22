// L2-004, L2-006, L2-007, L2-008. Exercise the local HTTPS routing handler with a real Mission Control server.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer, request } from 'node:http'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { createDispatch } from '../server.mjs'
import { routeDispatch } from '../tools/local-gateway.mjs'

const name = 'tutti-dispatch.local'
const origin = 'https://' + name

async function localSite(t, options) {
  const board = createDispatch({ origin, ...options })
  board.listen(0, '127.0.0.1')
  await once(board, 'listening')
  const port = board.address().port
  t.after(() => board.close())
  const tls = { peer: '::ffff:127.0.0.1', sni: name }
  const gateway = createServer((req, res) => {
    // Supply the connection metadata that the TLS listener normally sets.
    Object.defineProperty(req.socket, 'remoteAddress', { value: tls.peer, configurable: true })
    req.socket.servername = tls.sni
    // Map only the isolated browser test address to the simulated TLS site.
    if ('http://' + req.headers.host === url) {
      req.headers.host = name
      if (req.headers.origin === url) req.headers.origin = origin
    }
    if (!routeDispatch(req, res, port)) res.writeHead(204).end()
  })
  gateway.listen(0, '127.0.0.1')
  await once(gateway, 'listening')
  t.after(() => gateway.close())
  const url = 'http://127.0.0.1:' + gateway.address().port
  function send(path, host = name, data, headers = {}) {
    return new Promise((resolve, reject) => {
      const requestHeaders = { host, origin, 'content-type': 'application/json', ...headers }
      if (requestHeaders.origin === null) delete requestHeaders.origin
      const req = request(
        {
          host: '127.0.0.1',
          port: gateway.address().port,
          path,
          method: data ? 'POST' : 'GET',
          headers: requestHeaders,
        },
        async (res) => {
          let body = ''
          for await (const chunk of res) body += chunk
          resolve({ status: res.statusCode, headers: res.headers, body })
        },
      )
      req.on('error', reject)
      req.end(data && JSON.stringify(data))
    })
  }
  return { board, tls, send, url }
}

test('Only matching local Mission Control requests reach the board on a shared gateway', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const password = randomUUID()
  const { board, tls, send } = await localSite(t, { password })
  assert.equal((await send('/api/board')).status, 401)
  assert.equal(
    (await send('/api/login', name, { password }, { origin: 'https://other.local' })).status,
    403,
  )
  const login = await send('/api/login', name + ':443', { password })
  assert.equal(login.status, 200)
  const cookie = login.headers['set-cookie'][0].split(';')[0]
  const pair = await send('/api/pair', name, { board: 1 }, { cookie })
  const machine = { id: 'one', name: 'Computer', jobs: true, workflows: [] }
  const enrolled = await send('/api/enroll', name, { ...machine, code: JSON.parse(pair.body).code })
  const authorization = 'Bearer ' + JSON.parse(enrolled.body).token
  assert.equal((await send('/api/advertise', name, machine, { authorization })).status, 200)
  t.mock.timers.tick(12 * 60 * 60 * 1000)
  assert.equal((await send('/api/board', name, null, { cookie })).status, 401)
  assert.equal((await send('/', 'tutti.local')).status, 421)
  tls.sni = false
  assert.equal((await send('/')).status, 421)
  tls.sni = 'tutti.local'
  assert.equal((await send('/')).status, 421)
  assert.equal((await send('/', tls.sni)).status, 204)
  tls.sni = name
  tls.peer = '192.0.2.1'
  assert.equal((await send('/')).status, 421)
  tls.peer = '127.0.0.1'
  await new Promise((resolve) => board.close(resolve))
  assert.equal((await send('/')).status, 502)
})

test('Local owner access requires an explicit option and the exact local HTTPS origin', () => {
  assert.throws(() => createDispatch({ origin }), /DISPATCH_PASSWORD/)
  assert.throws(() => createDispatch({ origin, localOwner: 'false' }), /boolean/)
  for (const other of [undefined, 'https://board.example.org', origin + '.example.org', origin + ':444']) {
    assert.throws(
      () => createDispatch({ localOwner: true, origin: other, password: randomUUID() }),
      /tutti-dispatch\.local/,
    )
  }
})

test('Local owner access survives session expiry and keeps machine permissions separate', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const { board, tls, send } = await localSite(t, { localOwner: true })
  const read = (headers) => send('/api/board', name, null, headers)
  const first = await read({ origin: null })
  assert.equal(first.status, 200)
  assert.equal(JSON.parse(first.body).localOwner, true)
  assert.equal(first.headers['set-cookie'], undefined)
  t.mock.timers.tick(13 * 60 * 60 * 1000)
  assert.equal((await read({ cookie: '__Host-dispatch=expired' })).status, 200)
  assert.equal((await send('/api/login', name, {})).status, 404)
  assert.equal((await send('/api/logout', name, {})).status, 404)
  const foreign = { origin: 'https://other.local' }
  assert.equal((await read(foreign)).status, 403)
  assert.equal((await send('/api/pair', name, { board: 1 }, foreign)).status, 403)
  assert.equal((await send('/api/pair', name, { board: 1 }, { origin: null })).status, 403)
  const machine = { id: 'one', name: 'Computer', jobs: true, workflows: [] }
  assert.equal((await send('/api/enroll', name, { ...machine, code: randomUUID() })).status, 403)
  assert.equal((await send('/api/advertise', name, machine)).status, 401)
  const { code } = JSON.parse((await send('/api/pair', name, { board: 1 })).body)
  const enrolled = await send('/api/enroll', name, { ...machine, code })
  const bearer = { authorization: 'Bearer ' + JSON.parse(enrolled.body).token }
  assert.equal((await send('/api/advertise', name, machine, bearer)).status, 200)
  assert.equal((await read(bearer)).status, 401)
  assert.equal((await send('/api/pair', name, { board: 1 }, bearer)).status, 401)
  assert.equal((await send('/api/board', 'tutti.local')).status, 421)
  tls.peer = '192.0.2.1'
  assert.equal((await read()).status, 421)
  tls.peer = '127.0.0.1'
  board.prependOnceListener('request', (req) => {
    Object.defineProperty(req.socket, 'remoteAddress', { value: '192.0.2.1' })
  })
  assert.equal((await read()).status, 421)
})

test('A refused local API request never opens the password form', async (t) => {
  const { url } = await localSite(t, { localOwner: true })
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  await page.setExtraHTTPHeaders({ authorization: 'Bearer invalid' })
  page.setDefaultTimeout(3000)
  await page.goto(url)
  assert.equal(await page.locator('input[type=password]').count(), 0)
  await page.getByText('Access denied.').waitFor()
  await page.setExtraHTTPHeaders({})
  await page.getByRole('button', { name: 'Try again' }).click()
  await page.getByRole('heading', { name: 'Home' }).waitFor()
})

test('A fresh local browser opens Home without sign-in and keeps access across restart', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'dispatch-local-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const options = { localOwner: true, database: join(dir, 'dispatch.sqlite') }
  const browser = await chromium.launch()
  t.after(() => browser.close())
  for (const [width, colorScheme] of [[360, 'dark'], [1280, 'light']]) {
    const { board, url } = await localSite(t, options)
    const page = await browser.newPage({ viewport: { width, height: 820 }, colorScheme })
    page.setDefaultTimeout(4000)
    const authRequests = []
    page.on('request', (req) => {
      if (/\/api\/(login|logout)/.test(req.url())) authRequests.push(req.url())
    })
    await page.goto(url)
    await page.getByRole('heading', { name: 'Home' }).waitFor()
    assert.equal(await page.locator('input[type=password]').count(), 0)
    assert.deepEqual(await page.locator('header button:visible').allTextContents(), [
      'Boards', 'Machines', 'Theme',
    ])
    if (width === 360) {
      await page.getByRole('button', { name: '+ New Issue' }).click()
      await page.getByLabel('Title').fill('Local draft')
      await page.getByLabel('Description').fill('Keep this in Backlog')
      await page.getByRole('button', { name: 'Save to Backlog' }).click()
      await page.getByText('Local draft').waitFor()
    }
    assert.deepEqual(await page.context().cookies(), [])
    await page.reload()
    await page.getByText('Local draft').waitFor()
    assert.deepEqual(authRequests, [])
    await page.close()
    await new Promise((resolve) => board.close(resolve))
  }
})
