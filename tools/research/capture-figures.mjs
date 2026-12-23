// Revisit public documentation images without cookies or logins. Never replace the checked-in set.
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright'

const directory = 'docs/research/mission-control/screenshots'
const output = 'test-results/mission-control-study/publisher'

export function publisherFigures(index) {
  const sources = new Map()
  for (const row of index.split('\n')) {
    if (!row.startsWith('| [![') || !row.includes('· Publisher figure ·')) continue
    const name = row.match(/^\| \[!\[[^\]]+\]\(([a-z0-9-]+\.png)\)/)?.[1]
    const href = row.match(/\[Original figure\]\((https:\/\/[^)]+)\)/)?.[1]
    if (!name || !href || sources.has(name)) throw new Error('Check publisher attribution for ' + name)
    sources.set(name, href)
  }
  return sources
}

async function capture(names, sources) {
  mkdirSync(output, { recursive: true })
  const browser = await chromium.launch()
  try {
    for (const name of names) {
      const page = await browser.newPage({
        viewport: { width: 1480, height: 1140 },
        locale: 'en-US', timezoneId: 'UTC', reducedMotion: 'reduce', javaScriptEnabled: false
      })
      try {
        const response = await page.goto(sources.get(name), { timeout: 25000 })
        if (!response.ok() || !response.headers()['content-type']?.startsWith('image/')) {
          throw new Error('Expected an image, got HTTP ' + response.status())
        }
        const image = page.locator('img').first()
        await image.evaluate(node => node.decode())
        const data = await image.screenshot({ path: output + '/' + name })
        const same = data.equals(readFileSync(directory + '/' + name))
        console.log(name, same ? 'identical PNG' : 'different PNG, inspect both versions')
      } catch (error) {
        console.error(name, error.message.split('\n')[0])
        process.exitCode = 1
      } finally {
        await page.close()
      }
    }
  } finally {
    await browser.close()
  }
}

if (import.meta.main) {
  const sources = publisherFigures(readFileSync(directory + '/README.md', 'utf8'))
  const args = process.argv.slice(2)
  if (!args.length) {
    console.log('Pass --all or select one or more filenames. Results go to', output)
    console.log([...sources.keys()].join('\n'))
  } else {
    const names = args.length === 1 && args[0] === '--all' ? [...sources.keys()] : [...new Set(args)]
    for (const name of names) {
      if (!sources.has(name)) throw new Error('No publisher figure named ' + name)
    }
    await capture(names, sources)
  }
}
