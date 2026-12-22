import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createDispatch } from '../server.mjs'

export async function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'dispatch-'))
  const password = randomUUID()
  const database = join(dir, 'board.sqlite')
  let server, url, cookie
  async function start() {
    server = createDispatch({ password, database })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    url = 'http://127.0.0.1:' + server.address().port
  }
  async function stop() {
    await new Promise((resolve) => server.close(resolve))
  }
  t.after(async () => {
    await stop()
    rmSync(dir, { recursive: true, force: true })
  })
  await start()
  async function call(path, body, token, expected = 200, origin = url) {
    const res = await fetch(url + '/api/' + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        'content-type': 'application/json',
        origin,
        ...(token ? { authorization: 'Bearer ' + token } : { cookie: cookie || '' }),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (res.headers.has('set-cookie')) cookie = res.headers.get('set-cookie').split(';')[0]
    const data = await res.json()
    assert.equal(res.status, expected, path + ' ' + (data.error || ''))
    return data
  }
  async function enroll(id, board = 1, workflows = [], jobs = true) {
    const { code } = await call('pair', { board })
    const machine = { id, name: id, jobs, workflows }
    const { token } = await call('enroll', { code, ...machine })
    await call('enroll', { code, ...machine }, null, 403)
    return { token, machine }
  }
  const login = () => call('login', { password })
  return {
    dir,
    call,
    enroll,
    login,
    password,
    url,
    restart: async () => {
      await stop()
      await start()
      await login()
    },
  }
}
