// L2-006. Check the rendered application in both palettes, including keyboard-only creation.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { fixture } from './helpers.mjs'

const script = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8')
test('Sign in, compose, inspect and pair with keyboard focus and accessible controls', async (t) => {
  const { password, url } = await fixture(t)
  const browser = await chromium.launch()
  t.after(() => browser.close())
  for (const [width, colorScheme] of [
    [360, 'dark'],
    [1280, 'light'],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 820 }, colorScheme })
    page.setDefaultTimeout(4000)
    await page.addInitScript({ content: script })
    await page.goto(url)
    const audit = async (label) => {
      const issues = await page.evaluate(async () => {
        const { violations } = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        })
        return violations.map((v) => [v.id, v.nodes.map((n) => n.target)])
      })
      assert.deepEqual(issues, [], label + ' ' + colorScheme)
    }
    const press = (key) => page.keyboard.press(key)
    await page.getByLabel('Owner password').waitFor()
    await audit('login')
    await page.keyboard.type(password)
    await press('Enter')
    const create = page.getByRole('button', { name: '+ New Issue' })
    await create.waitFor()
    await audit('empty')
    await create.focus()
    await press('Enter')
    await audit('compose')
    await page.keyboard.type('Keyboard issue')
    await press('Tab')
    await page.keyboard.type('Enter and release')
    await press('Tab')
    await press('Tab')
    await press('Enter')
    const card = page.locator('.ticket').first()
    await card.waitFor()
    await audit('saved')
    await card.focus()
    await press('Enter')
    await audit('detail')
    await press('Escape')
    assert.equal(await card.evaluate((c) => c === document.activeElement), true)
    await page.getByRole('button', { name: 'Machines' }).click()
    await audit('machines')
    await page.close()
  }
})
