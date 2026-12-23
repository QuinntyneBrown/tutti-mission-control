// Open a particular screenshot, even when a narrated scene contains several.
import { pictures } from './edit.mjs'
import { clock, escapeHtml as esc } from './clock.mjs'

// The incident and workload shots switch from captures to diagrams.
// Stay clear of the swipe at the end of each reference.
function fraction(shot, i) {
  const { scene, pictures: ids } = shot
  if (scene === 'inspection') return i === 0 ? 0.39 : 0.82
  if (ids[0] === 'review') return 0.45
  if (ids[0] === 'factory-mock') return 0.81
  const period = scene === 'impact' ? 0.23 : scene === 'overlap' ? 0.307 : 1
  return (period * (i + 0.73)) / ids.length
}

export function references(film) {
  const { number, slug, title, slides, shots } = film
  if (number === '01') return []
  return shots.flatMap((shot) => {
    if (!shot.pictures.length || ['mosaic', 'fixture'].includes(shot.scene)) return []
    const slide = slides.findLastIndex((s) => s.frame <= shot.frame)
    if (slide < 0) throw Error('Missing scene in ' + slug)
    return shot.pictures.map((id, i) => {
      const frame = shot.frame + Math.round((shot.end - shot.frame) * fraction(shot, i))
      return { id, slide, frame, number, slug, film: title, source: pictures[id] }
    })
  })
}

export function finder(films) {
  const items = films
    .flatMap(references)
    .sort((a, b) => (a.source.title < b.source.title ? -1 : a.source.title > b.source.title ? 1 : 0))
  const rows = items.map(
    ({ id, slug, frame, source, number, film }) => `      <li class="finder__entry">
        <a class="finder__link" href="${slug}/slides.html?capture=${id}">
          <img loading="lazy" width="128" height="72" alt="" src="../research/mission-control/${esc(source.image)}">
          <span><strong>${esc(source.title)}</strong><small>${number} · ${esc(film)} · ${clock(frame / 30)}</small></span>
        </a>
      </li>`
  )
  return `<details class="finder" id="find">
    <summary>Find a screenshot in the films <span>${items.length} captures</span></summary>
    <div class="finder__tools">
      <label for="query">Search by product or film</label>
      <input type="search" id="query" autocomplete="off" placeholder="Try NASA, Grafana or Factory">
      <span role="status" class="finder__count">${items.length} results</span>
    </div>
    <ul class="finder__items">
${rows.join('\n')}
    </ul>
  </details>`
}
