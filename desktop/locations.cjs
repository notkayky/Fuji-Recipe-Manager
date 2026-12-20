const path = require('node:path')

function studioLocations(platform, env, appData, home) {
  const mac = platform === 'darwin'
  const join = mac ? path.posix.join : path.win32.join
  const root = join(mac ? appData : env.LOCALAPPDATA || appData, 'com.fujifilm.denji')
  const roots = ['X_RAW_STUDIO', 'X RAW STUDIO', 'X-RAW-STUDIO'].map((name) => join(root, name))
  const name = 'FUJIFILM X RAW STUDIO'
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
module.exports = { studioLocations }
