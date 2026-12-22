import { execFileSync } from 'node:child_process'
import { copyFileSync, readdirSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = process.env.TUTTI_PROTOCOL ?? '../tutti-protocol'
const temp = mkdtempSync(join(tmpdir(), 'messages-'))
try {
  const out = join(temp, 'output')
  execFileSync('dotnet', ['run', '--project', join(root, 'src/Tutti.Messages.Tool'),
    '--', 'contracts/messages.json', out], { stdio: 'inherit' })
  for (const [source, target] of [
    ['angular', 'frontend/messages'],
    ['csharp', 'backend/Messages']
  ]) {
    mkdirSync(target, { recursive: true })
    const files = readdirSync(join(out, source))
    if (!files.includes(source === 'angular' ? 'submit-job-message.ts' : 'SubmitJobMessage.cs'))
      throw Error('Expected one file per type. Check the tutti-protocol revision.')
    for (const old of readdirSync(target)) {
      if (/\.(cs|ts)$/.test(old) && !files.includes(old)) rmSync(join(target,old))
    }
    for (const file of files) copyFileSync(join(out, source, file), join(target, file))
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}
