// Acceptance Test
// Traces to: L2-006 AC1 and AC10–18, L2-011 AC5 and AC7, L2-013 AC4 and AC8, L2-015 AC3–6,
// L2-016 AC1–9, L2-017 AC1 and AC3–5, L2-018 AC3 and AC5–6
// Description: Edit the 12-column dashboard in place with inert read-only cards, move/resize handles, keyboard nudging, reversal and board-scoped saves.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'

let browser
before(async () => { browser = await chromium.launch() })
after(async () => { await browser?.close() })

async function example(t, path = 'pages/live/default', width = 1280, theme = 'dark') {
  const page = await browser.newPage({ viewport: { width, height: 860 }, reducedMotion: 'reduce' })
  const errors = []
  page.setDefaultTimeout(4800)
  page.on('pageerror', (e) => errors.push(e.message))
  t.after(async () => { await page.close(); assert.deepEqual(errors, []) })
  const open = (ref) => page.goto(pathToFileURL('docs/mocks/' + ref + '.html') + '?chrome=0&theme=' + theme)
  const button = (name) => page.getByRole('button', { name, exact: true })
  const field = (name) => page.getByLabel(name, { exact: true })
  const tileData = () => page.locator('[data-grid] > [data-tile-id]').evaluateAll((list) =>
    list.map((el) => JSON.parse(el.dataset.tile))
  )
  const grid = () => page.locator('[data-grid] > [data-tile-id]').evaluateAll((list) => list.map((el) => el.dataset.tileId))
  await open(path)
  return { page, open, button, field, grid, tileData }
}

test('Edit layout transitions Live in place into inert read-only cards with toolbar, ruler and keyboard move/resize', async (t) => {
  const { page, button, grid, tileData } = await example(t)
  assert.deepEqual(await grid(), ['0', '1', '2', '3'])
  await button('Edit layout').click()

  // Sticky Edit toolbar, 1-12 column ruler, dashed backdrop, no blocking modal dialog
  assert.equal(await page.locator('[data-edit-toolbar]').count(), 1)
  assert.equal(await page.locator('[role="dialog"]').count(), 0)
  assert.match(await page.locator('[data-edit-toolbar]').innerText(), /Edit mode/)
  assert.equal(await page.locator('[data-edit-toolbar] .edit-toolbar__grid-tag').count(), 0)
  assert.doesNotMatch(await page.locator('[data-edit-toolbar]').innerText(), /12\s*×\s*∞/)
  assert.equal(await page.locator('.tile-grid-ruler > span').count(), 12)
  assert.equal(await page.locator('.tile-grid-backdrop').count(), 1)
  assert.equal((await page.locator('[data-layout-status]').textContent()).trim(), '')

  // Every card body is inert while edit chrome is active
  const inertCount = await page.locator('[data-tile-id] > section.console__tile[inert]').count()
  assert.equal(inertCount, 4)
  const captions = page.locator('[data-card-readonly], [data-card-size-badge], .tile-card__readonly, .tile-card__size')
  assert.equal(await captions.count(), 0)
  const original = (await tileData()).find(tile => tile.id === '0')
  assert.deepEqual([original.w, original.h], [7, 4])

  // Keyboard ArrowRight moves Job counts right and resolves collision with Machines downward
  const handle0 = page.locator('[data-tile-id="0"] [data-card-handle]')
  await handle0.focus()
  await page.keyboard.press('ArrowRight')
  let afterMove = await tileData()
  let jobCounts = afterMove.find((tile) => tile.id === '0')
  let machines = afterMove.find((tile) => tile.id === '1')
  assert.equal(jobCounts.x, 1)
  assert.equal(jobCounts.y, 0)
  assert.ok(machines.y >= jobCounts.y + jobCounts.h, 'Colliding card should shift downward automatically')
  assert.ok(await handle0.evaluate((el) => el === document.activeElement), 'Focus must stay on moved card handle')

  // Keyboard Shift+ArrowRight resizes width and Shift+ArrowDown resizes height
  await page.keyboard.press('Shift+ArrowRight')
  await page.keyboard.press('Shift+ArrowDown')
  afterMove = await tileData()
  jobCounts = afterMove.find((tile) => tile.id === '0')
  assert.equal(jobCounts.w, 8)
  assert.equal(jobCounts.h, 5)
  assert.equal(await captions.count(), 0)

  // Undo, Redo and Cancel restore original live interactive cards
  await button('Undo change').click()
  assert.equal((await tileData()).find((tile) => tile.id === '0').h, 4)
  await button('Redo change').click()
  assert.equal((await tileData()).find((tile) => tile.id === '0').h, 5)
  await button('Cancel').click()
  assert.equal(await page.locator('[data-edit-toolbar]').count(), 0)
  assert.equal(await page.locator('[data-tile-id] > section.console__tile[inert]').count(), 0)
  assert.equal((await tileData()).find((tile) => tile.id === '0').x, 0)
  assert.equal((await tileData()).find((tile) => tile.id === '0').w, 7)
  assert.ok(await button('Edit layout').evaluate((el) => el === document.activeElement))
})

test('Pointer drag-to-move and corner/edge resize handles update (x, y, w, h) with ghost preview and no overlap', async (t) => {
  const { page, tileData } = await example(t, 'dialogs/layout/default', 1280)
  assert.equal(await page.locator('[data-edit-toolbar]').count(), 1)

  // Drag corner resize handle on Job counts to expand width and height
  const se = page.locator('[data-tile-id="0"] [data-resize="se"]')
  const seBox = await se.boundingBox()
  assert.ok(seBox && seBox.width > 0)
  await page.mouse.move(seBox.x + seBox.width / 2, seBox.y + seBox.height / 2)
  await page.mouse.down()
  await page.mouse.move(seBox.x + 180, seBox.y + 110, { steps: 6 })
  assert.equal(await page.locator('[data-drag-ghost]:not([hidden])').count(), 1, 'Ghost preview visible during resize')
  await page.mouse.up()

  const resized = (await tileData()).find((tile) => tile.id === '0')
  assert.ok(resized.w > 7 && resized.w <= 12, `Expected width > 7, got ${resized.w}`)
  assert.ok(resized.h > 4, `Expected height > 4, got ${resized.h}`)

  // Drag move handle on Machines down to a lower row
  const handle1 = page.locator('[data-tile-id="1"] [data-card-handle]')
  const hBox = await handle1.boundingBox()
  await page.mouse.move(hBox.x + hBox.width / 2, hBox.y + hBox.height / 2)
  await page.mouse.down()
  await page.mouse.move(hBox.x - 300, hBox.y + 180, { steps: 6 })
  assert.equal(await page.locator('[data-drag-ghost]:not([hidden])').count(), 1, 'Ghost preview visible during move')
  await page.mouse.up()

  // Verify zero overlapping pairs after drag
  const tiles = await tileData()
  for (let i = 0; i < tiles.length; i++) {
    for (let j = i + 1; j < tiles.length; j++) {
      const a = tiles[i], b = tiles[j]
      const overlap = a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
      assert.equal(overlap, false, `Overlap between ${a.id} and ${b.id}`)
    }
  }
})

test('Two chart instances keep distinct identities through delete, undo, save and reload on a phone', async (t) => {
  const { page, button, field, grid } = await example(t, 'pages/live/default', 360)
  await button('Edit layout').click()
  assert.equal(await page.locator('[data-edit-toolbar]').count(), 1)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360)

  for (const title of ['Morning', 'Afternoon']) {
    await field('Tile type').selectOption('Telemetry chart')
    await button('Add tile').click()
    const addedId = (await grid()).at(-1)
    await page.locator(`[data-tile-id="${addedId}"] [data-card-settings]`).click()
    await field('Card title').fill(title)
    await button('Apply').click()
    await page.locator('[role="dialog"]').waitFor({ state: 'detached' })
  }
  const ids = await grid()
  assert.equal(new Set(ids).size, 6)
  await page.locator(`[data-tile-id="${ids[5]}"] [data-card-delete]`).click()
  assert.deepEqual(await grid(), ids.slice(0, 5))
  await button('Undo change').click()
  assert.deepEqual(await grid(), ids)
  await button('Save layout').click()
  await page.locator('[data-edit-toolbar]').waitFor({ state: 'detached' })
  await page.reload()
  assert.deepEqual(await grid(), ids)
  assert.ok(await button('Maximize Morning').isVisible())
  assert.ok(await button('Maximize Afternoon').isVisible())
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mission-demo-layout:Home lab')))
  assert.doesNotMatch(JSON.stringify(saved), /events":|data-observed|history|response|password|token|playhead|focused|telemetryPayload/i)
})

test('Review in-place editing and temporary maximize retain UTC, restore focus and cannot authorize work', async (t) => {
  const { page, button, field, tileData } = await example(t, 'pages/review/at-fault', 992)
  await button('Maximize Events').press('Enter')
  assert.equal(await page.locator('[data-tile-id]:visible').count(), 1)
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('[data-tile-id]:visible').count(), 4)
  assert.ok(await button('Maximize Events').evaluate((el) => el === document.activeElement))
  await button('Edit layout').press('Enter')
  assert.match(await page.locator('[data-layout-context]').innerText(), /Review.*10:02:50 UTC/)
  await page.locator('[data-tile-id="0"] [data-card-handle]').focus()
  await page.keyboard.press('Shift+ArrowRight')
  await button('Save layout').click()
  await page.locator('[data-edit-toolbar]').waitFor({ state: 'detached' })
  assert.equal(await field('Playhead').inputValue(), '170')
  assert.equal((await tileData()).find((tile) => tile.id === '0').w, 8)
  assert.ok(await button('New job').isDisabled())
  assert.ok(await button('Machines').isDisabled())
  assert.ok(await page.locator('[data-choose-board]').isDisabled())
})

test('A newer revision cannot be overwritten by an unaware draft, and recovered edits stay reversible', async (t) => {
  const { page, button, field, grid, tileData } = await example(t)
  await button('Edit layout').click()
  await page.locator('[data-tile-id="0"] [data-card-settings]').click()
  await field('Card title').fill('Investigate')
  await button('Apply').click()
  await page.locator('[role="dialog"]').waitFor({ state: 'detached' })
  await page.evaluate(() => {
    const tiles = [...document.querySelectorAll('[data-tile-id]')].map((row) => JSON.parse(row.dataset.tile)).reverse()
    localStorage.setItem('mission-demo-layout:Home lab', JSON.stringify({ revision: 8, tiles }))
  })
  await button('Save layout').click()
  await button('Load saved version').waitFor()
  assert.equal((await tileData()).find((tile) => tile.id === '0').title, 'Investigate')
  await button('Load saved version').click()
  assert.deepEqual(await grid(), ['3', '2', '1', '0'])
  await button('Undo change').click()
  assert.equal((await tileData()).find((tile) => tile.id === '0').title, 'Investigate')
  await button('Save layout').click()
  await page.locator('[data-edit-toolbar]').waitFor({ state: 'detached' })
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mission-demo-layout:Home lab')))
  assert.equal(saved.revision, 9)
  assert.equal(saved.tiles.find((tile) => tile.id === '0').title, 'Investigate')
})

test('Saving one board keeps the original Live range, source, events filter and table presentation', async (t) => {
  const { page, open, button, field } = await example(t, 'pages/live/filter-air')
  await field('Trailing range').selectOption('300')
  await button('Table').click()
  await button('Faults').click()
  await button('Edit layout').click()
  await page.locator('[data-tile-id="0"] [data-card-settings]').click()
  await page.locator('[data-width-preset="12"]').click()
  await button('Apply').click()
  await page.locator('[role="dialog"]').waitFor({ state: 'detached' })
  await button('Save layout').click()
  await page.locator('[data-edit-toolbar]').waitFor({ state: 'detached' })
  await open('pages/live/default')
  await page.waitForFunction(() => document.querySelector('[aria-label="Machine filter"]')?.value === 'MC-12')
  assert.equal(await field('Trailing range').inputValue(), '300')
  assert.equal(await button('Table').getAttribute('aria-pressed'), 'true')
  assert.equal(await button('Faults').getAttribute('aria-pressed'), 'true')
  assert.equal(await page.locator('[data-tile-id="0"]').getAttribute('data-wide'), 'true')
})

test('When the focused card is deleted its next neighbour receives focus and the whole layout returns', async (t) => {
  const { page, button, grid } = await example(t)
  await button('Maximize Machines').click()
  await button('Edit layout').click()
  await page.locator('[data-tile-id="1"] [data-card-delete]').click()
  await button('Save layout').click()
  await page.locator('[data-edit-toolbar]').waitFor({ state: 'detached' })
  await page.waitForFunction(() => document.activeElement?.hasAttribute('data-maximize'))
  assert.deepEqual(await grid(), ['0', '2', '3'])
  assert.ok(await button('Maximize Runs').evaluate((el) => el === document.activeElement))
  assert.equal(await page.locator('[data-tile-id]:visible').count(), 3)
})

test('A filter-only edit previews the values that will reopen and compares them with this board', async (t) => {
  const { page, button, field } = await example(t, 'pages/live/filter-air', 320)
  await field('Trailing range').selectOption('300')
  await button('Table').click()
  await button('Faults').click()
  await button('Edit layout').click()
  const status = page.locator('[data-save-state]')
  const toggle = button('Live settings')
  const settings = page.getByRole('region', { name: 'When Live reopens' })
  assert.equal(await status.innerText(), 'Unsaved changes')
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
  await toggle.press('Enter')
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
  assert.ok(await settings.isVisible())
  const proposed = await settings.locator('dd strong').allTextContents()
  assert.deepEqual(proposed, ['Air · MC-12', 'All runs', '5 min', 'Table', 'Faults'])
  assert.deepEqual(await settings.locator('dd span:visible').allTextContents(),
    ['Was All machines', 'Was 15 min', 'Was Chart', 'Was All events'])
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  await toggle.press('Space')
  assert.ok(await settings.isHidden())
  await button('Cancel').click()
  assert.equal(await page.evaluate(() => localStorage.getItem('mission-demo-layout:Home lab')), null)
  await button('Edit layout').click()
  await button('Save layout').click()
  await page.locator('[data-edit-toolbar]').waitFor({ state: 'detached' })
  await page.reload()
  await button('Edit layout').click()
  assert.equal(await status.innerText(), 'No changes')
  await toggle.click()
  assert.deepEqual(await settings.locator('dd strong').allTextContents(), proposed)
  assert.equal(await settings.locator('dd span:visible').count(), 0)
})

test('Review explains which Live settings it preserves and respects deliberate reset to all machines/runs', async (t) => {
  const { page, button, field } = await example(t)
  await field('Trailing range').selectOption('1800')
  await button('Table').click()
  await button('Faults').click()
  await button('Review').click()
  await field('Playhead').waitFor()
  await button('Chart').click()
  await button('Edit layout').click()
  await button('Live settings').click()
  const settings = page.getByRole('region', { name: 'When Live reopens' })
  assert.deepEqual(await settings.locator('dd strong').allTextContents(),
    ['All machines', 'All runs', '30 min', 'Table', 'Faults'])
  assert.match(await settings.innerText(), /Review time/)
  assert.match(await settings.innerText(), /fresh readings/)
  await button('Save layout').click()
  await page.locator('[data-edit-toolbar]').waitFor({ state: 'detached' })
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mission-demo-layout:Home lab')))
  assert.deepEqual(Object.keys(saved).sort(), ['faults', 'range', 'revision', 'scope', 'selected', 'table', 'tiles'])
  assert.ok(saved.table && saved.faults && saved.range === 1800)

  await page.evaluate(() => {
    const key = 'mission-demo-layout:Home lab'
    const sample = JSON.parse(localStorage.getItem(key))
    localStorage.setItem(key, JSON.stringify({ ...sample, scope: 'MC-07', selected: 34 }))
  })
  await page.goto(pathToFileURL('docs/mocks/pages/review/default.html') +
    '?chrome=0&fromLive=default&liveRange=900&liveTable=0&liveFaults=0')
  await button('Edit layout').click()
  await button('Save layout').click()
  await page.locator('[data-edit-toolbar]').waitFor({ state: 'detached' })
  const cleared = await page.evaluate(() => JSON.parse(localStorage.getItem('mission-demo-layout:Home lab')))
  assert.deepEqual([cleared.scope, cleared.selected], ['', 0])
})

test('Deleting all cards disables Save layout, shows empty guidance and allows Restore all tiles', async (t) => {
  const { page, button, grid } = await example(t, 'dialogs/layout/invalid')
  assert.equal(await page.locator('[data-edit-toolbar]').count(), 1)
  assert.equal(await page.locator('[data-tile-id]').count(), 0)
  assert.ok(await button('Save layout').isDisabled())
  assert.ok(await page.locator('[data-layout-empty]').isVisible())
  await button('Restore all tiles').click()
  assert.deepEqual(await grid(), ['0', '1', '2', '3'])
  assert.ok(await button('Save layout').isEnabled())
})

test('In-place Edit layout mocks pass WCAG 2.2 AA axe checks in dark and light themes', async (t) => {
  for (const ref of ['dialogs/layout/default', 'dialogs/layout/review', 'dialogs/layout/conflict', 'dialogs/layout/invalid']) {
    for (const theme of ['dark', 'light']) {
      const { page } = await example(t, ref, 1280, theme)
      await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
      const violations = await page.evaluate(async () =>
        (await axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }))
          .violations.map((v) => [v.id, v.nodes[0]?.target, v.nodes[0]?.failureSummary])
      )
      assert.deepEqual(violations, [], `${ref} (${theme}) axe violations`)
    }
  }
})
