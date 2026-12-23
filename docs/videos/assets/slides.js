// The film is the clock. A scene link opens a settled frame of that scene.
;(() => {
  'use strict'
  const one = (selector) => document.querySelector(selector)
  const video = one('.stage__film')
  const error = one('.stage__error')
  const rail = one('.list__body')
  const steps = [...rail.querySelectorAll('.list__cue, .list__film')]
  const cards = [...document.querySelectorAll('.moment')]
  const fps = Number(document.body.dataset.fps)
  let current = 0

  function warn(text) {
    error.textContent = text
    error.hidden = !text
  }
  video.addEventListener('error', () =>
    warn('Open the MP4 directly, or check that the local film folder is complete.')
  )
  video.addEventListener('playing', () => warn(''))

  function highlight(index) {
    steps[current].removeAttribute('aria-current')
    const next = steps[index]
    next.setAttribute('aria-current', 'true')
    current = index
    const bounds = rail.getBoundingClientRect()
    const rect = next.getBoundingClientRect()
    if (rect.top < bounds.top) rail.scrollTop -= bounds.top - rect.top + 1
    else if (rect.bottom > bounds.bottom) rail.scrollTop += rect.bottom - bounds.bottom + 1
  }
  function reveal() {
    if (video.getBoundingClientRect().top < 0) video.scrollIntoView({ block: 'center' })
  }
  function mark(id) {
    // Replace only the fragment. Local file playback never needs a server.
    try {
      history.replaceState(null, '', '#' + id)
    } catch {
      /* Navigation still works without history. */
    }
  }

  function library() {
    const advance = one('.list__advance input')
    const search = one('.finder__tools input')
    const entries = [...document.querySelectorAll('.finder__entry')]
    search.addEventListener('input', () => {
      const words = search.value.toLowerCase().trim().split(/\s+/)
      let count = 0
      for (const row of entries) {
        const haystack = row.textContent.toLowerCase()
        row.hidden = !words.every((word) => haystack.includes(word))
        if (!row.hidden) count++
      }
      one('.finder__count').textContent =
        count === 0 ? 'No matches. Try another title.' : count + (count === 1 ? ' result' : ' results')
    })
    function openSearch() {
      one('.finder').open = true
      search.focus({ preventScroll: true })
      one('.finder').scrollIntoView({ block: 'start' })
    }
    one('.stage__find').addEventListener('click', (e) => {
      e.preventDefault()
      mark('find')
      openSearch()
    })
    if (location.hash === '#find') openSearch()
    async function select(index, play, user) {
      if (index < 0 || index >= steps.length) return
      const button = steps[index]
      const { number, slug, question } = button.dataset
      const title = button.querySelector('strong').textContent
      const media = slug + '/' + slug
      if (index !== current) {
        video.pause()
        warn('')
        highlight(index)
        video.poster = slug + '/poster.jpg'
        video.src = media + '.mp4'
        video.setAttribute('aria-label', title)
        one('.stage__heading h1').textContent = title
        one('.stage__info').textContent =
          (number === '01' ? 'TL;DR' : 'Film ' + number) +
          ' ' +
          button.querySelector('.list__index span').textContent
        one('.stage__hook').textContent = question
        one('.stage__first').href = slug + '/slides.html'
        one('.stage__download').href = media + '.mp4'
        one('.stage__voice').href = media + '.mp3'
        one('.stage__read').href = slug + '/script.md'
        one('.stage__source').href = slug + '/README.md'
        document.title = title + ' · Tutti Mission Control'
      }
      mark('film-' + number)
      if (user) reveal()
      if (play) {
        try {
          await video.play()
        } catch (e) {
          if (e.name !== 'AbortError') warn('Press Play on the film to continue.')
        }
      }
    }
    steps.forEach((step, i) =>
      step.addEventListener('click', (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return
        event.preventDefault()
        select(i, true, true)
      })
    )
    video.addEventListener('ended', () => {
      if (advance.checked) select(current + 1, true, false)
    })
    function read() {
      const i = steps.findIndex((step) => location.hash === '#film-' + step.dataset.number)
      if (i >= 0) select(i, false, false)
    }
    addEventListener('hashchange', read)
    read()
  }

  function scenes() {
    const line = one('.stage__line')
    const frame = (i) => Number(cards[i].dataset.frame)
    const sample = (i) => Number(cards[i].dataset.display)
    const controls = one('.stage__inspect')
    let preview, target
    function inspect(index) {
      preview = index
      const active = index !== undefined
      const transfer = controls.contains(document.activeElement)
      controls.hidden = !active
      video.controls = !active
      if (transfer && !active) video.focus({ preventScroll: true })
    }
    function playScene() {
      if (preview !== undefined)
        video.play().catch(() => {
          inspect()
          warn('Press Play to continue.')
        })
    }
    one('.stage__play').addEventListener('click', playScene)
    one('.stage__controls').addEventListener('click', () => inspect())
    video.addEventListener('click', playScene)
    function visible(index) {
      if (index === current) return
      cards[current].hidden = true
      cards[index].hidden = false
      highlight(index)
      line.value = current + 1
    }
    function seek(i, user, picture) {
      if (i < 0 || i >= cards.length || !Number.isInteger(i)) return
      if (user) one('[data-capture][aria-current]')?.removeAttribute('aria-current')
      visible(i)
      inspect(video.paused ? i : undefined)
      target = picture ?? sample(i)
      video.currentTime = (preview === undefined ? frame(i) : target + 0.1) / fps
      if (user) {
        mark(cards[i].id)
        reveal()
      }
    }
    function follow() {
      if (video.seeking) return
      const at = video.currentTime * fps
      if (preview !== undefined) {
        if (Math.abs(at - target) < 1) return
        inspect()
      }
      visible(
        Math.max(
          0,
          cards.findLastIndex((s) => Number(s.dataset.frame) <= at + 0.01)
        )
      )
    }
    function read() {
      const hash = cards.findIndex((c) => '#' + c.id === location.hash)
      const params = new URLSearchParams(location.search)
      const n = Number(params.get('slide'))
      const source = [...document.querySelectorAll('[data-capture]')].find(
        (el) => el.dataset.capture === params.get('capture')
      )
      if (hash >= 0) seek(hash, false)
      else if (source) {
        source.setAttribute('aria-current', 'true')
        seek(cards.indexOf(source.closest('.moment')), false, Number(source.dataset.at))
      } else if (n > 0) seek(n - 1, false)
    }
    video.addEventListener('play', () => {
      if (preview === undefined) return
      const i = preview
      inspect()
      video.currentTime = frame(i) / fps
    })
    video.addEventListener('timeupdate', follow)
    video.addEventListener('seeked', follow)
    steps.forEach((button, i) => button.addEventListener('click', () => seek(i, true)))
    addEventListener('keydown', (event) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.target.closest('video, input, select, textarea, [contenteditable]')
      )
        return
      const i = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: cards.length - 1 }[event.key]
      if (i === undefined) return
      event.preventDefault()
      seek(i, true)
      if (rail.contains(document.activeElement)) steps[current].focus({ preventScroll: true })
    })
    addEventListener('hashchange', read)
    if (video.readyState >= 1) read()
    else video.addEventListener('loadedmetadata', read, { once: true })
  }
  if (cards.length) scenes()
  else library()
})()
