// Verify the standalone Issues Viewer server, endpoints and browser rendering.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { createServer } from '../tools/issues-viewer/server.mjs'

async function startViewer(t) {
  const server = createServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => {
    server.close()
    server.closeAllConnections()
  })
  return 'http://127.0.0.1:' + server.address().port
}

test('Issues Viewer serves health, issues index, linked docs, design tokens and rejects traversal', async (t) => {
  const base = await startViewer(t)

  const health = await fetch(base + '/__tutti_host/health')
  assert.equal(health.status, 200)
  assert.deepEqual(await health.json(), { status: 'ok', service: 'issues-viewer' })

  const index = await fetch(base + '/api/issues')
  assert.equal(index.status, 200)
  const payload = await index.json()
  assert.equal(payload.issuesDir, 'docs/issues')
  assert.ok(Array.isArray(payload.issues) && payload.issues.length >= 14)
  assert.ok(payload.issues.some((issue) => issue.number === '014'))

  const doc = await fetch(base + '/api/doc?path=' + encodeURIComponent('../specs/L1.md'))
  assert.equal(doc.status, 200)
  const docJson = await doc.json()
  assert.equal(docJson.path, 'docs/specs/L1.md')
  assert.match(docJson.content, /L1-001/)

  const traversal = await fetch(base + '/api/doc?path=' + encodeURIComponent('../../package.json'))
  assert.equal(traversal.status, 400)

  const tokens = await fetch(base + '/docs/design-system/tokens/tokens.css')
  assert.equal(tokens.status, 200)
  assert.match(tokens.headers.get('content-type') || '', /text\/css/)
})

test('The local viewer indexes the delivery records and opens their details', async (t) => {
  const base = await startViewer(t)
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.setDefaultTimeout(3500)
  await page.goto(base)
  const rows = page.locator('.issue-row')
  await rows.first().waitFor()
  assert.ok((await rows.count()) >= 13)
  await rows.filter({ hasText: 'Authorize execution' }).click()
  await page.getByText('Reject unknown types and repeat releases.').first().waitFor()
  assert.deepEqual(errors, [])
})
