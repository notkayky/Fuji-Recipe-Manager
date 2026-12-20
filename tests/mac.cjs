// Exercise the real Electron bridge with a temporary home and a simulated file picker.
const { app, dialog } = require('electron')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')

assert.equal(process.platform, 'darwin')
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'frm-home-'))
const support = path.join(home, 'Library', 'Application Support')
const root = path.join(support, 'com.fujifilm.denji', 'X RAW STUDIO')
const file = path.join(root, 'X-T5', 'Sample.FP1')
fs.mkdirSync(path.dirname(file), { recursive: true })
fs.writeFileSync(
  file,
  '<ConversionProfile><PropertyGroup device="X-T5" version="X-T5_0100" label="Sample"><FilmSimulation>Classic</FilmSimulation></PropertyGroup></ConversionProfile>',
)
const name = 'FUJIFILM X RAW STUDIO'
const standard = path.join(home, 'Applications', name + '.app')
const custom = path.join(home, 'Custom.app')
for (const bundle of [standard, custom]) {
  const bin = path.join(bundle, 'Contents', 'MacOS')
  fs.mkdirSync(bin, { recursive: true })
  fs.writeFileSync(path.join(bin, name), '')
}
app.setPath('home', home)
app.setPath('appData', support)
app.setPath('userData', home)
app.setPath('sessionData', home)
dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [custom] })
setTimeout(() => app.exit(1), 30000)
app.once('browser-window-created', (_, win) => {
  const wc = win.webContents
  wc.once('did-finish-load', async () => {
    try {
      const js = (code) => wc.executeJavaScript(code)
      const detected = await js('window.studio.detect()')
      assert.equal(detected.exe, standard)
      assert.equal(detected.folder, root)
      assert.equal(detected.profiles[0].device, 'X-T5')
      await js('document.querySelector(".device").click()')
      await new Promise((resolve) => setTimeout(resolve, 500))
      assert.match(await js('document.querySelector("dialog").innerText'), /Choose app/)
      assert.equal((await js('window.studio.chooseApp()')).exe, custom)
      assert.equal((await js('window.studio.detect()')).exe, custom)
      assert.equal((await js('window.studio.resetApp()')).exe, standard)
      console.log('Mac app discovery, folder, X-T5 template, manual override and reset passed.')
      app.exit(0)
    } catch (error) {
      console.error(error)
      app.exit(1)
    }
  })
})
require('../desktop/main.cjs')
