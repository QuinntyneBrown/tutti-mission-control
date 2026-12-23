// Combine the episodes for a local video app without recompressing any picture.
import { mkdtempSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'
import assert from 'node:assert/strict'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { 'use-mixes': { type: 'boolean' }, check: { type: 'boolean' } }
})
const base = resolve('docs/videos')
const output = positionals[0]
if (positionals.length !== 1 || !output.endsWith('.mp4')) throw Error('Supply a destination MP4 path.')
const quote = (path) => "file '" + path.replaceAll("'", "'\\''") + "'"
const cuts = ['ffconcat version 1.0']
const chapters = [';FFMETADATA1', 'title=Still two • Mission Control findings', 'artist=Tutti Mission Control']
const films = readdirSync(base)
  .filter((s) => /^\d\d-[a-z-]+$/.test(s))
  .sort()
assert.equal(films.length, 9)
const sources = [],
  filters = [],
  labels = [],
  marks = []
let total = 0
function probe(path) {
  return JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_chapters', '-of', 'json', path])
  )
}
for (const [i, slug] of films.entries()) {
  const folder = join(base, slug),
    movie = join(folder, slug + '.mp4')
  const { number, title, frames, fps } = JSON.parse(readFileSync(join(folder, 'timing.json')))
  assert.equal(fps, 30)
  assert.equal(number, slug.slice(0, 2))
  const [v, a] = probe(movie).streams
  assert.deepEqual(
    [v.codec_name, v.avg_frame_rate, v.time_base, Number(v.nb_frames)],
    ['h264', '30/1', '1/15360', frames]
  )
  assert.deepEqual([a.codec_name, a.sample_rate, a.channels], ['aac', '48000', 2])
  const sound = values['use-mixes'] ? join(base, '.cache', number, 'mix.wav') : movie
  if (values['use-mixes']) {
    const track = probe(sound).streams[0]
    assert.deepEqual([track.sample_rate, track.channels, Number(track.duration_ts)], ['48000', 2, frames * 1600])
  }
  cuts.push(quote(movie), 'duration ' + (frames / fps).toFixed(6))
  // Each 30 fps frame spans 1600 samples. Drop the AAC padding at each boundary.
  sources.push('-i', sound)
  const label = '[part' + i + ']'
  labels.push(label)
  filters.push('[' + (i + 1) + ':a:0]atrim=end_sample=' + frames * 1600 + ',asetpts=PTS-STARTPTS' + label)
  const stop = total + frames
  const caption = number + ' · ' + title + (i === 0 ? ' (TL;DR)' : '')
  marks.push({ caption, start: total, stop })
  chapters.push('[CHAPTER]', 'TIMEBASE=1/30', 'START=' + total, 'END=' + stop, 'title=' + caption)
  total = stop
}
filters.push(labels.join('') + 'concat=n=' + films.length + ':v=0:a=1[mix]')
function assemble() {
  const tmp = mkdtempSync(join(tmpdir(), 'tutti-program-'))
  try {
    const list = (name, lines) => {
      const path = join(tmp, name)
      writeFileSync(path, lines.join('\n') + '\n')
      return path
    }
    const metadata = String(films.length + 1)
    // Retain input timestamps to prevent AAC priming from delaying the first picture.
    execFileSync(
      'ffmpeg',
      [
        '-nostdin',
        '-v',
        'error',
        '-n',
        '-copyts',
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        list('picture.ffconcat', cuts),
        ...sources,
        '-f',
        'ffmetadata',
        '-i',
        list('marks.txt', chapters),
        '-filter_complex',
        filters.join(';'),
        '-map',
        '0:v:0',
        '-map',
        '[mix]',
        '-map_metadata',
        metadata,
        '-map_chapters',
        metadata,
        '-c:v',
        'copy',
        '-c:a',
        'aac',
        '-b:a',
        '224k',
        '-movflags',
        '+faststart',
        output
      ],
      { stdio: 'inherit' }
    )
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
}
if (!values.check) assemble()
const data = probe(output)
const types = (kind) => data.streams.filter((s) => s.codec_type === kind)
assert.equal(types('subtitle').length, 0)
for (const kind of ['audio', 'video']) {
  const tracks = types(kind)
  assert.equal(tracks.length, 1)
  assert.equal(Number(tracks[0].start_time), 0)
  assert.ok(Math.abs(Number(tracks[0].duration) - total / 30) < 0.001)
}
assert.equal(Number(types('video')[0].nb_frames), total)
assert.equal(data.chapters.length, films.length)
for (const [i, ch] of data.chapters.entries()) {
  const mark = marks[i]
  assert.equal(ch.tags.title, mark.caption)
  assert.ok(Math.abs(ch.start_time - mark.start / 30) < 0.001)
  assert.ok(Math.abs(ch.end_time - mark.stop / 30) < 0.001)
  console.log(ch.start_time, ch.tags.title)
}
console.log(total + ' frames', total / 30 + ' seconds')
