// Acceptance Test
// Traces to: L2-006 AC1–2, AC10–14 and AC18, L2-010 AC13–24 and L2-013 AC9–11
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

test('Previewing sign-in, validation and discard states keeps the keyboard in the gallery', async t => {
  const {page,find,mock} = await visit(t, '?change=0001', 390)
  const list = page.getByRole('listbox')
  const checks = ['0605','0824','0825','0356','0055','0060','0057','0062','0070','0064','0050']
  const stolen = []
  for (const id of checks) {
    const loaded = page.waitForEvent('framenavigated', {predicate: frame =>
      frame.parentFrame() === page.mainFrame() && frame.url().includes('preview=1')
    })
    await find.fill('#' + id)
    const frame = await loaded
    await frame.waitForLoadState('load')
    if (!await find.evaluate(el => el === document.activeElement)) stolen.push(id)
  }
  assert.deepEqual(stolen, [])
  await find.fill('')
  await find.fill('Sign in')
  await find.press('ArrowDown')
  assert.ok(await list.evaluate(el => el === document.activeElement))
  await find.fill('#0050')
  await mock.click()
  await page.waitForURL('**/pages/login/default.html?theme=*')
  assert.ok(await page.locator('#owner-password').evaluate(el => el === document.activeElement))
})

test('Rapid keyboard navigation leaves the address and the reopened change on the final result', async t => {
  const {page,selected,mock} = await visit(t, '?change=0721&theme=light&width=768', 390)
  const list = page.getByRole('listbox')
  await list.focus()
  const updates = await list.evaluate(el => {
    let calls = 0
    const write = history.replaceState.bind(history)
    history.replaceState = (...args) => {
      calls++
      return write(...args)
    }
    for (let i=0; i<140; i++) el.dispatchEvent(new KeyboardEvent('keydown', {
      key:'ArrowDown', repeat:i>0, bubbles:true, cancelable:true
    }))
    return calls
  })
  assert.ok(updates < 100, 'The browser received ' + updates + ' history updates during a burst')
  assert.match(await selected.innerText(), /#0861/)
  assert.ok(await list.evaluate(el => el === document.activeElement))
  const link = await mock.getAttribute('href')
  await page.waitForFunction(() => {
    const params = new URLSearchParams(location.hash.startsWith('#gallery?') ? location.hash.slice(9) : location.search)
    return params.get('change') === '0861'
  })
  await page.reload()
  assert.match(await selected.innerText(), /#0861/)
  assert.equal(await mock.getAttribute('href'), link)
  assert.equal(await page.locator('iframe').getAttribute('width'), '768')
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
})

test('Releasing a held key saves the chosen result immediately and cancels an older pending address', async t => {
  const {page,find,selected} = await visit(t, '?change=0001', 360)
  const list = page.getByRole('listbox')
  await list.focus()
  const saved = await list.evaluate(el => {
    for (let i=0; i<50; i++) el.dispatchEvent(new KeyboardEvent('keydown', {
      key:'ArrowDown', repeat:i>0, bubbles:true, cancelable:true
    }))
    el.dispatchEvent(new KeyboardEvent('keyup', {key:'ArrowDown', bubbles:true}))
    return new URLSearchParams(location.hash.startsWith('#gallery?') ? location.hash.slice(9) : location.search).get('change')
  })
  assert.equal(saved,'0051')
  assert.match(await selected.innerText(), /#0051/)
  await find.fill('L2-010 AC 22')
  await page.getByRole('button', {name:'Switch to light theme'}).click()
  await page.waitForFunction(() => {
    const p = new URLSearchParams(location.hash.startsWith('#gallery?') ? location.hash.slice(9) : location.search)
    return p.get('q') === 'L2-010 AC 22' && p.get('theme') === 'light'
  })
  const text = await selected.innerText()
  await page.reload()
  assert.equal(await selected.innerText(), text)
  assert.equal(await find.inputValue(),'L2-010 AC 22')
  assert.equal(await page.locator('html').getAttribute('data-theme'),'light')
})

test('Local files can save a fragment or explain an unavailable address without blocking the example', async t => {
  const {page,find,selected,mock} = await visit(t, '?change=0001', 360)
  await page.evaluate(() => {
    const write = history.replaceState.bind(history)
    history.replaceState = (state,title,url) => {
      if (!String(url).startsWith('#')) throw new DOMException('Fragment only', 'SecurityError')
      return write(state,title,url)
    }
  })
  await find.fill('#0679')
  await page.waitForURL(/#gallery\?change=0679/)
  await page.reload()
  assert.match(await selected.innerText(), /#0679/)
  await page.evaluate(() => {
    history.replaceState = () => { throw new DOMException('Read only', 'SecurityError') }
  })
  await find.fill('#0676')
  assert.match(await page.locator('[data-feedback]').innerText(), /could not save/)
  assert.match(await selected.innerText(), /#0676/)
  await mock.click()
  await page.waitForURL('**/pages/live/point-table.html?theme=*')
  assert.equal(await page.locator('[data-sample][aria-pressed=true]').innerText(), '10:10:05')
})

test('Every monitoring criterion opens the intended check and limits the list to related changes', async t => {
  const {page, find, selected, mock} = await visit(t, '', 360)
  const guide = readFileSync('docs/design-iterations/README.md','utf8')
  const links = [...guide.matchAll(/\]\(\.\.\/mocks\/index\.html\?change=(\d{4})&q=(L2-\d{3}%20AC\d+)\)/g)]
  const expected = new Map([
    ['L2-010 AC13','live/threshold'], ['L2-010 AC14','live/partial'], ['L2-010 AC15','live/quiet'],
    ['L2-010 AC16','result/wait'], ['L2-010 AC17','result/wait-gap'], ['L2-010 AC18','result/reason-verified'],
    ['L2-010 AC19','live/factory-newer'], ['L2-010 AC20','live/factory-long'],
    ['L2-010 AC21','live/factory-failed-long'], ['L2-010 AC22','live/factory-held-60'],
    ['L2-010 AC23','live/factory-slots'], ['L2-010 AC24','live/factory-duplicate-peer'],
    ['L2-013 AC9','review/before-event'], ['L2-013 AC10','review/failure-selected'],
    ['L2-013 AC11','review/event-unknown']
  ])
  assert.equal(links.length, expected.size)
  for (const [, id, query] of links) {
    const criterion = decodeURIComponent(query)
    const key = expected.get(criterion)
    assert.ok(key, criterion)
    expected.delete(criterion)
    await page.goto(address + '?change=' + id + '&q=' + query)
    assert.equal(await find.inputValue(), criterion)
    assert.ok((await selected.innerText()).includes('#' + id), criterion)
    const [screen, state] = key.split('/')
    const record = screens.find(s => s.id === screen)
    assert.equal(await page.locator('[data-name]').innerText(), record.prototype[state])
    assert.equal((await mock.getAttribute('href')).split('?')[0], record.kind + 's/' + key + '.html')
    const results = await page.locator('[role=option] .gallery__result-meta').allTextContents()
    assert.ok(results.length > 1, criterion)
    for (const result of results) {
      assert.ok(result.match(/L2-\d{3} AC\d+/g).includes(criterion), result)
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360)
  }
  assert.equal(expected.size, 0)
})

test('A space before the criterion number keeps single and double digits distinct', async t => {
  const {page, find, button} = await visit(t)
  await button('Changes 1,000').click()
  const results = () => page.locator('[role=option] .gallery__result-meta').allTextContents()
  for (const criterion of ['L2-010 AC1', 'L2-010 AC14', 'L2-013 AC10']) {
    await find.fill(criterion)
    const expected = await results()
    assert.ok(expected.length > 0)
    await find.fill(criterion.toLowerCase().replace('ac', 'ac '))
    assert.deepEqual(await results(), expected)
  }
})

test('A short phone shows the whole selected result and identifies the matching criterion', async t => {
  const {page, find, selected} = await visit(t, '?change=0993&q=L2-010+AC+22', 320, {
    viewport: {width:320, height:480}, hasTouch:true
  })
  await page.evaluate(() => document.fonts.ready)
  const fullResults = async () => page.locator('#matches').evaluate(list => {
    const active = list.querySelector('[aria-selected="true"]')
    const box = active.getBoundingClientRect()
    const area = list.getBoundingClientRect()
    return box.top >= area.top && box.bottom <= area.bottom + 1 &&
      Array.from(list.children).every(item => item.offsetHeight <= list.clientHeight && item.scrollWidth <= item.clientWidth)
  })
  assert.ok(await fullResults())
  assert.equal(await selected.locator('mark').innerText(), 'L2-010 AC22')
  assert.ok(await selected.locator('.gallery__criterion').evaluateAll(nodes =>
    nodes.length > 1 && nodes.every(n => n.getClientRects().length === 1)))
  await find.press('ArrowDown')
  await page.keyboard.press('End')
  assert.ok(await fullResults())
  await find.fill('')
  assert.ok(await fullResults())
  assert.equal(await page.locator('#matches mark').count(), 0)
})
