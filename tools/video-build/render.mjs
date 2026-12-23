import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { join, resolve, basename } from 'node:path'
import { parseArgs } from 'node:util'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { loadImage } from '@napi-rs/canvas'
import { canvas, g, swipe, local, clamp } from './paint.mjs'
import { pictures } from './edit.mjs'
import { timeline, checkDeck } from './clock.mjs'
import { studio, plateFor } from './studio.mjs'
import { captures } from './captures.mjs'
import { priorities } from './priorities.mjs'
import { time } from './time.mjs'
import { jobs } from './jobs.mjs'
import { capacityScenes } from './capacity.mjs'
import { analysis } from './analysis.mjs'
import { researchScenes } from './study.mjs'
import { owner } from './owner.mjs'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    'no-captions': { type: 'boolean' },
    'slides-only': { type: 'boolean' },
    check: { type: 'boolean' },
    proofs: { type: 'string' },
    frames: { type: 'string' },
    output: { type: 'string' },
    crf: { type: 'string', default: '17' },
    threads: { type: 'string', default: '5' }
  }
})
const dir = resolve(positionals[0])
const slug = basename(dir)
const number = slug.slice(0, 2)
const cache = resolve(dir, '../.cache'),
  scratch = join(cache, number)
const cached = join(scratch, 'timing.json')
const schedule = JSON.parse(readFileSync(existsSync(cached) ? cached : join(dir, 'timing.json')))
if (schedule.number !== number || schedule.fps !== 30) throw Error('Wrong clock')
const { shots, slides } = timeline(dir, schedule)
if (existsSync(join(dir, 'slides.html'))) checkDeck(dir, slides)
const draw = {
  ...studio,
  ...captures,
  ...priorities,
  ...time,
  ...jobs,
  ...capacityScenes,
  ...analysis,
  ...researchScenes,
  ...owner
}
const demo = values['slides-only'] || values.frames
if (values.proofs && !demo) throw Error('Use proofs for stills only')
const images = {}
const loaded = new Map()
const scenes = shots.map((shot, index) => {
  const start = shot.frame
  const take = schedule.takes.findLast((t) => t.f <= start)
  if (!draw[shot.scene]) throw Error('Missing drawing ' + shot.scene)
  const span = (shot.end - shot.frame) / 30
  return {
    ...shot,
    index,
    number,
    span,
    section: schedule.sections[take.part],
    name: shot.title,
    title: schedule.title,
    images
  }
})
const wanted = new Set(scenes.flatMap((s) => s.pictures))
for (const id of wanted) {
  const file = resolve(dir, '../../research/mission-control', pictures[id].image)
  if (!existsSync(file)) throw Error('Missing image ' + id)
  if (!values.check) images[id] = await loadImage(file)
}
async function shotAt(index, frame) {
  const base = scenes[index]
  const localFrame = Math.max(0, Math.min(base.end - base.frame - 1, frame - base.frame))
  const t = localFrame / 30
  const v = { ...base, t, p: clamp(t / base.span), localFrame }
  const plate = plateFor(v)
  if (plate) {
    let [type, f] = plate
    if (values.proofs) f = Math.round(f / 75) * 75
    const path = join(values.proofs || join(cache, 'plates'), type, String(f).padStart(4, '0') + '.jpg')
    if (!existsSync(path)) throw Error('Missing Blender frame ' + path)
    if (!loaded.has(path)) loaded.set(path, await loadImage(path))
    v.plate = loaded.get(path)
    if (loaded.size > 4) loaded.delete(loaded.keys().next().value)
  }
  return () => local(() => draw[v.scene](v))
}
async function paint(frame) {
  if (!Number.isInteger(frame) || frame < 0 || frame >= schedule.frames) throw Error('Frame outside schedule')
  g.resetTransform()
  g.imageSmoothingEnabled = true
  g.imageSmoothingQuality = 'high'
  const i = scenes.findLastIndex((s) => s.frame <= frame)
  const near = i > 0 && frame - scenes[i].frame < 6 ? i : i + 1
  const distance = frame - (scenes[near]?.frame ?? Infinity)
  const limit = number === '01' ? 4 : 6
  const clean = number === '01' && [2, 3, 14, 16].includes(near)
  if (!clean && distance >= -limit && distance < limit) {
    const q = (distance + limit) / (limit * 2)
    const old = await shotAt(near - 1, frame),
      next = await shotAt(near, frame)
    old()
    swipe(q, near % 3 === 0 ? -1 : 1, next, number === '01' ? 111 : 158)
  } else (await shotAt(i, frame))()
}
function previewFrames() {
  if (values.frames) return values.frames.split(',').map(Number)
  return [
    ...new Set(
      scenes.flatMap((shot) => {
        const positions =
          shot.pictures.length > 1 && shot.scene !== 'mosaic'
            ? shot.pictures.flatMap((_, i) => [0.21, 0.78].map((k) => (i + k) / shot.pictures.length))
            : [0.25, 0.77]
        return positions.map((p) => Math.floor(shot.frame + (shot.end - shot.frame) * p))
      })
    )
  ].sort((a, b) => a - b)
}
async function previews() {
  const path = join(scratch, 'stills')
  mkdirSync(path, { recursive: true })
  for (const f of previewFrames()) {
    await paint(f)
    writeFileSync(join(path, String(f).padStart(5, '0') + '.png'), await canvas.encode('png'))
  }
  console.log('Stills', number, path)
}
async function encode() {
  const final = resolve(values.output || join(dir, slug + '.mp4'))
  const partial = join(scratch, 'master.tmp.mp4')
  const encoder = spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pixel_format',
      'rgba',
      '-video_size',
      '1920x1080',
      '-framerate',
      '30',
      '-i',
      'pipe:0',
      '-i',
      join(scratch, 'mix.wav'),
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-vf',
      'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-threads',
      values.threads,
      '-crf',
      values.crf,
      '-g',
      '60',
      '-c:a',
      'aac',
      '-b:a',
      '224k',
      '-metadata',
      'title=' + schedule.title,
      '-metadata',
      'artist=Tutti Mission Control',
      '-metadata',
      'album=Still two',
      '-movflags',
      '+faststart',
      partial
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] }
  )
  const finish = once(encoder, 'close')
  let problem
  encoder.stdin.on('error', (error) => {
    problem = error
  })
  try {
    const now = Date.now()
    for (let f = 0; f < schedule.frames; f++) {
      if (problem) throw problem
      await paint(f)
      if (!encoder.stdin.write(Buffer.from(canvas.data()))) await once(encoder.stdin, 'drain')
      if ((f + 1) % 120 === 0) {
        global.gc?.()
        const rate = ((f + 1) * 1000) / (Date.now() - now)
        console.log(
          number,
          f + 1,
          schedule.frames,
          rate.toFixed(1) + ' fps',
          Math.round(process.memoryUsage().rss / 1048576) + ' MiB'
        )
      }
    }
  } catch (error) {
    encoder.stdin.destroy()
    encoder.kill('SIGTERM')
    throw error
  }
  encoder.stdin.end()
  const [code] = await finish
  if (code !== 0 || problem) throw problem || Error('FFmpeg exited with ' + code)
  renameSync(partial, final)
  console.log('Wrote', final)
}
if (values.check) {
  console.table(scenes.map(({ scene, name, frame, end }) => ({ scene, name, frame, end })))
} else if (demo) await previews()
else await encode()
