const path = require('node:path')
const fs = require('node:fs')
const execFile = require('node:util').promisify(require('node:child_process').execFile)
const name = 'FUJIFILM X RAW STUDIO'

function studioLocations(platform, env, appData, home) {
  const mac = platform === 'darwin'
  const join = mac ? path.posix.join : path.win32.join
  const root = join(mac ? appData : env.LOCALAPPDATA || appData, 'com.fujifilm.denji')
  const roots = ['X_RAW_STUDIO', 'X RAW STUDIO', 'X-RAW-STUDIO'].map((name) => join(root, name))
  const executables = mac
    ? ['/Applications', join(home, 'Applications')].flatMap((folder) =>
        [folder, join(folder, name), join(folder, 'FUJIFILM')].map((base) =>
          join(base, name + '.app', 'Contents', 'MacOS', name),
        ),
      )
    : [env.ProgramFiles, env['ProgramFiles(x86)']]
        .filter(Boolean)
        .map((folder) => join(folder, name, 'FUJIFILM_X_RAW_STUDIO.exe'))
  return { roots, executables }
}

function isStudioBundle(bundle) {
  if (typeof bundle !== 'string' || !bundle.endsWith('.app')) return false
  try {
    return fs.statSync(path.join(bundle, 'Contents', 'MacOS', name)).isFile()
  } catch {
    return false
  }
}

async function spotlight() {
  const { stdout } = await execFile(
    '/usr/bin/mdfind',
    ['-0', "kMDItemCFBundleIdentifier == 'com.fujifilm.denji.X-RAW-STUDIO'"],
    { timeout: 2500 },
  )
  return stdout.split('\0')
}

async function findMacStudio(executables, selected, search = spotlight) {
  if (isStudioBundle(selected)) return selected
  const standard = executables.map((exe) => path.resolve(exe, '../../..')).find(isStudioBundle)
  if (standard) return standard
  try {
    return (await search()).find(isStudioBundle)
  } catch {
    // Spotlight may be unavailable. The user can still select the app manually.
    return undefined
  }
}
module.exports = { studioLocations, isStudioBundle, findMacStudio }
