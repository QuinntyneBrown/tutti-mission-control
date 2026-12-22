import { createServer } from 'node:http'
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto'
import { readFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { openStore } from './store.mjs'

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/ui.css', ['ui.css', 'text/css']],
  ['/tokens.css', ['tokens.css', 'text/css']],
])
const hash = (value) => createHash('sha256').update(value).digest()
const token = () => randomBytes(32).toString('base64url')

async function readBody(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw { status: 415 }
  let size = 0
  const buffers = []
  for await (const chunk of req) {
    size += chunk.length
    if (size > 128 * 1024) throw { status: 413 }
    buffers.push(chunk)
  }
  const data = JSON.parse(Buffer.concat(buffers))
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw { status: 400 }
  return data
}

export function createDispatch({ password, database = ':memory:', origin, localOwner = false }) {
  if (typeof localOwner !== 'boolean') throw Error('localOwner must be a boolean')
  if (localOwner && origin !== 'https://tutti-dispatch.local')
    throw Error('Local owner access requires https://tutti-dispatch.local')
  if (!localOwner && (typeof password !== 'string' || password.length < 20))
    throw Error('Set DISPATCH_PASSWORD to a random secret of at least 20 characters')
  if (origin && (!origin.startsWith('https://') || new URL(origin).origin !== origin))
    throw Error('Set an HTTPS origin without a path')
  const store = openStore(database)
  const sessions = new Map()
  const secret = localOwner ? null : hash(password)
  const cookieName = origin ? '__Host-dispatch' : 'dispatch'
  let failures = []
  const server = createServer(async (req, res) => {
    const send = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(data))
    }
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    )
    try {
      const base = origin || 'http://127.0.0.1:' + server.address().port
      if (req.headers.host !== new URL(base).host) throw { status: 421 }
      if (localOwner) {
        // The HTTPS gateway checks the client peer and connects over IPv4 loopback.
        if (req.socket.remoteAddress !== '127.0.0.1') throw { status: 421 }
        if (req.headers.origin !== undefined && req.headers.origin !== base) throw { status: 403 }
        res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
      }
      const url = new URL(req.url, base)
      if (url.origin !== base) throw { status: 403 }
      const path = url.pathname
      if (req.method === 'GET' && assets.has(path)) {
        const [file, type] = assets.get(path)
        const bytes = readFileSync(new URL('./public/' + file, import.meta.url))
        res.writeHead(200, { 'Content-Type': type + '; charset=utf-8' })
        return res.end(bytes)
      }
      const write = req.method === 'POST'
      const machine = ['/api/enroll', '/api/advertise', '/api/claim', '/api/report'].includes(path)
      if (write && !machine && req.headers.origin !== base) throw { status: 403 }
      const body = write ? await readBody(req) : {}
      if (machine && write) {
        const bearer = req.headers.authorization?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1]
        return send(200, store.agent(path.slice(5), body, bearer))
      }
      if (req.headers.authorization !== undefined) throw { status: 401 }
      if (localOwner) {
        if (path === '/api/login' || path === '/api/logout') throw { status: 404 }
      } else {
        const now = Date.now()
        for (const [id, expires] of sessions) if (now >= expires) sessions.delete(id)
        const cookie = req.headers.cookie
          ?.split(/; */)
          .find((c) => c.startsWith(cookieName + '='))
          ?.split('=')[1]
        const setCookie = (value, age) =>
          res.setHeader(
            'Set-Cookie',
            cookieName +
              '=' +
              value +
              '; HttpOnly; Path=/; SameSite=Strict; Max-Age=' +
              age +
              (origin ? '; Secure' : ''),
          )
        if (write && path === '/api/login') {
          failures = failures.filter((at) => at > now - 60000)
          if (failures.length >= 10) throw { status: 429 }
          if (typeof body.password !== 'string' || !timingSafeEqual(hash(body.password), secret)) {
            failures.push(now)
            throw { status: 401 }
          }
          const id = token()
          sessions.set(id, now + 43200000)
          setCookie(id, 43200)
          return send(200, { ok: true })
        }
        if (!sessions.has(cookie)) return send(401, { error: 'Sign in again.', loginRequired: true })
        if (write && path === '/api/logout') {
          sessions.delete(cookie)
          setCookie('', 0)
          return send(200, { ok: true })
        }
      }
      if (req.method === 'GET' && path === '/api/board') {
        const board = store.board(Number(url.searchParams.get('id') || 1))
        return send(200, { ...board, localOwner })
      }
      if (write && path.startsWith('/api/')) return send(200, store.owner(path.slice(5), body))
      throw { status: 404 }
    } catch (e) {
      const status = e.status || (e instanceof SyntaxError ? 400 : 500)
      if (status === 500) console.error('Mission Control request failed', e.code || e.name)
      send(status, {
        error:
          e.publicMessage ||
          {
            401: 'Access denied.',
            403: 'Access denied.',
            409: 'The issue changed. Refresh and try again.',
            429: 'Too many attempts. Wait a minute.',
          }[status] ||
          'Request could not be completed.',
      })
    }
  })
  server.once('close', () => store.close())
  return server
}

if (import.meta.main) {
  process.umask(0o077)
  const database = resolve(process.env.DISPATCH_DB || 'data/dispatch.sqlite')
  const origin = process.env.DISPATCH_ORIGIN
  if (!origin && process.env.NODE_ENV === 'production') throw Error('Set DISPATCH_ORIGIN')
  mkdirSync(dirname(database), { recursive: true })
  const server = createDispatch({
    database,
    origin,
    password: process.env.DISPATCH_PASSWORD,
    localOwner: process.env.DISPATCH_LOCAL_OWNER === '1',
  })
  server.listen(Number(process.env.PORT || 4310), '127.0.0.1', () =>
    console.log('Mission Control listening on loopback port', server.address().port),
  )
}
