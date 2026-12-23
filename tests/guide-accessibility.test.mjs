// Acceptance Test
// Traces to: L2-006 AC1 and AC10–14, L2-010 AC1–3, AC7–8 and AC10–12,
// L2-011 AC4 and L2-014 AC7
// Description: The guide keeps text, capacity and control names legible in both themes.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {readFileSync,readdirSync} from 'node:fs'
import {chromium} from 'playwright'

const root = pathToFileURL('docs/design-system/')
const examples = [
  'foundations/color','foundations/theming','patterns/data-tables-and-lists','patterns/empty-and-error-states',
  ...['address-field','badge','computers-table','dashboard-canvas','job-list','job-picker','network-ring',
    'slots','tag-input','tooltip'].map(name => 'components/' + name)
]

test('Shared examples pass the applicable WCAG checks on a light phone and dark desktop', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({reducedMotion:'reduce'})
  const issues = []
  for (const [theme,width] of [['light',320],['dark',1280]]) {
    await page.setViewportSize({width,height:800})
    for (const sample of examples) {
      await page.goto(new URL(sample + '.html?theme=' + theme,root).href)
      await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'})
      const results = await page.evaluate(async () => {
        await document.fonts.ready
        const tags = ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']
        const {violations} = await axe.run(document,{runOnly:{type:'tag',values:tags}})
        return violations.map(({id,nodes}) => [id,nodes[0].target])
      })
      if (results.length) issues.push([theme,sample,results])
    }
  }
  assert.deepEqual(issues,[])
})

test('The guide distinguishes measured samples, decorative edges and text thresholds without color', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({viewport:{width:360,height:800},reducedMotion:'reduce'})
  await page.goto(new URL('components/card.html?theme=light',root).href)
  const sample = page.locator('.ds-pair:has([data-min="1"])').first()
  const values = await sample.evaluate(el => {
    const chip = getComputedStyle(el,'::before')
    const theme = el.closest('[data-theme]')
    const value = key => getComputedStyle(theme).getPropertyValue(key).trim()
    const rgb = key => {
      const probe = document.createElement('span')
      probe.style.color = value(key)
      document.body.appendChild(probe)
      const color = getComputedStyle(probe).color
      probe.remove()
      return color
    }
    return {
      chip: [chip.backgroundColor, chip.borderTopColor],
      tokens: [rgb('--color-border-default'),rgb('--color-bg-canvas')],
      label: getComputedStyle(el.firstElementChild).color,
      ink: rgb('--color-fg-default')
    }
  })
  assert.deepEqual(values.chip,values.tokens)
  assert.equal(values.label,values.ink)
  assert.match(await sample.innerText(),/Decorative/)
  assert.match(await page.locator('.ds-pair [data-min="4.5"]').first().innerText(),/Meets 4\.5:1/)
  await page.goto(new URL('components/slots.html?theme=dark',root).href)
  assert.ok(await page.getByRole('img',{name:'1 of 2 slots busy',exact:true}).count() > 0)
  await page.goto(new URL('components/job-picker.html',root).href)
  const option = page.getByRole('option',{name:'No matching jobs',exact:true})
  assert.equal(await option.getAttribute('aria-disabled'),'true')
  assert.ok(await page.locator('.job-picker--disabled button').isDisabled())
})

test('A tooltip stays inside its example and code follows the active page theme', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({viewport:{width:320,height:650},reducedMotion:'reduce',colorScheme:'light'})
  await page.goto(new URL('components/tooltip.html?theme=dark',root).href)
  const bubbles = page.locator('.ds-themes .tooltip')
  assert.equal(await bubbles.count(),2)
  for (const bubble of await bubbles.all()) {
    const fits = await bubble.evaluate(el => {
      const child = el.getBoundingClientRect()
      const frame = el.closest('.ds-example__canvas').getBoundingClientRect()
      return child.left >= frame.left && child.top >= frame.top &&
        child.right <= frame.right && child.bottom <= frame.bottom
    })
    assert.ok(fits)
  }
  await page.goto(new URL('patterns/dialogs-and-overlays.html?theme=dark',root).href)
  for (const theme of ['dark','light','dark']) {
    if (await page.locator('html').getAttribute('data-theme') !== theme) await page.keyboard.press('t')
    assert.ok(await page.locator('.ds-section li > code').first().evaluate(el =>
      getComputedStyle(el).color === getComputedStyle(document.body).color))
  }
})

test('Each example owns its labels, descriptions and popup targets', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  const files = readdirSync(root,{recursive:true}).filter(path => path.endsWith('.html'))
  const pages = files.map(path => [path,readFileSync(new URL(path,root),'utf8')])
  const invalid = await page.evaluate(pages => {
    const parser = new DOMParser()
    const errors = []
    const links = ['for','aria-labelledby','aria-describedby','aria-controls','aria-activedescendant']
    for (const [file,source] of pages) {
      const doc = parser.parseFromString(source,'text/html')
      const main = doc.querySelector('body > .ds-shell > main')
      if (!main || !main.querySelector('.ds-footer')) errors.push([file,'missing main or footer'])
      for (const section of doc.querySelectorAll('.ds-section')) {
        if (section.parentElement !== main) errors.push([file,'misplaced',section.id])
      }
      const ids = new Set()
      for (const el of doc.querySelectorAll('[id]')) {
        if (ids.has(el.id)) errors.push([file,'duplicate',el.id])
        ids.add(el.id)
      }
      for (const attr of links) {
        for (const el of doc.querySelectorAll('[' + attr + ']')) {
          for (const ref of el.getAttribute(attr).split(/\s+/)) {
            if (!ids.has(ref)) errors.push([file,'missing',ref])
          }
          if (el.localName === 'label' && !el.control) errors.push([file,'unassociated label',el.htmlFor])
        }
      }
      for (const link of doc.querySelectorAll('a[href^="#"]')) {
        const ref = link.getAttribute('href').slice(1)
        if (ref && !ids.has(ref)) errors.push([file,'missing section',ref])
      }
    }
    return errors
  },pages)
  assert.deepEqual(invalid,[])
})

test('Phone readers can inspect the same machine names and status text outside the small diagram', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({viewport:{width:320,height:640},reducedMotion:'reduce'})
  page.setDefaultTimeout(2600)
  await page.goto(new URL('components/network-ring.html?theme=dark',root).href)
  const figure = page.locator('.ds-anatomy__figure')
  const button = figure.locator('summary')
  assert.equal(await button.count(),1)
  await button.press('Enter')
  const expected = await figure.locator('.network-ring__computer').evaluateAll(nodes =>
    nodes.map(node => node.getAttribute('aria-label')))
  const list = figure.locator('details li')
  assert.equal(await list.count(),5)
  assert.ok(await list.last().isVisible())
  assert.deepEqual((await list.allInnerTexts()).map(s => s.replace(/\s+/g,' ').trim()),expected)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),320)
})
