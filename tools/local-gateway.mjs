import { request } from 'node:http'

const host = 'tutti-dispatch.local'
const local = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

// Call before the other sites on the shared HTTPS listener. Return false only
// when neither the TLS name nor the HTTP Host identifies Mission Control.
export function routeDispatch(req, res, port = 4310) {
  const sni = (req.socket.servername || '').toLowerCase() === host
  const authority = req.headers.host?.toLowerCase()
  const matches = authority === host || authority === host + ':443'
  if (!sni && !matches) return false
  if (!sni || !matches || !local.has(req.socket.remoteAddress)) {
    res.writeHead(421).end()
    return true
  }

  const headers = { host }
  for (const key of ['origin', 'cookie', 'authorization', 'content-type']) {
    if (req.headers[key] !== undefined) headers[key] = req.headers[key]
  }
  const upstream = request(
    {
      host: '127.0.0.1',
      port,
      method: req.method,
      path: req.url,
      headers,
    },
    (reply) => {
      res.writeHead(reply.statusCode, reply.headers)
      reply.on('error', () => res.destroy())
      reply.pipe(res)
    },
  )
  upstream.on('error', () => {
    if (!res.headersSent) res.writeHead(502).end()
    else res.destroy()
  })
  upstream.setTimeout(30000, () => upstream.destroy())
  res.on('close', () => upstream.destroy())
  req.pipe(upstream)
  return true
}
