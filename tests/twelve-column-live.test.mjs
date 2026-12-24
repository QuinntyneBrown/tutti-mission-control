// Acceptance Test
// Traces to: L2-006 AC1, AC12, AC14 and AC18, L2-011 AC5-6, L2-016 AC3, AC5 and AC8
// Description: Verify Live, Review and layout-feedback HTML mocks render the 12-column guttered elevated card grid across themes and viewports.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'

let browser
before(async () => { browser = await chromium.launch() })
after(async () => { await browser?.close() })

async function openMock(t, ref, width = 1280, theme = 'dark') {
  const page = await browser.newPage({ viewport: { width, height: 840 }, reducedMotion: 'reduce' })
  const errors = []
  page.setDefaultTimeout(4000)
  page.on('pageerror', (e) => errors.push(e.message))
  t.after(async () => { await page.close(); assert.deepEqual(errors, []) })
  await page.goto(pathToFileURL('docs/mocks/' + ref + '.html') + '?chrome=0&theme=' + theme)
  return page
}

test('Live and Review default mocks render a 12-column guttered card grid from 768 px and 1 column below', async (t) => {
  for (const ref of ['pages/live/default', 'pages/review/default', 'notifications/layout-feedback/success']) {
    const page = await openMock(t, ref, 1280, 'dark')
    assert.equal(await page.locator('.tile-grid-stage > .tile-grid[data-grid]').count(), 1, ref)
    const desktop = await page.locator('.tile-grid').evaluate((el) => {
      const style = getComputedStyle(el)
      return {
        columns: style.gridTemplateColumns.split(' ').length,
        gap: parseFloat(style.columnGap),
        rowGap: parseFloat(style.rowGap),
      }
    })
    assert.equal(desktop.columns, 12, ref + ' should have 12 columns at 1280px')
    assert.equal(desktop.gap, 12, ref + ' should have 12px column gutter')
    assert.equal(desktop.rowGap, 12, ref + ' should have 12px row gutter')

    const tiles = await page.locator('.tile-grid__cell').evaluateAll((cells) =>
      cells.map((el) => ({
        tile: JSON.parse(el.dataset.tile),
        colStart: el.style.getPropertyValue('--col-start').trim(),
        colSpan: el.style.getPropertyValue('--col-span').trim(),
        rowStart: el.style.getPropertyValue('--row-start').trim(),
        rowSpan: el.style.getPropertyValue('--row-span').trim(),
        bg: getComputedStyle(el).backgroundColor,
        radius: parseFloat(getComputedStyle(el).borderTopLeftRadius),
        shadow: getComputedStyle(el).boxShadow,
      }))
    )
    assert.deepEqual(
      tiles.map(({ tile }) => [tile.kind, tile.x, tile.y, tile.w, tile.h]),
      [
        ['Job counts', 0, 0, 7, 4],
        ['Machines', 7, 0, 5, 4],
        ['Runs', 0, 4, 7, 4],
        ['Events', 7, 4, 5, 4],
      ],
      ref + ' default 12-column geometry'
    )
    assert.equal(tiles[0].colStart, '1')
    assert.equal(tiles[0].colSpan, '7')
    assert.equal(tiles[1].colStart, '8')
    assert.equal(tiles[1].colSpan, '5')
    assert.ok(tiles[0].radius >= 10, 'Elevated card border radius')
    assert.notEqual(tiles[0].shadow, 'none', 'Elevated card shadow')

    const stageBg = await page.locator('.tile-grid-stage').evaluate((el) => getComputedStyle(el).backgroundColor)
    assert.notEqual(tiles[0].bg, stageBg, 'Card surface should contrast with canvas stage in dark theme')

    for (const width of [768, 767, 360]) {
      await page.setViewportSize({ width, height: 840 })
      const cols = await page.locator('.tile-grid').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)
      assert.equal(cols, width >= 768 ? 12 : 1, `${ref} columns at ${width}px`)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `${ref} overflow at ${width}px`)
    }
  }
})

test('Tall, long, custom, single, maximized and unavailable Live mocks preserve 12-column geometry and scroll', async (t) => {
  const longPage = await openMock(t, 'pages/live/long', 1280, 'dark')
  assert.equal(await longPage.locator('.tile-grid-stage').count(), 1)
  const longScroll = await longPage.locator('.tile-grid-stage').evaluate((el) => ({
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
    count: el.querySelectorAll('.tile-grid__cell').length,
  }))
  assert.equal(longScroll.count, 8)
  assert.ok(longScroll.scrollHeight > longScroll.clientHeight, 'Long dashboard must scroll vertically')
  const graphHeight = await longPage.locator('.tile-grid__cell:not([data-focused="true"]) .job-count__graph').first().evaluate((el) => el.getBoundingClientRect().height)
  assert.ok(graphHeight <= 128, `Non-maximized chart graph height should be capped (~7.5rem), got ${graphHeight}`)

  const tallPage = await openMock(t, 'pages/live/tall', 1280, 'light')
  const firstTall = await tallPage.locator('.tile-grid__cell').first().evaluate((el) => JSON.parse(el.dataset.tile))
  assert.equal(firstTall.kind, 'Events')
  assert.equal(firstTall.h, 8)

  const maxPage = await openMock(t, 'pages/live/maximized', 1280, 'dark')
  assert.equal(await maxPage.locator('.tile-grid__cell:visible').count(), 1)
  await maxPage.keyboard.press('Escape')
  assert.equal(await maxPage.locator('.tile-grid__cell:visible').count(), 4)

  for (const ref of ['pages/live/custom', 'pages/live/single', 'pages/live/missing-kind', 'pages/live/unavailable', 'pages/live/series-pins']) {
    const page = await openMock(t, ref, 1280, 'light')
    assert.equal(await page.locator('.tile-grid-stage > .tile-grid[data-grid]').count(), 1, ref)
    const valid = await page.locator('.tile-grid__cell').evaluateAll((cells) =>
      cells.every((el) => {
        const tile = JSON.parse(el.dataset.tile)
        return Number.isInteger(tile.x) && tile.x >= 0 && tile.x <= 11 &&
          Number.isInteger(tile.y) && tile.y >= 0 &&
          Number.isInteger(tile.w) && tile.w >= 2 && tile.w <= 12 &&
          tile.x + tile.w <= 12 &&
          Number.isInteger(tile.h) && tile.h >= 2
      })
    )
    assert.ok(valid, ref + ' should have valid (x, y, w, h) geometry')
  }
})

test('Live and Review 12-column mocks pass WCAG 2.2 AA axe checks in dark and light themes', async (t) => {
  for (const ref of ['pages/live/default', 'pages/live/long', 'pages/review/default', 'notifications/layout-feedback/success']) {
    for (const theme of ['dark', 'light']) {
      const page = await openMock(t, ref, 1280, theme)
      await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
      const violations = await page.evaluate(async () =>
        (await axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }))
          .violations.map((v) => [v.id, v.nodes[0]?.target, v.nodes[0]?.failureSummary])
      )
      assert.deepEqual(violations, [], `${ref} (${theme}) axe violations`)
    }
  }
})
