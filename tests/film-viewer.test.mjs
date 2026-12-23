// Issue 081. Exercise the released viewer without installing the optional graphics library.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { openSync, closeSync, readSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { timeline, checkDeck } from '../tools/video-build/clock.mjs'
import { program, deck, playlist, outline } from '../tools/video-build/guide.mjs'

const root = 'docs/videos'
const films = program()
const read = (file) => readFileSync(file, 'utf8')
function header(file) {
  const f = openSync(file, 'r')
  const buffer = Buffer.alloc(12)
  try {
    assert.equal(readSync(f, buffer, 0, buffer.length, 0), 12)
  } finally {
    closeSync(f)
  }
  return buffer
}

test('the local playlist has a working path to every published episode', () => {
  const index = read(join(root, 'index.html'))
  assert.equal(index, playlist(films))
  assert.doesNotMatch(index, /<track\b|<script\b[^>]*https?:/i)
  assert.equal(films.length, 9)
  const guide = read(join(root, 'README.md'))
  for (const { slug } of films) {
    assert.ok(index.includes(slug + '/' + slug + '.mp4'))
    assert.ok(guide.includes('](' + slug + '/' + slug + '.mp4)'))
    assert.ok(guide.includes('](' + slug + '/README.md)'))
  }
})
test('each deck follows the narration, reveals the evidence and has a matching film and poster', () => {
  for (const film of films) {
    const { slug, schedule, dir } = film
    const mp4 = join(dir, slug + '.mp4')
    const size = statSync(mp4).size
    assert.ok(size > 1_000_000 && size < 100 * 1024 ** 2, slug)
    assert.equal(header(mp4).toString('ascii', 4, 8), 'ftyp')
    assert.equal(header(join(dir, 'poster.jpg')).readUInt16BE(), 0xffd8)
    const result = timeline(dir, schedule)
    checkDeck(dir, result.slides)
    assert.equal(read(join(dir, 'slides.html')), deck(film))
    assert.equal(read(join(dir, 'README.md')), outline(film))
    assert.ok(deck(film).includes('src="' + slug + '.mp4"'))
    assert.ok(deck(film).includes('href="../assets/slides.css"'))
    assert.ok(deck(film).includes('src="../assets/slides.js"'))
  }
})

test('every study capture has its own link into the exact illustrated scene', async () => {
  const { references } = await import('../tools/video-build/references.mjs')
  const { pictures } = await import('../tools/video-build/edit.mjs')
  const refs = films.flatMap(references)
  const index = read(join(root, 'index.html'))
  assert.equal(refs.length, 48)
  assert.deepEqual(new Set(refs.map((x) => x.id)), new Set(Object.keys(pictures)))
  for (const { slug, frame, slide, id } of refs) {
    const film = films.find((f) => f.slug === slug)
    assert.ok(frame >= film.slides[slide].frame)
    assert.ok(frame < (film.slides[slide + 1]?.frame ?? film.schedule.outro))
    assert.ok(index.includes('href="' + slug + '/slides.html?capture=' + id + '"'))
    const html = read(join(film.dir, 'slides.html'))
    assert.ok(html.includes('data-capture="' + id + '" data-at="' + frame + '"'))
    assert.ok(html.includes('href="../../research/mission-control/' + pictures[id].image + '"'))
  }
})
