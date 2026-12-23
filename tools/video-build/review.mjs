// Delivery check. Requires ffmpeg and ffprobe, no synthesizer or graphics dependency.
import { readFileSync, statSync, existsSync } from 'node:fs'
import { basename, join } from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { timeline, checkDeck } from './clock.mjs'

function probe(file) {
  return JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file])
  )
}
const dirs = process.argv.slice(2)
if (!dirs.length) throw Error('Pass one or more film folders.')
for (const dir of dirs) {
  const name = basename(dir)
  const schedule = JSON.parse(readFileSync(join(dir, 'timing.json')))
  const { slides } = timeline(dir, schedule)
  if (existsSync(join(dir, 'slides.html'))) checkDeck(dir, slides)
  const file = join(dir, name + '.mp4')
  const mp3 = join(dir, name + '.mp3')
  const { streams, format } = probe(file)
  assert.equal(streams.length, 2, 'The only streams should be picture and stereo sound.')
  const [v, a] = streams
  assert.equal(v.codec_name, 'h264')
  assert.deepEqual(
    [v.width, v.height, v.pix_fmt, v.color_space, v.avg_frame_rate],
    [1920, 1080, 'yuv420p', 'bt709', '30/1']
  )
  assert.deepEqual([a.codec_name, a.channels, a.sample_rate], ['aac', 2, '48000'])
  assert.equal(Number(v.nb_frames), schedule.frames)
  assert.equal(statSync(file).size, Number(format.size))
  assert.ok(statSync(file).size < 100 * 1024 ** 2)
  for (const actual of [format.duration, v.duration, a.duration, probe(mp3).format.duration]) {
    assert.ok(Math.abs(Number(actual) - schedule.frames / schedule.fps) < 0.055, 'Duration mismatch in ' + name)
  }
  const result = spawnSync(
    'ffmpeg',
    [
      '-nostdin',
      '-hide_banner',
      '-nostats',
      '-xerror',
      '-threads',
      '5',
      '-i',
      file,
      '-map',
      '0:v',
      '-map',
      '0:a',
      '-af',
      'ebur128=peak=true:framelog=verbose',
      '-f',
      'null',
      '-'
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  )
  if (result.error) throw result.error
  const log = result.stderr.toString()
  assert.equal(result.status, 0, log.slice(-700))
  const loudness = Number(log.match(/I:\s+(-?[\d.]+) LUFS/)?.[1])
  const peak = Number(log.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1])
  assert.ok(loudness >= -17 && loudness <= -14.5 && peak <= -1, 'Check audio levels in ' + name)
  console.log(
    name,
    v.nb_frames + ' frames',
    Math.round(format.size / 100000) / 10 + ' MB',
    loudness + ' LUFS',
    peak + ' dBTP'
  )
}
