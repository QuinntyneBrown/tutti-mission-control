// Assemble a local-file gallery from the same records used for design review.
// Run from the repository root. --check verifies the checked-in output without writing it.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'

const load = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const {screens} = JSON.parse(load('docs/mocks/manifest.json'))
const log = 'docs/design-iterations/'
const contents = load(log + 'README.md')
const requirements = new Set()
const anchors = {}
for (const [, code, heading] of load('docs/specs/L2.md').matchAll(/^## (L2-\d{3}): (.*)$/gm)) {
  anchors[code] = (code + ' ' + heading).toLowerCase().replace(/[^a-z0-9 -]/g, '').replaceAll(' ', '-')
}
for (const [, code, section] of load('docs/specs/L2.md').matchAll(/^## (L2-\d{3}):([\s\S]*?)(?=^## L2-|$(?![\s\S]))/gm)) {
  for (const [, number] of section.matchAll(/^(\d+)\. /gm)) requirements.add(code + ' AC' + number)
}
const paths = new Map()
const names = new Set()
const views = []
const fallback = screens.map(screen => {
  assert.deepEqual(Object.keys(screen.prototype).sort(), [...screen.states].sort(), screen.id + ' has unmapped states')
  const links = screen.states.map(state => {
    const file = screen.kind + 's/' + screen.id + '/' + state + '.html'
    const title = screen.prototype[state]
    assert.ok(title && !names.has(title), 'Missing or duplicate state name in ' + file)
    assert.ok(!paths.has(file) && existsSync('docs/mocks/' + file), 'Missing or duplicate mock ' + file)
    names.add(title)
    paths.set(file, views.length)
    views.push({screen: screen.id, key: screen.id + '/' + state, title, file})
    return '        <li><a data-view-link href="' + escape(file) + '">' + escape(title) + '</a></li>'
  })
  return ['    <details>', '      <summary>' + escape(screen.title) + ' (' + links.length + ')</summary>',
    '      <ul>', ...links, '      </ul>', '    </details>'].join('\n')
}).join('\n')

const entries = []
const tasks = new Set()
const checks = new Set()
for (const file of readdirSync(log).filter(f => /^\d+-.*\.md$/.test(f)).sort()) {
  const first = entries.length + 1
  for (const line of load(log + file).split('\n').filter(line => /^\| \d{4} /.test(line))) {
    const cells = line.slice(1, -1).split('|').map(cell => cell.trim())
    assert.equal(cells.length, 4, file + ' malformed row')
    const [id, criteria, change, example] = cells
    assert.equal(id, String(entries.length + 1).padStart(4, '0'), 'Missing or out-of-order change in ' + file)
    for (const ac of criteria.split(', ')) assert.ok(requirements.has(ac), id + ' unknown criterion ' + ac)
    const link = example.match(/\[([^\]]+)\]\(\.\.\/mocks\/([^)]+)\)/)
    assert.ok(link && paths.has(link[2]), id + ' requires a named local example')
    const task = change.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    const check = example.startsWith(link[0] + ' · ') ? example.slice(link[0].length + 3) : example.replace(link[0], link[1])
    assert.ok(task && !tasks.has(task), id + ' missing or duplicate change')
    assert.ok(check && !checks.has(example), id + ' missing or duplicate check')
    tasks.add(task)
    checks.add(example)
    entries.push({id, criteria, task, check, view: paths.get(link[2]), file})
  }
  const range = [first, entries.length].map(i => String(i).padStart(4, '0')).join('–')
  assert.ok(contents.split('\n').some(row => row.includes(range) && row.includes('](' + file + ')')), file + ' missing ' + range)
}
for (const screen of screens) {
  for (const code of screen.requirements) assert.ok(anchors[code], 'Missing requirement ' + code)
}
const data = {
  anchors,
  screens: screens.map(({id,title,requirements}) => ({id,title,requirements})),
  views,
  entries
}
const svg = load('docs/mocks/pages/live/default.html').match(/<span class="topbar__brand">([\s\S]*?)<\/span>/)?.[1]
assert.ok(svg?.includes('class="lockup"'), 'Live must supply the Tutti brand')
// Keep each state and review record on its own line in Git diffs.
const group = rows => '[\n' + rows.map(row => JSON.stringify(row)).join(',\n') + '\n]'
const json = ('{"anchors":' + JSON.stringify(data.anchors) + ',\n"screens":' + group(data.screens)
  + ',\n"views":' + group(views) + ',\n"entries":' + group(entries) + '}').replaceAll('<', '\\u003c')
const output = load('tools/design-gallery.html')
  .replace('<!-- lockup -->', () => svg)
  .replace('<!-- mock links -->', () => fallback)
  .replace('<!-- review data -->', () => json)
const target = 'docs/mocks/index.html'
if (process.argv.includes('--check')) {
  assert.ok(load(target) === output, 'Regenerate the gallery with node tools/build-design-gallery.mjs')
} else {
  writeFileSync(target, output)
}
console.log(screens.length + ' screens, ' + views.length + ' views, ' + entries.length + ' changes')
