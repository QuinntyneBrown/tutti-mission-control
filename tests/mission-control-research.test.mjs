// Acceptance test for issue 060. No network access or job submission.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'

const study = 'docs/research/mission-control'

test('research workflows are finite, portable and end with a review of every branch', () => {
  const directory = study + '/workflows'
  const files = readdirSync(directory).filter(name => name.endsWith('.workflow.json'))
  assert.ok(files.includes('01-interfaces.workflow.json'))
  assert.ok(files.includes('02-charts.workflow.json'))
  assert.ok(files.includes('03-decisions.workflow.json'))
  assert.ok(files.includes('04-validation.workflow.json'))
  const guide = readFileSync(directory + '/README.md', 'utf8')
  for (const file of files) {
    const bytes = readFileSync(directory + '/' + file)
    assert.ok(bytes.length <= 1024 * 1024, file)
    const { format, version, definition } = JSON.parse(bytes)
    assert.equal(format, 'tutti.workflow')
    assert.equal(version, 1)
    const { cards } = definition
    assert.ok(cards.length > 1 && cards.length <= 32, file)
    const independent = cards.filter(card => card.after.length === 0).length
    assert.ok(guide.includes('](' + file + ') | ' + independent + ' | ' +
      (cards.length - independent - 1) + ' | 1 |'), file + ' guide counts')
    const seen = new Set()
    const leaves = new Set()
    for (const card of cards) {
      assert.ok(Number.isInteger(card.id) && card.id > 0 && !seen.has(card.id), file)
      assert.ok(card.title.trim() && card.prompt.trim())
      assert.ok(['design', 'review'].includes(card.kind))
      assert.equal(card.pushBranch, false)
      for (const key of ['repository', 'loop', 'generation']) assert.equal(card[key], undefined)
      for (const parent of card.after) {
        assert.ok(seen.has(parent), file + ' must have earlier predecessors')
        leaves.delete(parent)
      }
      seen.add(card.id)
      leaves.add(card.id)
    }
    assert.deepEqual([...leaves], [cards.at(-1).id], file)
    assert.equal(cards.at(-1).kind, 'review')
  }
})

test('every reference screenshot has a source, a local preview and a specific alternative description', () => {
  const directory = study + '/screenshots'
  const index = readFileSync(directory + '/README.md', 'utf8')
  const files = readdirSync(directory).filter(name => name.endsWith('.png'))
  const entries = [...index.matchAll(/^\| \[!\[([^\]]+)\]\(([a-z0-9-]+\.png)\)\]\(\2\) \| (.+)$/gm)]
  for (const reference of ['dsn-now', 'estrack-station', 'noaa', 'datadog-map', 'honeycomb-histogram', 'aws-events', 'dsn-phone', 'argo-phone', 'estrack-phone', 'open-mct-phone', 'status-phone']) {
    assert.ok(files.includes(reference + '.png'), reference + ' comparison')
  }
  assert.deepEqual(entries.map(entry => entry[2]).sort(), files.sort())
  const descriptions = new Set()
  for (const [, alt, name, text] of entries) {
    assert.ok(alt.trim() && !descriptions.has(alt), name)
    descriptions.add(alt)
    assert.match(text, /\]\(https:\/\/[^)]+\)/, name)
    assert.match(text, /· (Public interface|Public demo|Local demo|Publisher figure)/, name)
    if (text.includes('Publisher figure')) assert.match(text, /\[Original figure\]\(https:\/\//, name)
    const png = readFileSync(directory + '/' + name)
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', name)
    assert.ok(png.readUInt32BE(16) > 0 && png.readUInt32BE(20) > 0, name)
  }
})

test('the Tutti comparison includes the compiled Factory, Live and Review views and a labelled mock', () => {
  const audit = readFileSync(study + '/tutti.md', 'utf8')
  for (const name of ['factory', 'factory-phone', 'live', 'review', 'factory-mock', 'factory-reflow', 'inspection-before', 'inspection-after', 'source-selected', 'source-expired', 'counts-all', 'counts-first', 'counts-second']) {
    const file = 'tutti/' + name + '.png'
    assert.ok(audit.includes('](' + file + ')'), file)
    const png = readFileSync(study + '/' + file)
    assert.equal(png.subarray(1, 4).toString(), 'PNG')
  }
})

test('the chart guide links each worked example to a local figure and a working control', () => {
  const guide = readFileSync(study + '/charts.md', 'utf8')
  const page = readFileSync(study + '/examples.html', 'utf8')
  for (const id of ['coverage', 'wait', 'peak', 'fault']) {
    assert.ok(guide.includes('](examples.html#' + id + ')'))
    assert.ok(page.includes('id="' + id + '"'))
    const file = 'figures/' + id + '.png'
    assert.ok(guide.includes('](' + file + ')'))
    assert.equal(readFileSync(study + '/' + file).subarray(1, 4).toString(), 'PNG')
  }
})

test('the research entry point connects the evidence, local exercises and repeat procedure', () => {
  const report = readFileSync(study + '/README.md', 'utf8')
  const project = readFileSync('README.md', 'utf8')
  assert.ok(project.includes('](' + study + '/README.md)'))
  for (const page of ['tutti.md', 'charts.md', 'changes.md', 'run.md', 'evaluation.md', 'index.html', 'examples.html', 'replay.html', 'screenshots/README.md', 'workflows/README.md']) {
    assert.ok(report.includes('](' + page + ')'), page)
  }
  const count = ['screenshots', 'tutti'].reduce((sum, folder) =>
    sum + readdirSync(study + '/' + folder).filter(name => name.endsWith('.png')).length, 0)
  assert.ok(report.includes(count + ' captures'))
})

test('the public figure list only includes attributed images and stays offline by default', async () => {
  const { publisherFigures } = await import('../tools/research/capture-figures.mjs')
  const index = readFileSync(study + '/screenshots/README.md', 'utf8')
  const figures = publisherFigures(index)
  assert.equal(figures.size, index.split('· Publisher figure ·').length - 1)
  assert.ok(figures.has('buildkite-detail.png'))
  assert.ok(!figures.has('dsn-now.png'))
  assert.ok(!figures.has('factory.png'))
  for (const [file, url] of figures) {
    assert.match(file, /^[a-z0-9-]+\.png$/)
    assert.equal(new URL(url).protocol, 'https:')
  }
})

test('the study links to local files and the referenced sections exist', () => {
  const docs = readdirSync(study, { recursive: true })
    .filter(path => path.endsWith('.md')).map(path => join(study, path))
  docs.push('docs/issues/060-mission-control-research.md')
  for (const page of docs) {
    const content = readFileSync(page, 'utf8')
    for (const [, url] of content.matchAll(/\]\(([^)]+)\)/g)) {
      if (url.startsWith('https://')) continue
      const [path, anchor] = url.split('#')
      const file = path ? join(dirname(page), decodeURIComponent(path)) : page
      assert.ok(existsSync(file), page + ' → ' + url)
      if (!anchor) continue
      const target = readFileSync(file, 'utf8')
      if (file.endsWith('.html')) {
        assert.ok(target.includes('id="' + anchor + '"'), url)
      } else if (file.endsWith('.md')) {
        const headings = [...target.matchAll(/^#+ (.+)$/gm)].map(([, title]) =>
          title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-'))
        assert.ok(headings.includes(anchor), page + ' → ' + url)
      }
    }
  }
})
