// Local integration test. Both browsers need H.264 and AAC playback.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { references } from './references.mjs'
import { program } from './guide.mjs'
const films = program()
const browser = process.argv.includes('--webkit')
  ? await webkit.launch()
  : await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
const page = await browser.newPage({ offline: true, viewport: { width: 1430, height: 920 } })
page.setDefaultTimeout(6500)
const problems = []
page.on('pageerror', (e) => problems.push(e.message))
page.on('requestfailed', (r) => {
  if (r.resourceType() !== 'media' || !r.failure()?.errorText.includes('ABORTED')) problems.push(r.url())
})
const base = pathToFileURL(resolve('docs/videos') + '/').href
const video = page.locator('video')
async function load(path) {
  await page.goto(base + path)
  await page.waitForFunction(() => document.querySelector('video').readyState >= 1)
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await page.locator('track').count(), 0)
  assert.equal(await video.evaluate((v) => v.videoWidth), 1920)
  await video.evaluate((v) => {
    v.defaultMuted = true
    v.muted = true
  })
}
async function frameAt(scene, i) {
  await page.waitForFunction(
    ({ at, n }) => {
      const v = document.querySelector('video')
      return (
        !v.seeking &&
        v.readyState >= 2 &&
        Math.abs(v.currentTime * 30 - at) < 1 &&
        document.querySelector('section:not([hidden])')?.id === 'shot-' + n
      )
    },
    { at: scene.display, n: i + 1 }
  )
  assert.equal(await page.locator('section:visible').count(), 1)
  assert.equal(await page.locator('.list__cue[aria-current]').getAttribute('data-index'), String(i))
}
async function fit(width, height, name) {
  await page.setViewportSize({ width, height })
  if (name === 'finder') {
    await page.locator('.finder').evaluate((el) => el.scrollIntoView({ block: 'start' }))
    const lines = await page.locator('.finder summary span').evaluate((el) => el.getClientRects().length)
    assert.equal(lines, 1, 'Keep the screenshot count together at ' + width)
  }
  const overflow = await page.evaluate(() => {
    const root = document.documentElement
    return Array.from(
      document.querySelectorAll(
        'body, .list__cue, .stage, .list__film, .stage__heading, .moment, .list__title, .theater__bar, ' +
          '.finder, .finder__tools, .finder__link, .finder summary'
      )
    )
      .filter(
        (el) => el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > root.clientWidth + 1
      )
      .map((el) => el.className)
  })
  assert.deepEqual(overflow, [], name + ' at ' + width)
  if (process.env.SCREENSHOTS && name)
    await page.screenshot({ path: join(process.env.SCREENSHOTS, name + '-' + width + '.jpg'), quality: 88 })
}
try {
  await load('index.html')
  for (const [w, h] of [
    [320, 780],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1430, 920]
  ])
    await fit(w, h, 'library')
  const choices = page.locator('.list__film')
  assert.equal(await choices.count(), films.length)
  await choices.nth(0).click()
  await page.waitForFunction(() => !document.querySelector('video').paused)
  await video.evaluate((v) => (v.currentTime = v.duration - 0.18))
  await page.waitForFunction(
    () =>
      document.querySelector('video').currentSrc.includes('02-which-zero') &&
      !document.querySelector('video').paused
  )
  await page.locator('input[type=checkbox]').uncheck()
  await video.evaluate((v) => (v.currentTime = v.duration - 0.15))
  await page.waitForFunction(() => document.querySelector('video').ended)
  assert.equal(await page.locator('.list__film[aria-current]').getAttribute('data-number'), '02')
  for (const [index, film] of films.entries()) {
    await choices.nth(index).click()
    await page.waitForFunction((slug) => {
      const v = document.querySelector('video')
      return v.readyState >= 2 && v.currentSrc.endsWith('/' + slug + '.mp4') && !v.paused
    }, film.slug)
    assert.equal(await page.locator('.stage__first').getAttribute('href'), film.slug + '/slides.html')
    assert.equal(await page.locator('.stage__heading h1').textContent(), film.title)
    assert.equal(
      await page.locator('.stage__download').getAttribute('href'),
      film.slug + '/' + film.slug + '.mp4'
    )
    await video.evaluate((v) => v.pause())
  }
  for (const { slug, slides, number } of films) {
    await load(slug + '/slides.html?slide=2')
    await frameAt(slides[1], 1)
    assert.equal(await video.evaluate((v) => v.controls), false)
    await page.locator('.stage__play').click()
    await page.waitForFunction(
      () => document.querySelector('video').controls && !document.querySelector('video').paused
    )
    await video.evaluate((v) => v.pause())
    await page.locator('.list__cue').nth(1).click()
    await frameAt(slides[1], 1)
    await page.keyboard.press('ArrowRight')
    await frameAt(slides[2], 2)
    await page.keyboard.press('Home')
    await frameAt(slides[0], 0)
    await page.keyboard.press('End')
    await frameAt(slides.at(-1), slides.length - 1)
    for (const [i, s] of slides.entries()) {
      await page.locator('.list__cue').nth(i).click()
      await frameAt(s, i)
    }
    await load(slug + '/slides.html#shot-3')
    await frameAt(slides[2], 2)
    const start = await video.evaluate(async (v) => {
      await v.play()
      const t = v.currentTime
      v.pause()
      return t
    })
    assert.ok(Math.abs(start * 30 - slides[2].frame) < 5, slug + ' restarts a scene on Play')
    await page.locator('.list__cue').nth(1).click()
    await frameAt(slides[1], 1)
    for (const [w, h] of [
      [320, 760],
      [390, 844],
      [1024, 768],
      [1430, 920]
    ])
      await fit(w, h, number === '02' || number === '09' ? 'deck' + number : '')
    console.log(number, slides.length, 'scenes checked')
  }
  await load('index.html')
  await page.locator('.stage__find').click()
  const search = page.locator('#query')
  // Verify every thumbnail before a new query can cancel those still loading.
  await page.locator('.finder__link img').evaluateAll((list) =>
    Promise.all(
      list.map((img) => {
        img.loading = 'eager'
        return img.decode()
      })
    )
  )
  await search.fill('no such interface')
  assert.equal(await page.locator('.finder__entry:visible').count(), 0)
  await search.fill('NASA')
  assert.ok((await page.locator('.finder__entry:visible').count()) >= 3)
  for (const [w, h] of [
    [320, 780],
    [390, 844],
    [1430, 920]
  ])
    await fit(w, h, 'finder')
  await search.fill('')
  const links = page.locator('.finder__link')
  const all = films.flatMap(references)
  assert.equal(await links.count(), all.length)
  const urls = await links.evaluateAll((list) => list.map((el) => el.getAttribute('href')))
  for (const ref of all) {
    const target = ref.slug + '/slides.html?capture=' + ref.id
    assert.ok(urls.includes(target))
    await load(target)
    await frameAt({ display: ref.frame }, ref.slide)
    assert.equal(await page.locator('.moment:visible a[aria-current]').getAttribute('data-capture'), ref.id)
    if (process.env.SCREENSHOTS)
      await video.screenshot({ path: join(process.env.SCREENSHOTS, 'ref-' + ref.id + '.jpg'), quality: 88 })
  }
  console.log(all.length, 'individual capture links passed.')
  assert.deepEqual(problems, [])
  console.log('Playlist, chapter jumps, MP4 playback, screen widths and keyboard checks passed.')
} finally {
  await browser.close()
}
