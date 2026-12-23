// Issue 081. Check local material only. No synthesis requests or rendering in CI.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = 'docs/videos'
const audio = 'tools/video-audio/speech.mjs'
const episodes = () =>
  readdirSync(root)
    .filter((name) => /^\d\d-/.test(name))
    .sort()

test('the research film scripts are valid, ordered and can be checked offline', () => {
  assert.equal(episodes()[0], '01-still-two')
  for (const film of episodes()) {
    const dry = execFileSync(process.execPath, [audio, join(root, film), '--dry-run'], { encoding: 'utf8' })
    const { number, words, paragraphs } = JSON.parse(dry)
    assert.equal(number, film.slice(0, 2))
    assert.ok(words >= 75 && paragraphs >= 5, film)
  }
  assert.notEqual(spawnSync(process.execPath, [audio, root, '--dry-run']).status, 0)
})

test('the viewing order covers all eight research questions plus the short film', () => {
  const guide = readFileSync(join(root, 'README.md'), 'utf8')
  assert.equal(episodes().length, 9)
  for (const [index, film] of episodes().entries()) {
    assert.equal(Number(film.slice(0, 2)), index + 1)
    assert.ok(guide.includes('](' + film + '/script.md)'))
  }
})

test('pronunciations change narration while the visual names stay intact', async () => {
  const { script, spoken } = await import('../tools/video-audio/speech.mjs')
  assert.equal(spoken('Tutti on CPU in UTC'), 'Tootie on C P U in U T C')
  assert.equal(spoken('CPU and CPUtime'), 'C P U and CPUtime')
  const { takes } = script(join(root, '01-still-two'))
  assert.match(takes[1].line, /Tutti Mission Control/)
  assert.match(takes[1].input[0], /Tootie Mission Control/)
  assert.equal(takes[0].input[2], 'Ryan')
  assert.equal(takes[3].input[2], 'af_heart')
})

test('every chapter has a linked, separate narration recording', () => {
  const guide = readFileSync(join(root, 'README.md'), 'utf8')
  for (const name of episodes()) {
    const path = name + '/' + name + '.mp3'
    const audio = readFileSync(join(root, path))
    assert.equal(audio.subarray(0, 3).toString(), 'ID3')
    assert.ok(audio.length > 1_000_000)
    assert.ok(guide.includes('](' + path + ')'))
  }
})

test('each spoken idea gets an edit and every capture has a close look in a chapter', async () => {
  const { script } = await import('../tools/video-audio/speech.mjs')
  const { pictures, story, cut } = await import('../tools/video-build/edit.mjs')
  const detail = new Set()
  for (const name of episodes()) {
    const { number, takes } = script(join(root, name))
    const cues = story[number]
    assert.equal(cues.length, takes.length, name)
    for (const cue of cues) {
      assert.ok(cue.title.length && cue.scene.length)
      for (const id of cue.pictures) {
        assert.ok(pictures[id], id)
        if (number !== '01' && cue.scene !== 'mosaic') detail.add(id)
      }
    }
  }
  assert.equal(Object.keys(pictures).length, 48)
  assert.deepEqual(detail, new Set(Object.keys(pictures)))
  const spot = cut({
    number: '01',
    frames: 1800,
    outro: 1671,
    takes: [0, 257, 579, 900, 1157, 1543].map((f) => ({ f }))
  })
  assert.deepEqual(
    spot.map((shot) => shot.frame),
    [0, 84, 131, 199, 257, 415, 515, 579, 643, 739, 836, 900, 964, 1013, 1157, 1286, 1414, 1543, 1671]
  )
  assert.equal(spot.at(-1).end, 1800)
  for (const [i, shot] of spot.entries()) {
    assert.ok(shot.frame < shot.end)
    if (i) assert.equal(spot[i - 1].end, shot.frame)
  }
})

test('the release clock accounts for every spoken paragraph, display frame and cue', async () => {
  const { timeline } = await import('../tools/video-build/clock.mjs')
  const { script } = await import('../tools/video-audio/speech.mjs')
  let frames = 0
  const records = []
  for (const name of episodes()) {
    const dir = join(root, name)
    const timing = JSON.parse(readFileSync(join(dir, 'timing.json')))
    const { takes } = script(dir)
    const result = timeline(dir, timing)
    assert.equal(result.slides.length, takes.length)
    for (const [i, slide] of result.slides.entries()) {
      assert.equal(slide.part, takes[i].part)
      assert.equal(slide.cue, takes[i].line)
      assert.equal(slide.frame, timing.takes[i].f)
      assert.ok(slide.display < timing.frames)
    }
    assert.equal(result.shots.at(-1).end, timing.frames)
    frames += timing.frames
    records.push({ dir, timing })
  }
  assert.equal(frames, 18 * 60 * 30)
  const { dir, timing } = records[0]
  assert.throws(() => timeline(dir, { ...timing, fps: 24 }))
  assert.throws(() => timeline(dir, { ...timing, takes: timing.takes.slice(0, 2) }))
  const bad = structuredClone(timing)
  bad.takes[1].start = 0
  assert.throws(() => timeline(dir, bad))
})
