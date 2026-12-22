import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = process.env.TUTTI_PROTOCOL ?? '../tutti-protocol'
const temp = mkdtempSync(join(tmpdir(), 'messages-'))
try {
  const out = join(temp, 'output')
  execFileSync('dotnet', ['run', '--project', join(root, 'src/Tutti.Messages.Tool'),
    '--', 'contracts/messages.json', out], { stdio: 'inherit' })
  for (const [source, target, files] of [
    ['angular', 'frontend/messages', ['index.ts', 'package.json']],
    ['csharp', 'backend/Messages', ['Messages.cs', 'Messages.csproj']]
  ]) {
    mkdirSync(target, { recursive: true })
    for (const file of files) copyFileSync(join(out, source, file), join(target, file))
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}
