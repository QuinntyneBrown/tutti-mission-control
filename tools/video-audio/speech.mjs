// Narration for the research films. Network access requires --synthesize.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve, basename, join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { execFileSync } from 'node:child_process'

const lexicon = JSON.parse(readFileSync(new URL('pronunciations.json', import.meta.url)))
export const spoken = text => Object.entries(lexicon).reduce((t, [term, sound]) =>
  t.replaceAll(new RegExp('\\b' + term + '\\b', 'g'), sound), text)

export function script(dir) {
  const [heading, ...blocks] = readFileSync(join(dir, 'script.md'), 'utf8').trim().split(/\r?\n\s*\r?\n/)
  const [,number,title] = heading.match(/^# (\d{2}) · (.+)$/) ?? []
  if (!number || !basename(dir).startsWith(number + '-')) throw Error('Film heading must match folder')
  const parts = []
  const takes = []
  for (const block of blocks) {
    if (/^## .+$/.test(block)) {
      if (parts.length && takes.at(-1)?.part !== parts.length - 1) throw Error('Empty part')
      parts.push(block.slice(3))
      continue
    }
    if (!parts.length) throw Error('Add a part before the first line')
    const [,voice = 'Analyst', line] = block.match(/^(?:\*\*(Host|Analyst):\*\* )?([^#<>|*\x60[\]\r\n]+)$/) ?? []
    if (!line || /https?:|^[-+]/.test(line)) throw Error('Invalid speech block ' + block)
    const text = spoken(line)
    const input = voice === 'Host'
      ? [text, 'English', 'Ryan', takes.length === 0
        ? 'Low, warm, clear American baritone. A confident sports documentary voice, with a measured build. Pause before the final two words, then deliver them quietly.'
        : 'Low, warm, clear American baritone. A confident sports documentary voice, with a measured build. Conversational and focused. Keep the pacing tight, then land the final phrase. No music.', '1.7B']
      : [text, 0.97, 'af_heart']
    const name = createHash('sha256').update(JSON.stringify(input)).digest('hex').slice(0,20) + '.wav'
    takes.push({ part: parts.length - 1, voice, line, input, name })
  }
  if (!takes.length || takes.at(-1).part !== parts.length - 1) throw Error('Missing narration')
  return { number, title, parts, takes }
}

async function get(url, init = {}) {
  const response = await fetch(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(180000) })
  if (!response.ok) throw Error('Hugging Face returned ' + response.status)
  return response
}

async function render(take) {
  const host = take.voice === 'Host'
  const site = host ? 'https://qwen-qwen3-tts.hf.space' : 'https://nymbo-kokoro-tts.hf.space'
  const endpoint = site + '/gradio_api/call/' + (host ? 'generate_custom_voice' : 'generate_speech')
  const response = await get(endpoint, {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ data: take.input })
  })
  const { event_id } = await response.json()
  if (!/^[0-9a-f]+$/.test(event_id)) throw Error('No synthesis ticket')
  const events = await (await get(endpoint + '/' + event_id)).text()
  const complete = events.match(/event: complete\r?\ndata: (.+)/)
  if (!complete) throw Error('Speech request did not complete. Check the Space status and quota.')
  const result = JSON.parse(complete[1])
  const url = result[0]?.url
  if (!url?.startsWith(site + '/gradio_api/')) throw Error('Unexpected speech result')
  if (host) {
    const bytes = Buffer.from(await (await get(url)).arrayBuffer())
    if (bytes.subarray(0,4).toString() !== 'RIFF') throw Error('Expected WAVE')
    return bytes
  }
  const playlist = await (await get(url)).text()
  if (!playlist.includes('#EXT-X-ENDLIST')) throw Error('Stream incomplete')
  const chunks = []
  for (const file of playlist.split(/\r?\n/).filter(s => s && !s.startsWith('#'))) {
    if (!/^[a-zA-Z0-9-]+\.aac$/.test(file)) throw Error('Unexpected playlist entry')
    chunks.push(Buffer.from(await (await get(new URL(file, url))).arrayBuffer()))
  }
  if (!chunks.length) throw Error('Empty audio stream')
  return execFileSync('ffmpeg', ['-v', 'error', '-f','aac','-i','pipe:0','-ac','1','-ar','24000',
    '-c:a','pcm_s16le','-f','wav','pipe:1'], { input: Buffer.concat(chunks), maxBuffer: 16 * 1024 ** 2 })
}

async function main([dir, mode]) {
  if (!dir || !['--dry-run','--synthesize'].includes(mode)) {
    throw Error('Use node tools/video-audio/speech.mjs docs/videos/NN-title --dry-run or --synthesize')
  }
  const film = script(dir)
  const words = film.takes.reduce((n, take) => n + take.line.split(/\s+/).length, 0)
  console.log(JSON.stringify({ number: film.number, paragraphs: film.takes.length, words, estimatedSeconds: Math.round(words / 2.55) }))
  if (mode === '--dry-run') return
  const cache = resolve(dir, '../.cache/voice')
  mkdirSync(cache, { recursive: true })
  for (const [index, take] of film.takes.entries()) {
    const path = join(cache, take.name)
    if (existsSync(path)) continue
    const wav = await render(take)
    if (wav.length < 24000) throw Error('Truncated take ' + (index + 1))
    writeFileSync(path, wav)
    console.log('Recorded', film.number, index + 1, take.voice, take.name)
    await wait(1200)
  }
  writeFileSync(join(cache, film.number + '.json'), JSON.stringify(film, null, 2))
}

if (import.meta.main) await main(process.argv.slice(2))
