// Acceptance Test
// Traces to: L2-006 AC1, AC10–14 and AC18
// Description: Locate a documented design change, compare its named view and open the corresponding offline mock.
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const address = pathToFileURL('docs/mocks/index.html').href
const screens = JSON.parse(readFileSync('docs/mocks/manifest.json')).screens
const files = screens.flatMap(s => s.states.map(state => s.kind + 's/' + s.id + '/' + state + '.html'))
const count = value => Number(value.replaceAll(',', ''))
let browser
before(async () => { browser = await chromium.launch() })
after(async () => { await browser.close() })

async function visit(t, query = '', width = 1280, options = {}) {
  const page = await browser.newPage({ viewport: { width, height: 840 }, reducedMotion: 'reduce', ...options })
  page.setDefaultTimeout(3500)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => { if (/^https?:/.test(request.url())) errors.push(request.url()) })
  t.after(async () => { await page.close(); assert.deepEqual(errors, []) })
  await page.goto(address + query)
  const find = page.getByRole('searchbox', { name: 'Search designs' })
  const selected = page.getByRole('option', { selected: true }).and(page.locator('[role=option]'))
  const mock = page.getByRole('link', { name: 'Open mock', exact: true })
  const button = name => page.getByRole('button', { name, exact: true })
  return { page, find, selected, mock, button }
}

test('The design index regenerates from numbered acceptance checks and the named states', () => {
  const report = execFileSync(process.execPath, ['tools/build-design-gallery.mjs','--check'], {encoding: 'utf8'})
  assert.match(report, new RegExp(files.length + ' views'))
  assert.ok(Number(report.match(/(\d+) changes/)[1]) >= 1000)
  assert.equal(new Set(screens.flatMap(s => Object.values(s.prototype))).size, files.length)
})

test('The local index links to every named view even with scripting disabled', async t => {
  const {page} = await visit(t, '', 320, {javaScriptEnabled: false})
  const links = await page.locator('[data-view-link]').evaluateAll(nodes => nodes.map(n => n.getAttribute('href')))
  assert.deepEqual(links.sort(), [...files].sort())
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
})

test('A change number reveals the named state, criterion, verification and working mock', async t => {
  const {page, find, mock, button} = await visit(t)
  await find.fill('#1000')
  const detail = page.getByRole('region', {name: 'Design preview'})
  assert.match(await detail.innerText(), /Factory · ten pending starts/)
  assert.match(await detail.innerText(), /L2-010 AC10/)
  assert.match(await detail.innerText(), /seven queued and three blocked/)
  await button('Switch to light theme').click()
  await button('Phone').click()
  const frame = page.locator('iframe')
  assert.equal(await frame.getAttribute('width'), '360')
  assert.match(await frame.getAttribute('src'), /factory-delays.html\?theme=light&chrome=0/)
  await page.reload()
  assert.match(await detail.innerText(), /Factory · ten pending starts/)
  assert.equal(await frame.getAttribute('width'), '360')
  await mock.click()
  await page.getByRole('button', {name:'Inspect pending starts'}).click()
  assert.equal(await page.locator('tbody tr:visible').count(), 10)
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
  assert.ok(await page.locator('.mock-bar').isVisible())
})

test('Search works by criterion, owner task and state, with keyboard selection and empty recovery', async t => {
  const {page, find, selected, mock, button} = await visit(t, '?theme=light', 360, {forcedColors:'active'})
  await button('Changes 1,000').click()
  await find.fill('L2-010 AC8')
  assert.ok(await page.locator('[role=option]').count() >= 2)
  await find.press('ArrowDown')
  const list = page.getByRole('listbox')
  assert.ok(await list.evaluate(el => el === document.activeElement))
  const first = await selected.innerText()
  const nextDialog = page.waitForEvent('framenavigated', {
    predicate: frame => frame.url().includes('dialogs/machines/stale.html')
  })
  await list.press('ArrowDown')
  const frame = await nextDialog
  await frame.waitForLoadState('load')
  assert.ok(await list.evaluate(el => el === document.activeElement), 'A preview cannot take the list’s focus')
  assert.notEqual(await selected.innerText(), first)
  await list.press('Home')
  assert.equal(await selected.innerText(), first)
  await find.fill('stationary pointer')
  assert.match(await mock.getAttribute('href'), /factory-arrival/)
  await find.fill('missing-test-case-lxyz')
  assert.equal(await page.locator('[role=option]').count(), 0)
  assert.ok(await mock.isHidden())
  await button('Clear filters').click()
  assert.equal(await find.inputValue(), '')
  assert.ok(await find.evaluate(el => el === document.activeElement))
  await button('Views ' + files.length.toLocaleString('en-US')).click()
  await page.getByLabel('Filter by screen').selectOption('review')
  const expected = screens.find(s => s.id === 'review').states.length
  assert.equal(count((await page.locator('[data-total]').innerText()).split(' ')[0]),expected)
  await find.fill('reverse')
  assert.match(await mock.getAttribute('href'), /pages\/review\//)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360)
})

test('Direct comparison links preserve the chosen view as the preview and the shell resize', async t => {
  const {page, mock, button} = await visit(t, '?view=live/factory-newer&theme=dark', 320)
  assert.match(await mock.getAttribute('href'), /pages\/live\/factory-newer.html/)
  await button('Tablet').click()
  for (const width of [320,360,575,576,639,640,767,768,991,992,1199,1200,1280]) {
    await page.setViewportSize({width, height:820})
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    assert.equal(await page.locator('iframe').getAttribute('width'), '768')
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    assert.ok(await page.locator('[aria-selected=true]').evaluate(el => {
      const box = el.getBoundingClientRect(), menu = el.parentElement.getBoundingClientRect()
      return box.top >= menu.top - 1 && box.bottom <= menu.bottom + 1
    }), 'Current state stays in sight at ' + width)
    assert.match(await mock.getAttribute('href'), /factory-newer.html/)
  }
  await page.goto(address + '?change=0041')
  assert.match(await mock.getAttribute('href'), /pages\/login\/loading.html/)
  await page.goto(address + '?change=0001')
  assert.match(await mock.getAttribute('href'), /pages\/live\/default.html/)
})

test('The full dialog still takes keyboard focus when opened from its preview', async t => {
  const {page} = await visit(t, '?change=0460')
  const list = page.getByRole('listbox')
  await list.press('Enter')
  await page.waitForURL('**/dialogs/machines/stale.html?theme=*')
  assert.ok(await page.getByRole('dialog').evaluate(dialog => dialog.contains(document.activeElement)))
  assert.ok(await page.evaluate(() => !document.body.inert))
})
