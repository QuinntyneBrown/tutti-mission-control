// Issue 081. Check local material only. No synthesis requests or rendering in CI.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

const root = 'docs/videos'
const audio = 'tools/video-audio/speech.mjs'
const episodes = () => readdirSync(root).filter(name => /^\d\d-/.test(name)).sort()

test('the research film scripts are valid, ordered and can be checked offline', () => {
  assert.equal(episodes()[0], '01-still-two')
  for (const film of episodes()) {
    const dry = execFileSync(process.execPath, [audio, join(root, film), '--dry-run'], { encoding: 'utf8' })
    const {number, words, paragraphs} = JSON.parse(dry)
    assert.equal(number, film.slice(0, 2))
    assert.ok(words >= 75 && paragraphs >= 5, film)
  }
  assert.notEqual(spawnSync(process.execPath, [audio, root, '--dry-run']).status, 0)
})
