// Compare a chosen Factory report before and after expiry, on a temporary test board only.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { owner, pair } from '../../tests/server.mjs'

const cleanup = []
const output = 'test-results/mission-control-study'
mkdirSync(output, { recursive: true })
try {
  const host = await owner({ after: fn => cleanup.push(fn) })
  const { page } = host
  const first = await pair(host, 'First source')
  const second = await pair(host, 'Second source')
  await page.setViewportSize({ width: 1440, height: 940 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const peer = randomUUID()
  const at = seconds => new Date(Date.parse('2026-12-23T08:00:00Z') - seconds * 1000).toISOString()
  const advertise = async (source, name, size, failed, free) => {
    const counts = { succeeded: size - failed, failed, running: 0, blocked: 0, queued: 0, cancelled: 0 }
    const recent = Array.from({ length: size }, (_, i) => {
      const age = (i + 1) * 90
      return { kind: i < failed ? 'review' : 'test', status: i < failed ? 'Failed' : 'Succeeded',
        createdAt: at(age), startedAt: at(age - 10), completedAt: at(age - 45) }
    })
    const result = await source.send('advertise', {
      name, jobs: true, reachable: true, factory: { slots: 2, accepting: true, cpu: 8, counts, recent },
      peers: [{ nodeId: peer, name: 'Shared peer', status: 'online', accepting: true,
        unreachable: false, totalSlots: 2, freeSlots: free, cpu: 40 }]
    })
    assert.ok(result.ok())
  }
  const renew = () => advertise(first, 'First source', 20, 1, 0)
  await renew()
  await advertise(second, 'Second source', 8, 0, 2)
  const db = new DatabaseSync(host.db)
  try {
    db.exec('PRAGMA busy_timeout=2000')
    const update = db.prepare('UPDATE machines SET contact=? WHERE id=?')
    // Only record responses that begin and end in the same integer UTC second.
    for (const age of [59, 60, 61]) {
      let reading
      for (let tries = 0; tries < 5 && !reading; tries++) {
        const now = Math.floor(Date.now() / 1000)
        update.run(now - age, first.id)
        const response = await page.request.get(host.url + '/api/boards/home')
        assert.ok(response.ok())
        const { machines } = await response.json()
        if (Math.floor(Date.now() / 1000) !== now) continue
        reading = machines.find(m => m.id === first.id)
      }
      assert.ok(reading)
      assert.equal(reading.online, age<=60)
      assert.equal(!!reading.factory, age<=60)
      assert.equal(reading.peers?.[0]?.freeSlots ?? null, age<=60 ? 0 : null)
      console.log('Check-in age', age, { online: reading.online, factory: !!reading.factory,
        peerFree: reading.peers?.[0]?.freeSlots ?? null })
    }
    await renew()
    await page.reload()
    const picker = page.getByLabel('Factory source')
    const filter = page.getByLabel('Filter recent jobs')
    const panel = page.locator('.activity__frame')
    const record = async name => {
      await page.mouse.move(0, 0)
      await page.evaluate(() => document.fonts.ready)
      const source = await picker.locator('option:checked').innerText()
      const rows = await panel.locator('[data-row]').count()
      console.log(name, { source, rows, filter: await filter.count() ? await filter.inputValue() : null })
      await panel.screenshot({ path: output + '/source-' + name + '.png', animations: 'disabled' })
    }
    await picker.selectOption(second.id)
    await picker.selectOption(first.id)
    await filter.selectOption('Failed')
    await panel.locator('tbody tr').filter({ hasText: 'Failed' }).first().waitFor()
    await host.click('Inspect sample')
    await record('selected')
    update.run(Math.floor(Date.now() / 1000) - 61, first.id)
    await page.getByRole('heading', { name: 'Report expired' }).waitFor({ timeout: 15000 })
    assert.equal(await picker.inputValue(), first.id)
    assert.equal(await panel.locator('meter, [data-slots], [data-job], [data-row]').count(), 0)
    await record('expired')
    await host.click('Switch to Second source')
    await page.getByText('8 of 8 recent jobs', { exact: true }).waitFor()
    assert.equal(await filter.inputValue(), '')
    await renew()
    await host.click('Refresh report')
    await picker.locator('option[value="' + first.id + '"]').waitFor({ state: 'attached' })
    assert.equal(await picker.inputValue(), second.id)
    assert.equal(await panel.locator('[data-row]').count(), 8)
    await record('returned')
  } finally {
    db.close()
  }
} finally {
  for (const fn of cleanup.reverse()) await fn()
}
