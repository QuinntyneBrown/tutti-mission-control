// Build the offline players and their reading guides from the release clocks and edit.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { finder, references } from './references.mjs'
import { briefs } from './briefs.mjs'
import { timeline, checkDeck, escapeHtml as esc, cueFields, clock } from './clock.mjs'
import { pictures, story } from './edit.mjs'

const root = fileURLToPath(new URL('../../docs/videos/', import.meta.url))
const evidence = '../../research/mission-control/'
const pad = (n) => String(n).padStart(2, '0')
const rounded = (frames) => clock(Math.round(frames / 30))
const label = (film) => (film.number === '01' ? 'TL;DR' : 'Film ' + film.number)

export function program(add = []) {
  return readdirSync(root)
    .filter((s) => /^\d\d-/.test(s))
    .sort()
    .filter((s) => add.includes(s.slice(0, 2)) || existsSync(join(root, s, 'slides.html')))
    .map((slug) => {
      const dir = join(root, slug)
      const schedule = JSON.parse(readFileSync(join(dir, 'timing.json')))
      const { number, title } = schedule
      const { shots, slides } = timeline(dir, schedule)
      return {
        slug,
        dir,
        schedule,
        number,
        title,
        shots,
        slides,
        brief: briefs[number],
        duration: rounded(schedule.frames)
      }
    })
}
function head(prefix, title) {
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} · Tutti Mission Control</title>
  <link rel="stylesheet" href="${prefix}assets/slides.css">
  <script defer src="${prefix}assets/slides.js"></script>
</head>`
}
function top(prefix, label, destination) {
  return `<header class="theater__bar">
    <a class="theater__brand" href="${prefix}index.html" aria-label="Tutti Mission Control film library">
      <svg width="36" height="36" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="5"/>
        <g class="theater__nodes">
          <circle cx="32" cy="12" r="7.5"/><circle cx="51.02" cy="25.82" r="7.5"/>
          <circle cx="43.76" cy="48.18" r="7.5"/><circle cx="20.24" cy="48.18" r="7.5"/>
          <circle cx="12.98" cy="25.82" r="7.5"/>
        </g>
      </svg>
      <span>Tutti Mission Control</span>
    </a>
    <a class="theater__link" href="${destination}">${label}<span aria-hidden="true"> ↗</span></a>
  </header>`
}
function player(film, path) {
  return `<video class="stage__film" controls playsinline preload="metadata" width="1920" height="1080" aria-label="${esc(film.title)}" poster="${path}poster.jpg" src="${path}${film.slug}.mp4">
        <a href="${path}${film.slug}.mp4">Open the film</a>
      </video>
      <p role="status" class="stage__error" hidden></p>`
}
function note(film, path) {
  return `<nav class="stage__links" aria-label="Companion material">${
    path
      ? `
        <a class="stage__first" href="${path}slides.html">Explore scenes</a>
        <a class="stage__find" href="#find">Find screenshot</a>`
      : ''
  }
        <a class="stage__download" href="${path}${film.slug}.mp4" download>Save film</a>
        <a class="stage__voice" href="${path}${film.slug}.mp3">Voice only</a>
        <a class="stage__read" href="${path}script.md">Transcript</a>
        <a class="stage__source" href="${path}README.md">Sources</a>
      </nav>`
}
export function deck(film) {
  const { slug, title, number, schedule, slides, duration } = film
  const marks = slides.map(
    (
      s,
      i
    ) => `        <button class="list__cue" type="button" data-index="${i}"${i ? '' : ' aria-current="true"'}>
          <span class="list__time">${clock(s.frame / 30)}</span><span>${esc(s.title)}</span>
        </button>`
  )
  const frames = new Map(references(film).map((r) => [r.id, r.frame]))
  function imageLink(id) {
    const at = frames.has(id) ? ' data-capture="' + esc(id) + '" data-at="' + frames.get(id) + '"' : ''
    const pic = pictures[id]
    return '<a href="' + evidence + esc(pic.image) + '"' + at + '>' + esc(pic.title) + '</a>'
  }
  const cards = slides.map((s, i) => {
    const refs = story[number][i].pictures
    const images =
      refs.length > 8
        ? `<a href="${evidence}index.html">All ${refs.length} captures</a>`
        : refs.map(imageLink).join('')
    return `      <section ${cueFields(s, i)} class="moment"${i ? ' hidden' : ''}>
        <div class="moment__part">${esc(schedule.sections[s.part])} <span> / ${pad(i + 1)}</span></div>
        <h2>${esc(s.title)}</h2>${
          images
            ? `
        <div class="moment__evidence">${images}</div>`
            : ''
        }
      </section>`
  })
  return `${head('../', title)}
<body class="theater" data-video-number="${number}" data-video-title="${esc(title)}" data-parts="${esc(schedule.sections.join('|'))}" data-fps="${schedule.fps}">
  ${top('../', 'All films', '../index.html#film-' + number)}
  <main class="theater__main">
    <div class="stage">
      <div class="stage__heading">
        <h1>${esc(title)}</h1>
        <span class="stage__info">${label(film)} · ${duration}</span>
      </div>
      ${player(film, '')}
      <progress class="stage__line" max="${slides.length}" value="1" aria-label="Scene"></progress>
      <div class="stage__inspect" hidden>
        <button class="stage__play" type="button"><span aria-hidden="true">▶</span> Play scene</button>
        <button class="stage__controls" type="button">Show video controls</button>
      </div>
${cards.join('\n')}
      ${note(film, '')}
    </div>
    <aside class="list" aria-label="Scene selection">
      <h2 class="list__heading">Scenes <span>${slides.length}</span></h2>
      <div class="list__body">
${marks.join('\n')}
      </div>
      <p class="list__hint">Pause to inspect a scene. During playback, select one to hear it from the start. Use ← and → between scenes.</p>
    </aside>
  </main>
</body>
</html>
`
}

export function playlist(films) {
  const first = films[0],
    duration = rounded(films.reduce((n, f) => n + f.schedule.frames, 0))
  const rows = films.map(
    (
      { title, slug, number, duration, brief },
      i
    ) => `        <a class="list__film" href="${slug}/${slug}.mp4" data-number="${number}" data-slug="${slug}" data-question="${esc(brief.hook)}"${i ? '' : ' aria-current="true"'}>
          <img class="list__still" src="${slug}/poster.jpg" width="160" height="90" alt="">
          <span class="list__title"><span class="list__index">${number === '01' ? 'TL;DR' : number} <span>· ${duration}</span></span><strong>${esc(title)}</strong></span>
        </a>`
  )
  return `${head('', 'Still two · Research films')}
<body class="theater theater--series">
  ${top('', 'Evidence library', '../research/mission-control/index.html')}
  <main class="theater__main">
    <div class="stage">
      <div class="stage__heading">
        <h1>${esc(first.title)}</h1>
        <span class="stage__info">${label(first)} · ${first.duration}</span>
      </div>
      ${player(first, first.slug + '/')}
      <p class="stage__hook">${esc(first.brief.hook)}</p>
      ${note(first, first.slug + '/')}
    </div>
    <aside class="list" aria-label="Research films">
      <h2 class="list__heading">Research films <span>${duration}</span></h2>
      <div class="list__body">
${rows.join('\n')}
      </div>
      <label class="list__advance"><input type="checkbox" checked> Play next film</label>
    </aside>
  </main>
  ${finder(films)}
  <footer class="theater__footer">
    <span>Mission Control interface study · 23 December 2026</span>
    <a href="README.md">Study notes and credits</a>
  </footer>
</body>
</html>
`
}
function pictorial(ids) {
  if (!ids.length) return 'Animated example'
  if (ids.length > 8) return '[Full gallery](' + evidence + 'index.html)'
  return ids.map((id) => '[' + pictures[id].title + '](' + evidence + pictures[id].image + ')').join(' · ')
}
export function outline(film) {
  const { number, title, slug, brief, slides, shots, schedule, duration } = film
  const [question, answer] = brief.check
  const rows = slides.map((s, i) => {
    const stop = slides[i + 1]?.frame ?? schedule.outro
    const ids = [...new Set(shots.filter((c) => c.frame >= s.frame && c.frame < stop).flatMap((c) => c.pictures))]
    return `| ${rounded(s.frame)}–${rounded(stop)} | ${schedule.sections[s.part]} | [${s.title}](slides.html?slide=${i + 1}) | ${pictorial(ids)} |`
  })
  const references = brief.links.map(([caption, url]) => '[' + caption + '](' + evidence + url + ')').join(' · ')
  return (
    `# ${number} · ${title}

**${duration}** · ${brief.audience} · No prior setup required

[Watch the film](${slug}.mp4) · [Explore scenes](slides.html) · [Voice only](${slug}.mp3) · [Transcript](script.md) · [All films](../index.html)

## Why watch

${brief.hook}

## Learning objectives

${brief.learn.map((x) => '- ' + x).join('\n')}

## Questions to check

| Question | Evidence to look for |
| --- | --- |
| ${brief.question} | ${brief.answer} |
| ${question} | ${answer} |

## Run sheet and screen assets

Select a scene for a still view. Times are rounded to the nearest second. The [release clock](timing.json) gives the exact frame boundaries and voice timings.

| Time | Part | Scene | Visual evidence |
| --- | --- | --- | --- |
${rows.join('\n')}
| ${rounded(schedule.outro)}–${duration} | Close | Tutti Mission Control | [Five-node mark](../../design-system/components/brand-lockup.html) |

The [scene drawings](../../../tools/video-build/${brief.art}.mjs), [camera sets](../../../tools/video-build/optics.py) and [edit](../../../tools/video-build/edit.mjs) produce the animation. The [capture notes](${evidence}screenshots/README.md) identify the original sources and distinguish examples from measurements.

## Interpretation

${brief.caution}

## References and verification

${references}

From the repository root, use Node 24 and FFmpeg. Install the [picture tools](../../../tools/video-build/README.md) once for the drawing check. The release review reads the delivered media directly. The [speech and music guide](../../../tools/video-audio/README.md) describes how to make another mix.

` +
    '```sh\n' +
    `film=docs/videos/${slug}
node tools/video-audio/speech.mjs "$film" --dry-run
node tools/video-build/render.mjs "$film" --check
node tools/video-build/review.mjs "$film"
` +
    '```\n'
  )
}

function writeGuides(numbers) {
  if (!numbers.length || numbers.some((id) => !briefs[id]))
    throw Error('Give one or more two-digit film numbers.')
  const films = program(numbers)
  for (const film of films) {
    const { number, dir, slug, shots, slides } = film
    if (!numbers.includes(number)) continue
    const frame = Math.floor(shots[0].end * 0.76)
    execFileSync('ffmpeg', [
      '-nostdin',
      '-v',
      'error',
      '-y',
      '-ss',
      String(frame / 30),
      '-i',
      join(dir, slug + '.mp4'),
      '-vf',
      'scale=960:540:flags=lanczos',
      '-frames:v',
      '1',
      '-q:v',
      '2',
      join(dir, 'poster.jpg')
    ])
    writeFileSync(join(dir, 'slides.html'), deck(film))
    writeFileSync(join(dir, 'README.md'), outline(film))
    checkDeck(dir, slides)
    console.log(number, slides.length + ' scenes', film.duration)
  }
  writeFileSync(join(root, 'index.html'), playlist(films))
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  writeGuides(process.argv.slice(2))
