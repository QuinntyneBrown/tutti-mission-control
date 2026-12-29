// Acceptance Test
// Traces to: L2-006 AC12, L2-011 AC5-7, L2-016 AC1-9, L2-017, L2-018
// Description: Verify the L1/L2 specs, owner journeys, detailed design, diagrams and walkthrough align with the 12-column in-place grid.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const read = (path) => readFileSync(path, 'utf8')

test('L2-006 AC12 specifies the 12-cell-wide guttered grid from 768 px with unlimited vertical rows', () => {
  const l2 = read('docs/specs/L2.md')
  const section = l2.match(/## L2-006:[\s\S]*?(?=^## L2-)/m)?.[0] ?? ''
  const ac12 = section.match(/^12\. .*/m)?.[0] ?? ''
  assert.match(ac12, /12-cell-wide|12 columns/i)
  assert.match(ac12, /768/)
  assert.match(ac12, /gutter/i)
  assert.match(ac12, /unlimited/i)
  assert.doesNotMatch(ac12, /use two columns/i)
})

test('L2-011 and L2-016 specify (x, y, w, h) placement, gutters, live populated cards and in-place inert edit mode', () => {
  const l2 = read('docs/specs/L2.md')
  const l2011 = l2.match(/## L2-011:[\s\S]*?(?=^## L2-)/m)?.[0] ?? ''
  const l2016 = l2.match(/## L2-016:[\s\S]*?(?=^## L2-)/m)?.[0] ?? ''
  assert.match(l2011, /in-place/i)
  assert.match(l2011, /gutter/i)
  assert.match(l2016, /in-place/i)
  assert.match(l2016, /inert/i)
  assert.match(l2016, /read-only/i)
  assert.match(l2016, /\(x,\s*y,\s*w,\s*h\)/)
  assert.match(l2016, /2[–-]12/)
  assert.match(l2016, /collision/i)
  assert.match(l2016, /Shift\+Arrow|arrow/i)
  assert.match(l2016, /Card settings/i)
})

test('Journeys ranks 6, 7, 27 and 30 reflect updated designs, mocks and implementation status', () => {
  const journeys = read('docs/journeys.md')
  assert.doesNotMatch(journeys, /^#/m)
  const rows = journeys.match(/^\| \d+ \|.*/gm) ?? []
  assert.equal(rows.length, 36)
  const row = (rank) => journeys.match(new RegExp(`^\\| ${rank} \\|.*`, 'm'))?.[0] ?? ''

  assert.match(row(6), /Chart and Table/i)
  assert.match(row(6), /selected reading/i)
  assert.match(row(6), /\| 100% \|/)
  assert.match(row(6), /L2-011/)

  assert.match(row(7), /card|tile/i)
  assert.match(row(7), /Card settings/i)
  assert.match(row(7), /500/)
  assert.match(row(7), /unavailable/i)
  assert.match(row(7), /12-column/i)
  assert.match(row(7), /\| 100% \|/)

  assert.match(row(27), /in-place|keyboard|resize|move/i)
  assert.match(row(27), /768/)
  assert.match(row(27), /Shift\+Arrow/)
  assert.match(row(27), /in place|in-place/i)
  assert.match(row(27), /Card settings/i)
  assert.match(row(27), /\| 100% \|/)

  assert.match(row(30), /12-column/i)
  assert.match(row(30), /in-place Edit mode/i)
  assert.match(row(30), /Edit toolbar/i)
  assert.match(row(30), /inert read-only/i)
  assert.match(row(30), /collision/i)
  assert.match(row(30), /undo\/redo/i)
  assert.match(row(30), /preserve Live filters/i)
  assert.match(row(30), /revision conflicts/i)
  assert.match(row(30), /\| 100% \|/)
})

test('Detailed design and diagrams replace the 4-enum modal layout preview with the 12-column in-place model', () => {
  const readme = read('docs/detailed-designs/telemetry/edit-layout/README.md')
  assert.match(readme, /12-column|12-cell-wide/i)
  assert.match(readme, /\(x,\s*y,\s*w,\s*h\)/)
  assert.match(readme, /inert/i)
  assert.match(readme, /CardSettingsModal/)
  assert.doesNotMatch(readme, /maps Standard, Full width, Tall and Full width \+ tall/)
  const diagrams = [...readme.matchAll(/!\[[^\]]*\]\((diagrams\/[^)]+\.png)\)/g)].map((m) => m[1])
  assert.ok(diagrams.length >= 6)
  for (const rel of diagrams) {
    const png = 'docs/detailed-designs/telemetry/edit-layout/' + rel
    const puml = png.replace(/\.png$/, '.puml')
    assert.ok(existsSync(png), 'Missing ' + png)
    assert.ok(existsSync(puml), 'Missing ' + puml)
  }
  const cls = read('docs/detailed-designs/telemetry/edit-layout/diagrams/class-structure.puml')
  assert.match(cls, /CardSettingsModal/)
  assert.match(cls, /\+x: int/)
  assert.match(cls, /\+w: int/)
})

test('Prototype walkthrough describes in-place edit mode, handles and Card settings', () => {
  const designs = read('docs/designs.md')
  const compare = designs.match(/## Compare tiles[\s\S]*?(?=^## |$(?![\s\S]))/m)?.[0] ?? ''
  assert.match(compare, /in-place|inert/i)
  assert.match(compare, /12-column|12-cell/i)
  assert.match(compare, /Card settings|Settings/i)
  assert.match(compare, /resize/i)
})
