#!/usr/bin/env node
// Run from the repository root with node tools/verify-issues.mjs [issues-directory].
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const directory = process.argv[2] ?? 'docs/issues'
const seen = new Map()
const errors = []

try {
  const files = readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /^\d{3}-.+\.md$/.test(entry.name))
    .map((entry) => entry.name)
    .sort()

  for (const file of files) {
    const path = join(directory, file)
    const number = file.slice(0, 3)
    const first = seen.get(number)
    if (first) errors.push(`${path}: duplicate issue ${number} (also in ${first})`)
    else seen.set(number, file)

    const lines = readFileSync(path, 'utf8')
      .replace(/^\uFEFF/, '')
      .split(/\r?\n/)
    const heading = lines.find((line) => line.trim()) ?? ''
    const prefix = `# ${number} — `
    if (!heading.startsWith(prefix) || !heading.slice(prefix.length).trim()) {
      errors.push(`${path}: expected "${prefix}Title" on the first nonblank line`)
    }

    // Ignore example status lines inside fenced code blocks.
    const statuses = []
    let closing
    for (const line of lines) {
      const fence = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1]
      if (closing) {
        if (closing.test(line)) closing = null
      } else if (fence) closing = new RegExp(`^ {0,3}${fence[0]}{${fence.length},}\\s*$`)
      else if (line.startsWith('**Status:**')) statuses.push(line.split(' · ')[0].trimEnd())
    }
    if (statuses.length !== 1 || !['**Status:** Open', '**Status:** Completed'].includes(statuses[0])) {
      errors.push(`${path}: expected exactly one "**Status:** Open" or "**Status:** Completed" line`)
    }
  }

  if (errors.length) throw new Error(errors.join('\n'))
  console.log(`Verified ${files.length} issue(s) in ${directory}.`)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
