import { measureColors } from './measure-colors.mjs'

// Observations for the research report, not a conformance test or a product release gate.
export async function measureDashboard(page, view) {
  if (!await page.evaluate(() => !!window.axe)) {
    await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  }
  const viewport = page.viewportSize()
  const theme = page.locator('.app[data-theme]')
  const toggle = page.getByRole('button', { name: 'Switch theme', exact: true })
  const widths = [320, 360, 575, 576, 767, 768, 991, 992, 1199, 1200, 1280, 1440]
  for (const color of ['dark', 'light']) {
    if (await theme.getAttribute('data-theme') !== color) await toggle.click()
    await page.locator('.app[data-theme="' + color + '"]').waitFor()
    for (const width of widths) {
      const height = width < 768 ? 800 : 940
      await page.setViewportSize({ width, height })
      const result = await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        await Promise.allSettled(document.getAnimations()
          .filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished))
        const mark = document.querySelector('.factory__matrix > button')
        const axis = document.querySelector('.job-count__time')
        const failure = [...document.querySelectorAll('.dashboard__event')].find(el => el.innerText.includes('Failed'))
        const below = el => el ? Math.max(0, Math.round(el.getBoundingClientRect().bottom -
          el.closest('section').getBoundingClientRect().bottom)) : null
        const { violations } = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
        })
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          markWidth: mark?.getBoundingClientRect().width ?? null,
          axisBelowTile: below(axis),
          faultBelowTile: below(failure),
          rules: violations.map(({ id, nodes }) => ({ id, count: nodes.length, example: nodes[0].target }))
        }
      })
      console.log(JSON.stringify({ view, color, width, height, ...result }))
    }
    if (view === 'factory') await measureColors(page, color)
  }
  await toggle.click()
  await page.locator('.app[data-theme="dark"]').waitFor()
  await page.setViewportSize(viewport)
}

// Compare layouts on the same disposable snapshot. Restore the shipped grid before continuing.
export async function measureGrid(page, output) {
  const previous = page.viewportSize()
  const matrix = page.locator('.factory__matrix')
  const rows = []
  const variants = [
    { name: 'shipped' },
    { name: 'ten', columns: 10 },
    { name: 'ten-wide-gap', columns: 10, wide: true },
    { name: 'six', columns: 6, wide: true },
    { name: 'six-uncapped', columns: 6, wide: true, uncapped: true },
    { name: 'five-uncapped', columns: 5, wide: true, uncapped: true },
    { name: 'adaptive', wide: true, uncapped: true, adaptive: true }
  ]
  try {
    for (const width of [320, 360, 575]) {
      await page.setViewportSize({ width, height: 800 })
      for (const variant of variants) {
        const measurement = await matrix.evaluate(async (element, { columns, wide, uncapped, adaptive }) => {
          const fixed = columns ? 'repeat(' + columns + ', 1fr)' : ''
          element.style.gridTemplateColumns = adaptive ? 'repeat(auto-fill, minmax(44px, 1fr))' : fixed
          element.style.gap = wide ? 'var(--space-1)' : ''
          for (const cell of element.children) {
            cell.style.maxHeight = uncapped ? 'none' : ''
            cell.style.height = adaptive ? '44px' : ''
            cell.style.aspectRatio = adaptive ? 'auto' : ''
          }
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          await Promise.allSettled(element.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished))
          const boxes = Array.from(element.children, cell => cell.getBoundingClientRect())
          const rect = element.getBoundingClientRect()
          return {
            grid: rect.width, height: rect.height, gap: getComputedStyle(element).columnGap,
            smallest: Math.min(...boxes.map(box => Math.min(box.width, box.height))),
            columns: boxes.filter(box => box.top === boxes[0].top).length,
            below: Math.max(0, rect.bottom - innerHeight)
          }
        }, variant)
        rows.push({ width, variant: variant.name, ...measurement })
        if (width === 360 && variant.name === 'ten') {
          await page.screenshot({ path: output + '/factory-reflow.png', animations: 'disabled' })
        }
      }
    }
  } finally {
    await matrix.evaluate(element => {
      element.style.removeProperty('grid-template-columns')
      element.style.removeProperty('gap')
      for (const cell of element.children) {
        cell.style.removeProperty('max-height')
        cell.style.removeProperty('height')
        cell.style.removeProperty('aspect-ratio')
      }
    })
    await page.setViewportSize(previous)
    await matrix.evaluate(async element => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      await Promise.allSettled(element.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished))
    })
  }
  console.table(rows)
}
