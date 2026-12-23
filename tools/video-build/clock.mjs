import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { script } from '../video-audio/speech.mjs'
import { cut, story } from './edit.mjs'

export function timeline(dir, schedule) {
  const film = script(dir)
  const { number, title, takes, sections, frames, fps, outro } = schedule
  assert.equal(number, film.number)
  assert.equal(title, film.title)
  assert.equal(fps, 30)
  assert.ok(Number.isInteger(frames) && Number.isInteger(outro) && frames > outro)
  assert.deepEqual(sections, film.parts)
  assert.equal(takes.length, film.takes.length)
  assert.equal(takes[0].f, 0)
  const shots = cut(schedule)
  const slides = takes.map(({ f, start, end, part }, i) => {
    const spoken = film.takes[i]
    const next = takes[i + 1]?.f ?? outro
    assert.equal(part, spoken.part)
    assert.ok(Number.isInteger(f) && f >= 0 && next > f)
    assert.ok(start >= f / fps && end > start && end < outro / fps)
    // A trailer shot may anticipate the end of a word. Two voices must never overlap.
    assert.ok(!i || takes[i - 1].end <= start)
    // Inspect the settled state. The short film cuts several times within a spoken cue.
    // Show the release action before the selection clears.
    const moment = story[number][i].scene === 'release' ? 0.4 : 0.88
    const display = number === '01' ? [229, 551, 796, 1127, 1250, 1648][i] : Math.round(f + (next - f) * moment)
    assert.ok(display >= f && display < next)
    return { frame: f, part, display, cue: spoken.line, title: story[number][i].title }
  })
  assert.equal(new Set(slides.map((s) => s.cue)).size, slides.length)
  return { shots, slides }
}
export const escapeHtml = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export const clock = (seconds) =>
  String(Math.floor(seconds / 60)) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
export const cueFields = (s, i) =>
  'id="shot-' +
  (i + 1) +
  '" data-part="' +
  s.part +
  '" data-frame="' +
  s.frame +
  '" data-display="' +
  s.display +
  '" data-cue="' +
  escapeHtml(s.cue) +
  '"'

export function checkDeck(dir, slides) {
  const html = readFileSync(join(dir, 'slides.html'), 'utf8')
  assert.equal((html.match(/<section /g) ?? []).length, slides.length)
  let offset = 0
  slides.forEach((s, i) => {
    const at = html.indexOf(cueFields(s, i), offset)
    assert.ok(at >= offset, 'Check slide ' + (i + 1) + ' of ' + dir)
    offset = at + 1
  })
  assert.doesNotMatch(html, /<track\b/i)
}
