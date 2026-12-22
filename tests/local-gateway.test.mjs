// L2-007. Exercise the local HTTPS routing handler with a real Dispatch server.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer, request } from 'node:http'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { createDispatch } from '../server.mjs'
import { routeDispatch } from '../tools/local-gateway.mjs'

test('Only matching local Dispatch requests reach the board on a shared gateway', async (t) => {
  const name = 'tutti-dispatch.local'
  const origin = 'https://' + name
  const password = randomUUID()
  const board = createDispatch({ origin, password })
  board.listen(0, '127.0.0.1')
  await once(board, 'listening')
  const port = board.address().port
  t.after(() => board.close())
  let peer = '::ffff:127.0.0.1',
    sni = name
  const gateway = createServer((req, res) => {
    // Supply the connection metadata that the TLS listener normally sets.
    Object.defineProperty(req.socket, 'remoteAddress', { value: peer, configurable: true })
    req.socket.servername = sni
    if (!routeDispatch(req, res, port)) res.writeHead(204).end()
  })
  gateway.listen(0, '127.0.0.1')
  await once(gateway, 'listening')
  t.after(() => gateway.close())
  function send(path, host = name, data, headers = {}) {
    return new Promise((resolve, reject) => {
      const req = request(
        {
          host: '127.0.0.1',
          port: gateway.address().port,
          path,
          method: data ? 'POST' : 'GET',
          headers: { host, origin, 'content-type': 'application/json', ...headers },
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
  assert.equal((await send('/', 'tutti.local')).status, 421)
  sni = false
  assert.equal((await send('/')).status, 421)
  sni = 'tutti.local'
  assert.equal((await send('/')).status, 421)
  assert.equal((await send('/', sni)).status, 204)
  sni = name
  peer = '192.0.2.1'
  assert.equal((await send('/')).status, 421)
  peer = '127.0.0.1'
  await new Promise((resolve) => board.close(resolve))
  assert.equal((await send('/')).status, 502)
})
