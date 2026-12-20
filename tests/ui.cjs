const { app, BrowserWindow } = require('electron')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const out = path.resolve(__dirname, '../screenshots')
fs.mkdirSync(out, { recursive: true })
app.setPath('userData', out)
app.disableHardwareAcceleration()
app
  .whenReady()
  .then(async () => {
    const win = new BrowserWindow({
      width: 1320,
      height: 840,
      useContentSize: true,
      show: false,
      frame: false,
      webPreferences: { offscreen: true, partition: 'ui-fixtures', backgroundThrottling: false },
    })
    const wc = win.webContents
    const js = (code) => wc.executeJavaScript(code)
    const pause = () => new Promise((resolve) => setTimeout(resolve, 300))
    const load = async () => {
      await win.loadFile(path.resolve(__dirname, '../dist/index.html'))
      await pause()
    }
    async function render(name) {
      await js('document.fonts.ready.then(()=>true)')
      await pause()
      assert.equal(
        await js(
          "['main','.appbar','.toolbar'].every(s=>{const el=document.querySelector(s);return el.scrollWidth<=el.clientWidth+1})",
        ),
        true,
        'overflow in ' + name,
      )
      const frame = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error('Render timeout')), 4000)
        wc.once('paint', (_, rect, image) => {
          clearTimeout(timer)
          resolve(image)
        })
        wc.invalidate()
      })
      fs.writeFileSync(path.join(out, name + '.png'), frame.toPNG())
    }
    const click = async (selector) => {
      await js('document.querySelector(' + JSON.stringify(selector) + ').click()')
      await pause()
    }
    await load()
    assert.deepEqual(
      await js('Array.from(document.querySelectorAll(".source span"), el=>el.textContent)'),
      ['Fuji X Weekly', 'Film Recipes'],
    )
    assert.equal(await js('document.querySelectorAll(".liked").length'), 0)
    assert.equal(await js('document.querySelector(".shell").dataset.theme'), 'dark')
    await render('dark')
    await click('.heart')
    await click('.theme')
    await load()
    assert.equal(await js('document.querySelector(".shell").dataset.theme'), 'light')
    assert.equal(await js('document.querySelectorAll(".liked").length'), 1)
    win.setContentSize(860, 620)
    await render('light')
    await click('.card')
    assert.equal(await js('document.querySelectorAll("dialog[open]").length'), 1)
    await render('editor')
    await click('dialog header button')
    await click('.theme')
    await click('.tools button')
    await render('import')
    await click('dialog header button')
    await js(
      'const old=JSON.parse(localStorage.getItem("mf1.recipes")); old.forEach((r,i)=>{delete r.favoriteOrigin;r.favorite=[0,1,3,5].includes(i)});localStorage.setItem("mf1.recipes",JSON.stringify(old))',
    )
    await load()
    assert.equal(await js('document.querySelectorAll(".liked").length'), 1)
    await click('aside .nav:nth-of-type(2)')
    await click('.cleanup button')
    await load()
    assert.equal(await js('document.querySelectorAll(".liked").length'), 4)
    console.log('Passed both themes, narrow layout, dialogs, persistence and favorites recovery.')
    app.exit(0)
  })
  .catch((e) => {
    console.error(e)
    app.exit(1)
  })
