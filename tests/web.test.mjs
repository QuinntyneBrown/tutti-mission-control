// L2-001, L2-002, L2-003, L2-006. Browser tests run against the actual owner and machine API.
import { test } from 'node:test'
import { chromium } from 'playwright'
import { fixture } from './helpers.mjs'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

for (const [width, colorScheme] of [
  [320, 'light'],
  [360, 'dark'],
  [1280, 'light'],
]) {
  test('Owner journey at ' + width + 'px in ' + colorScheme, async (t) => {
    const { url, password, call, login, enroll } = await fixture(t)
    await login()
    const { token } = await enroll('Studio', 1, [
      { key: 'build', name: 'Build', inputs: [{ name: 'Repository', required: true }] },
    ])
    const browser = await chromium.launch()
    t.after(() => browser.close())
    const page = await browser.newPage({ viewport: { width, height: 820 }, colorScheme })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(4200)
    const click = (name) => page.getByRole('button', { name, exact: true }).click()
    const fill = (name, value) => page.getByLabel(name, { exact: true }).fill(value)
    const expect = (label) => page.getByText(label, { exact: true }).first().waitFor()
    const fits = async () =>
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    await page.goto(url)
    assert.equal(await page.title(), 'Tutti Mission Control')
    await page.locator('.brand:visible').filter({ hasText: 'Tutti Mission Control' }).waitFor()
    assert.equal(
      await page.locator('body').evaluate((body) => getComputedStyle(body).backgroundColor),
      colorScheme === 'dark' ? 'rgb(14, 13, 18)' : 'rgb(246, 243, 238)',
    )
    await fill('Owner password', password)
    await page.keyboard.press('Enter')
    await expect('Home')
    await fits()
    await click('+ New Issue')
    await fill('Title', 'Improve mobile load time')
    await fill('Description', 'Measure time to first render')
    await fits()
    await click('Save to Backlog')
    await expect('Improve mobile load time')
    await page.getByText('Improve mobile load time').click()
    await page.getByLabel('Assignment').selectOption('Studio')
    await click('Move to Ready')
    await page.locator('dialog').waitFor({ state: 'hidden' })
    await click('New Job')
    await fill('Prompt', 'Review <script>unsafe()</script>')
    await click('Run')
    await expect('Review <script>unsafe()</script>')
    await click('Run Workflow')
    await click('Run')
    assert.equal(await page.getByLabel('Repository').evaluate((e) => e.validity.valueMissing), true)
    await fill('Repository', 'demo\nTwo lines')
    await click('Run')
    await expect('Build')
    assert.equal((await call('board?id=1')).issues[0].values.Repository, 'demo\nTwo lines')
    await fits()
    const { issue } = await call('claim', { request: randomUUID() }, token)
    assert.equal(issue.assignedTo, 'Studio')
    await call('report', { id: issue.id, status: 'Running' }, token)
    await call('report', { id: issue.id, status: 'Succeeded', result: 'Fast now' }, token)
    await page.reload()
    await page.getByText('Improve mobile load time').click()
    await expect('Fast now')
    await expect('History')
    await page.keyboard.press('Escape')
    await click('Boards')
    await fill('New board name', 'Ideas')
    await click('Create board')
    await expect('Ideas')
    await click('Machines')
    await click('Create pairing code')
    const code = await page.locator('dialog pre').innerText()
    assert.ok(code.length >= 32)
    await call('enroll', { id: 'peer', name: 'Laptop', jobs: true, workflows: [], code })
    await click('Done')
    await click('Machines')
    await expect('Laptop')
    await click('Remove')
    await click('Remove machine')
    await page.locator('dialog').waitFor({ state: 'hidden' })
    await click('Theme')
    await click('Sign out')
    await expect('Sign in')
    assert.deepEqual(errors, [])
  })
}

test('Retry from the same form after a dropped response produces one authorized job', async (t) => {
  const { url, password, call, login } = await fixture(t)
  await login()
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  page.setDefaultTimeout(4000)
  await page.goto(url)
  await page.getByLabel('Owner password').fill(password)
  await page.keyboard.press('Enter')
  await page.getByRole('button', { name: 'New Job' }).click()
  await page.getByLabel('Prompt').fill('Only once')
  await page.route(
    '**/api/issues',
    async (route) => {
      const response = await route.fetch()
      assert.equal(response.status(), 200)
      await route.abort('failed')
    },
    { times: 1 },
  )
  const run = page.getByRole('button', { name: 'Run', exact: true })
  await run.click()
  await page.locator('dialog [role="alert"]:not(:empty)').waitFor()
  await run.click()
  await page.locator('dialog').waitFor({ state: 'hidden' })
  assert.equal((await call('board?id=1')).issues.length, 1)
})
