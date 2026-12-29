// Acceptance Test
// Traces to: L2-006 AC1, AC10–14 and AC18, L2-011 AC5–7, L2-016 AC1–9, L2-017, L2-018
// Description: Verify the extracted design system (tokens, new 12-column component pages, cleaned CSS) and all detailed designs align with the new HTML mocks and L1/L2 specs.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const read = (path) => readFileSync(path, 'utf8')

test('Design system tokens, foundations, and cleaned CSS reflect the 12-column dashboard grid', () => {
  const tokensCss = read('docs/design-system/tokens/tokens.css')
  assert.match(tokensCss, /--layout-dashboard-gutter\s*:/)
  assert.match(tokensCss, /--layout-dashboard-row-unit\s*:/)

  const tokensJson = JSON.parse(read('docs/design-system/tokens/tokens.json'))
  assert.ok(tokensJson.layout?.dashboard?.gutter, 'tokens.json missing layout.dashboard.gutter')
  assert.ok(tokensJson.layout?.dashboard?.row?.unit, 'tokens.json missing layout.dashboard.row.unit')

  const layoutHtml = read('docs/design-system/foundations/layout.html')
  assert.match(layoutHtml, /data-token="--layout-dashboard-gutter"/)
  assert.match(layoutHtml, /data-token="--layout-dashboard-row-unit"/)

  const layoutEditorCss = read('docs/design-system/assets/layout-editor.css')
  assert.doesNotMatch(layoutEditorCss, /\.layout-plan\b/)
  assert.match(layoutEditorCss, /var\(--layout-dashboard-gutter\)/)
  assert.match(layoutEditorCss, /var\(--layout-dashboard-row-unit\)/)

  const missionControlCss = read('docs/design-system/assets/mission-control.css')
  assert.doesNotMatch(missionControlCss, /\[data-placement="wide"\]/)
  assert.doesNotMatch(missionControlCss, /\[data-placement="tall"\]/)
  assert.match(missionControlCss, /var\(--layout-dashboard-gutter\)/)
  assert.match(missionControlCss, /var\(--layout-dashboard-row-unit\)/)
})

test('New 12-column component pages and layout foundation reflow cleanly with zero axe violations in both themes', async (t) => {
  const pages = [
    'docs/design-system/components/tile-grid.html',
    'docs/design-system/components/edit-toolbar.html',
    'docs/design-system/components/card-settings.html',
    'docs/design-system/foundations/layout.html',
  ]
  for (const file of pages) {
    assert.ok(existsSync(file), `Missing design system page: ${file}`)
  }

  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  const axeIssues = []
  page.on('pageerror', (err) => errors.push(err.message))

  for (const width of [320, 360, 768, 1280]) {
    await page.setViewportSize({ width, height: 840 })
    for (const theme of ['dark', 'light']) {
      for (const file of pages) {
        await page.goto(`${pathToFileURL(file).href}?theme=${theme}`)
        await page.waitForLoadState('load')
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
        assert.equal(scrollWidth, width, `${file} overflowed at ${width}px (${theme}): scrollWidth=${scrollWidth}`)
        if (width === 320 || width === 1280) {
          await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
          const violations = await page.evaluate(async () => {
            await document.fonts.ready
            const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
            const res = await axe.run(document, { runOnly: { type: 'tag', values: tags } })
            return res.violations.map(({ id, nodes }) => [id, nodes[0]?.target])
          })
          if (violations.length) axeIssues.push([file, theme, width, violations])
        }
      }
    }
  }

  assert.deepEqual(errors, [])
  assert.deepEqual(axeIssues, [])
})

test('All detailed designs, PlantUML diagrams, and L2 quotes align with specs and 12-column mocks', () => {
  const manageBoards = read('docs/detailed-designs/boards/manage-boards/README.md')
  assert.doesNotMatch(manageBoards, /\bTwo columns\b/i)
  assert.doesNotMatch(manageBoards, /\bwider column\b/i)
  assert.doesNotMatch(manageBoards, /\btyped tile sizes\b/i)
  assert.match(manageBoards, /12-cell-wide|12-column/i)
  assert.match(manageBoards, /CardSettingsModal|in-place/i)

  const configureTiles = read('docs/detailed-designs/telemetry/configure-tiles/README.md')
  assert.doesNotMatch(configureTiles, /\bApply metrics\b/)
  for (const term of ['CardSettingsModal', 'Card title', 'Column', 'Row', 'Width', 'Height', 'Delete card', 'Apply']) {
    assert.ok(configureTiles.includes(term), `configure-tiles missing term: ${term}`)
  }
  for (const puml of [
    'docs/detailed-designs/telemetry/configure-tiles/diagrams/c4-component.puml',
    'docs/detailed-designs/telemetry/configure-tiles/diagrams/class-structure.puml',
    'docs/detailed-designs/telemetry/configure-tiles/diagrams/sequence-bind-series.puml',
  ]) {
    assert.match(read(puml), /CardSettingsModal/, `${puml} missing CardSettingsModal`)
  }

  const monitorJobs = read('docs/detailed-designs/telemetry/monitor-jobs/README.md')
  assert.match(monitorJobs, /7×4/)
  assert.match(monitorJobs, /5×4/)
  assert.match(monitorJobs, /12 ?px/i)
  assert.match(monitorJobs, /in[- ]place/i)
  assert.match(monitorJobs, /CardSettingsModal/)

  const reviewRun = read('docs/detailed-designs/telemetry/review-run/README.md')
  assert.match(reviewRun, /12-column|12-cell-wide/i)
  assert.match(reviewRun, /in[- ]place/i)
  assert.match(reviewRun, /inert/i)

  const ddIndex = read('docs/detailed-designs/README.md')
  assert.match(ddIndex, /40 starting views/)

  // Verify every L2 requirement row across all detailed designs matches docs/specs/L2.md verbatim,
  // and every embedded PNG has both .png and .puml files.
  const l2Spec = read('docs/specs/L2.md')
  const specById = new Map()
  for (const m of l2Spec.matchAll(/^## (L2-\d+):[^\n]+\n(?:\*\*[^\n]+\n|\s*\n)*([^\n]+)/gm)) {
    specById.set(m[1], m[2].trim())
  }

  const subsystems = readdirSync('docs/detailed-designs', { withFileTypes: true }).filter((d) => d.isDirectory())
  let checkedFeatures = 0
  for (const sub of subsystems) {
    const subDir = join('docs/detailed-designs', sub.name)
    for (const feat of readdirSync(subDir, { withFileTypes: true }).filter((d) => d.isDirectory())) {
      const featDir = join(subDir, feat.name)
      const readmePath = join(featDir, 'README.md')
      if (!existsSync(readmePath)) continue
      checkedFeatures++
      const text = read(readmePath)
      for (const m of text.matchAll(/^\|\s*`(L2-\d+)`\s*\|\s*`(L1-\d+)`\s*\|\s*(.+?)\s*\|$/gm)) {
        const [, l2Id, , body] = m
        assert.equal(body.trim(), specById.get(l2Id), `${readmePath} ${l2Id} does not match docs/specs/L2.md`)
      }
      for (const m of text.matchAll(/!\[[^\]]*\]\((diagrams\/[^)]+\.png)\)/g)) {
        const pngPath = join(featDir, m[1])
        const pumlPath = pngPath.replace(/\.png$/, '.puml')
        assert.ok(existsSync(pngPath), `Missing PNG: ${pngPath}`)
        assert.ok(existsSync(pumlPath), `Missing PUML: ${pumlPath}`)
      }
    }
  }
  assert.ok(checkedFeatures >= 12, `Expected at least 12 feature detailed designs, found ${checkedFeatures}`)
})
