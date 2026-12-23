// Acceptance Test
// Traces to: L2-006 AC1, AC10–14 and AC18, L2-008 AC8, L2-010 AC7–12,
// L2-011 AC2–9, L2-012 AC1–7, L2-013 AC1–8, L2-014 AC7 and L2-016 through L2-019
// Description: Navigate from the component guide to named Mission Control examples with local fonts and keyboard controls.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const root = 'docs/design-system/'
const home = pathToFileURL(root + 'index.html')
const spec = readFileSync('docs/specs/L2.md', 'utf8')
const anchors = new Set([...spec.matchAll(/^## (L2-.*)$/gm)].map(([,title]) =>
  title.toLowerCase().replace(/[^a-z0-9 -]/g,'').replaceAll(' ','-')))
const pages = readdirSync(root, {recursive:true}).filter(file => file.endsWith('.html'))

test('Component references resolve on disk and L2 links lead to Mission Control criteria', () => {
  const missing = []
  for (const file of pages) {
    const body = readFileSync(root + file, 'utf8')
    const base = pathToFileURL(root + file)
    for (const [,link] of body.matchAll(/<(?:a|script|link|img|iframe)\b[^>]*?\b(?:href|src)="([^"]+)"/gi)) {
      const url = new URL(link,base)
      if (url.protocol !== 'file:') continue
      if (!existsSync(fileURLToPath(url))) missing.push([file,link])
      if (url.pathname.endsWith('/specs/L2.md') && url.hash && !anchors.has(url.hash.slice(1))) missing.push([file,link])
    }
  }
  assert.equal(missing.length, 0, 'Broken references ' + JSON.stringify(missing.slice(0,3)))
})

test('Guidance points to a working mock in every group of changes and loads its fonts locally', () => {
  const manual = readFileSync(root + 'patterns/mission-control.html', 'utf8')
  const ranges = readFileSync('docs/design-iterations/README.md','utf8')
  for (const [,id] of ranges.matchAll(/^\| (\d{4})–/gm)) {
    assert.match(manual,new RegExp('index.html[?]change=' + id + '"'), 'Missing review group ' + id)
  }
  for (const file of pages) {
    const example = readFileSync(root + file, 'utf8')
    assert.doesNotMatch(example,/<link\b[^>]*?href="https?:/i,file + ' depends on an external resource')
  }
})

test('The local guide puts examples before long menus on a phone and opens the matching Factory sample', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({viewport:{width:360,height:800},reducedMotion:'reduce'})
  page.setDefaultTimeout(3200)
  const requests = []
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.route(/^https?:/,route => { requests.push(route.request().url()); return route.abort() })
  await page.goto(home.href + '?theme=light')
  const guide = page.getByRole('link',{name:'Mission Control patterns',exact:true}).first()
  assert.ok(await guide.count())
  assert.ok((await guide.boundingBox()).y < 800)
  await guide.press('Enter')
  await page.getByRole('heading',{level:1,name:'Mission Control patterns'}).waitFor()
  const localFont = await page.evaluate(async () => {
    const fonts = await document.fonts.load('16px Inter')
    return fonts.length > 0 && fonts.every(font => font.status === 'loaded')
  })
  assert.ok(localFont)
  for (const width of [320,360,575,576,767,768,991,992,1199,1200,1280]) {
    await page.setViewportSize({width,height:840})
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  }
  await page.keyboard.press('t')
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark')
  await page.getByRole('link',{name:'Hold a Factory report',exact:true}).press('Enter')
  await page.getByRole('button',{name:'Inspect sample',exact:true}).waitFor()
  assert.equal(await page.locator('[data-job]').count(),100)
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark')
  assert.deepEqual(requests,[])
  assert.deepEqual(errors,[])
})

test('The guide menu includes each foundation, component and pattern on every page', () => {
  const expected = new Set(pages.map(file => pathToFileURL(root + file).pathname))
  for (const file of pages) {
    const markup = readFileSync(root + file,'utf8')
    const menu = markup.match(/<nav class="ds-nav"[^>]*>([\s\S]*?)<\/nav>/)[1]
    const links = [...menu.matchAll(/href="([^"]+)"/g)].map(([,href]) => new URL(href,pathToFileURL(root + file)).pathname)
    assert.deepEqual([...expected].filter(path => !links.includes(path)), [], file)
  }
})

test('Find and read a code sample without losing the selected theme or scrolling the page sideways', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({viewport:{width:320,height:700},reducedMotion:'reduce'})
  page.setDefaultTimeout(3000)
  await page.goto(new URL('foundations/spacing.html?theme=dark',home).href)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  const search = page.getByRole('searchbox',{name:'Find a guide page'})
  await search.fill('no-such-page')
  const nav = page.locator('nav.ds-nav')
  assert.match(await nav.getByRole('status').innerText(),/No matches/)
  await search.fill('mission-control')
  assert.match(await nav.getByRole('status').innerText(),/Mission Control patterns above/)
  await search.press('Escape')
  assert.equal(await search.inputValue(),'')
  await search.fill('job list')
  const result = nav.getByRole('link',{name:'Job list',exact:true})
  assert.equal(await result.isVisible(),true)
  await result.press('Enter')
  await page.locator('main #sources .ds-related').waitFor()
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark')
  assert.equal(await nav.locator('details[open]').count(),0)
  const snippet = page.locator('main #code pre').first()
  await page.waitForFunction(() => document.querySelector('#code pre').tabIndex === 0)
  await snippet.press('ArrowRight')
  await page.waitForFunction(() => document.querySelector('#code pre').scrollLeft > 0)
  assert.equal(await page.evaluate(() => scrollX),0)
})
