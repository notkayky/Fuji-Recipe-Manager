import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { once } from 'node:events'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
const dir = join('release', 'Fuji Recipe Manager-' + process.platform + '-' + process.arch)
const exe =
  process.platform === 'win32'
    ? 'Fuji Recipe Manager.exe'
    : 'Fuji Recipe Manager.app/Contents/MacOS/Fuji Recipe Manager'
const child = spawn(
  join(dir, exe),
  ['--user-data-dir=' + mkdtempSync(join(tmpdir(), 'fuji-recipe-manager-smoke-'))],
  { stdio: 'inherit' },
)
let healthy = false
const timer = setTimeout(() => {
  healthy = true
  child.kill()
}, 8000)
try {
  const [code] = await once(child, 'exit')
  assert.ok(healthy, 'Packaged app exited early with ' + code)
  console.log('Packaged process started on ' + process.platform + ' ' + process.arch)
} finally {
  clearTimeout(timer)
}
