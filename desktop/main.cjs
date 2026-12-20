const { app, BrowserWindow, ipcMain, dialog, shell, nativeImage, nativeTheme } = require('electron')
const { randomUUID } = require('node:crypto')
const path = require('node:path')
const fs = require('node:fs')
const { fromWeb } = require('./web.cjs')
const publicLinks = new Map(require('./sources.json').map((site) => [site.name, site.url]))
publicLinks.set('feedback', 'https://github.com/notkayky/Fuji-Recipe-Manager/issues')
publicLinks.set('project', 'https://github.com/notkayky/Fuji-Recipe-Manager')
// Reuse the original storage location for existing libraries, covers and settings.
const legacyData = ['MyFuji', 'Kaychrome']
  .map((name) => path.join(app.getPath('appData'), name))
  .find((folder) => fs.existsSync(path.join(folder, 'Local Storage')))
if (legacyData && !app.commandLine.hasSwitch('user-data-dir')) {
  app.setPath('userData', legacyData)
  app.setPath('sessionData', legacyData)
}
const { studioLocations, findMacStudio, isStudioBundle } = require('./locations.cjs')
const mac = process.platform === 'darwin'
const { roots, executables } = studioLocations(
  process.platform,
  process.env,
  app.getPath('appData'),
  app.getPath('home'),
)
const config = path.join(app.getPath('userData'), 'profile-folder.json')
const studioConfig = path.join(app.getPath('userData'), 'studio-app.json')
let selectedApp
if (mac) {
  try {
    selectedApp = JSON.parse(fs.readFileSync(studioConfig, 'utf8'))
  } catch {}
}
let selected
try {
  selected = JSON.parse(fs.readFileSync(config, 'utf8'))
} catch {}
let window, engine
if (!app.requestSingleInstanceLock()) app.quit()
app.on('second-instance', () => {
  window?.restore()
  window?.focus()
})
async function detect() {
  const exe = 'FUJIFILM_X_RAW_STUDIO.exe'
  const candidates = [...executables]
  if (process.platform === 'win32')
    for (const folder of [app.getPath('desktop'), path.join(process.env.PUBLIC || '', 'Desktop')]) {
      try {
        const shortcut = shell.readShortcutLink(path.join(folder, 'FUJIFILM X RAW STUDIO.lnk'))
        if (path.basename(shortcut.target).toLowerCase() === exe.toLowerCase())
          candidates.push(shortcut.target)
      } catch {}
    }
  const studio = mac
    ? await findMacStudio(executables, selectedApp)
    : candidates.find((p) => fs.existsSync(p))
  const profiles = engine.findProfiles(selected ? [selected] : roots)
  const folder =
    selected ||
    roots.find((root) => profiles.some((p) => p.file.startsWith(root + path.sep))) ||
    roots.find((root) => fs.existsSync(root)) ||
    roots[0]
  return { exe: studio, mac, customApp: Boolean(selectedApp), folder, profiles }
}
app.whenReady().then(async () => {
  engine = await import('./profiles.mjs')
  ipcMain.handle('open-link', async (_, id) => {
    const url = publicLinks.get(id)
    if (!url) return false
    try {
      await shell.openExternal(url)
      return true
    } catch {
      return false
    }
  })
  nativeTheme.themeSource = 'dark'
  ipcMain.on('theme', (_, theme) => {
    if (theme === 'dark' || theme === 'light') nativeTheme.themeSource = theme
  })
  const covers = path.join(app.getPath('userData'), 'covers')
  ipcMain.handle('pick-cover', async () => {
    const result = await dialog.showOpenDialog(window, {
      title: 'Choose a recipe cover',
      filters: [{ name: 'Photos', extensions: ['jpg', 'jpeg', 'png'] }],
      properties: ['openFile'],
    })
    if (result.canceled) return null
    const file = result.filePaths[0]
    if (fs.statSync(file).size > 32000000) throw Error('Choose a smaller photo.')
    const photo = nativeImage.createFromPath(file)
    if (photo.isEmpty()) throw Error('Cannot read that photo.')
    const id = randomUUID()
    fs.mkdirSync(covers, { recursive: true })
    fs.writeFileSync(
      path.join(covers, id + '.jpg'),
      photo.resize({ width: Math.min(1100, photo.getSize().width) }).toJPEG(85),
      { flag: 'wx' },
    )
    return id
  })
  ipcMain.handle('cover', (_, id) => {
    if (!/^[a-f0-9-]{36}$/.test(id)) return ''
    try {
      return 'data:image/jpeg;base64,' + fs.readFileSync(path.join(covers, id + '.jpg'), 'base64')
    } catch {
      return ''
    }
  })
  ipcMain.handle('detect', detect)
  if (mac) {
    ipcMain.handle('studio-app', async (_, reset) => {
      let bundle = null
      if (!reset) {
        const result = await dialog.showOpenDialog(window, {
          title: 'Choose FUJIFILM X RAW STUDIO',
          defaultPath: '/Applications',
          properties: ['openFile'],
          filters: [{ name: 'Applications', extensions: ['app'] }],
        })
        if (result.canceled) return detect()
        bundle = result.filePaths[0]
        if (!isStudioBundle(bundle)) {
          return { ...(await detect()), appError: 'Choose the FUJIFILM X RAW STUDIO.app file.' }
        }
      }
      fs.writeFileSync(studioConfig, JSON.stringify(bundle))
      selectedApp = bundle
      return detect()
    })
  }
  ipcMain.handle('folder', async () => {
    const result = await dialog.showOpenDialog(window, {
      properties: ['openDirectory'],
      title: 'Select an X RAW STUDIO profile folder',
    })
    if (!result.canceled) {
      selected = result.filePaths[0]
      fs.writeFileSync(config, JSON.stringify(selected))
    }
    return detect()
  })
  ipcMain.handle('reset', () => {
    selected = null
    fs.writeFileSync(config, 'null')
    return detect()
  })
  ipcMain.handle('url', async (_, url) => {
    try {
      return await fromWeb(url)
    } catch (e) {
      return { error: e.message }
    }
  })
  ipcMain.handle('install', async (_, file, recipes) => {
    const current = await detect()
    const base = current.profiles.find((p) => p.file === file && p.device === 'X-T5')
    if (!base || !current.exe || !Array.isArray(recipes) || !recipes.length)
      return { error: 'Choose an existing X-T5 profile on this computer.' }
    const result = await dialog.showMessageBox(window, {
      type: 'question',
      buttons: ['Cancel', 'Install profiles'],
      defaultId: 0,
      cancelId: 0,
      message: 'Install ' + recipes.length + ' experimental FP1 profile(s)?',
      detail:
        'Close X RAW STUDIO first. Settings outside the recipe come from ' +
        base.label +
        '. Check the results after reopening X RAW STUDIO. Existing files are preserved.\n\n' +
        path.dirname(file),
    })
    if (!result.response) return { cancelled: true }
    const issues = []
    let count = 0
    for (const item of recipes) {
      try {
        if (
          current.profiles.some(
            (p) => p.device === base.device && p.label?.toLowerCase() === item.name.trim().toLowerCase(),
          )
        )
          throw Error('Already installed.')
        engine.install(file, item)
        count++
      } catch (e) {
        issues.push(item.name + ' — ' + (e.code === 'EEXIST' ? 'Already exists.' : e.message))
      }
    }
    return { count, issues }
  })
  window = new BrowserWindow({
    width: 1320,
    height: 890,
    minWidth: 860,
    minHeight: 620,
    ...(process.platform === 'win32'
      ? { icon: path.join(__dirname, '../dist/fuji-recipe-manager.ico') }
      : {}),
    backgroundColor: '#1a1b1b',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  })
  if (process.platform !== 'darwin') window.removeMenu()
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (e) => e.preventDefault())
  window.webContents.session.setPermissionRequestHandler((_, __, cb) => cb(false))
  await window.loadFile(path.join(__dirname, '../dist/index.html'))
})
app.on('window-all-closed', () => app.quit())
