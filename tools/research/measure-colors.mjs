// For the Factory fixture's flat, opaque sRGB fills. Measure resolved colors, not token names.
function luminance(rgb) {
  const linear = rgb.map(channel => channel / 255)
    .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722
}

export function contrast(fill, panel, opacity = 1) {
  const mixed = fill.map((value, i) => opacity * value + (1 - opacity) * panel[i])
  const a = luminance(mixed)
  const b = luminance(panel)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

export async function measureColors(page, theme) {
  const filter = page.getByLabel('Filter recent jobs')
  const initial = await filter.inputValue()
  const rows = []
  try {
    for (const value of ['', 'Failed']) {
      await filter.selectOption(value)
      const colors = await page.locator('.factory__matrix').evaluate(async matrix => {
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        await Promise.allSettled(matrix.getAnimations({ subtree: true })
          .filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished))
        const rgb = color => {
          const match = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(color)
          if (!match) throw new Error('Expected an opaque sRGB fill, received ' + color)
          return match.slice(1).map(Number)
        }
        const surface = rgb(getComputedStyle(matrix.closest('.factory__panel')).backgroundColor)
        const states = new Map()
        for (const mark of matrix.children) {
          const state = mark.dataset.status
          const style = getComputedStyle(mark)
          // The status is now a glyph on a semantic fill. Use the surface for transparent cells.
          const panel = style.backgroundColor === 'rgba(0, 0, 0, 0)' ? surface : rgb(style.backgroundColor)
          if (!states.has(state)) states.set(state, {
            state, panel, fill: rgb(style.color), opacity: Number(style.opacity)
          })
        }
        return [...states.values()]
      })
      for (const { state, fill, panel, opacity } of colors) {
        rows.push({ theme, filter: value || 'All', state, fill: fill.join(','),
          panel: panel.join(','), opacity, ratio: contrast(fill, panel, opacity).toFixed(2) })
      }
    }
  } finally {
    await filter.selectOption(initial)
  }
  console.table(rows)
}
