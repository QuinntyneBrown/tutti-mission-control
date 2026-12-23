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
        const mark = document.querySelector('.factory__matrix > span')
        const axis = document.querySelector('.console__axis')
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
  }
  await toggle.click()
  await page.locator('.app[data-theme="dark"]').waitFor()
  await page.setViewportSize(viewport)
}
