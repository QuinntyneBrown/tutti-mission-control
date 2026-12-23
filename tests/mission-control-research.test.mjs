// Acceptance test for issue 060. No network access or job submission.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'

const study = 'docs/research/mission-control'

test('research workflows are finite, portable and end with a review of every branch', () => {
  const directory = study + '/workflows'
  const files = readdirSync(directory).filter(name => name.endsWith('.workflow.json'))
  assert.ok(files.includes('01-interfaces.workflow.json'))
  assert.ok(files.includes('02-charts.workflow.json'))
  for (const file of files) {
    const bytes = readFileSync(directory + '/' + file)
    assert.ok(bytes.length <= 1024 * 1024, file)
    const { format, version, definition } = JSON.parse(bytes)
    assert.equal(format, 'tutti.workflow')
    assert.equal(version, 1)
    const { cards } = definition
    assert.ok(cards.length > 1 && cards.length <= 32, file)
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
