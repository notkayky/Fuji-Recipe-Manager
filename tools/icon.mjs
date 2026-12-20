import fs from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
const png = new Resvg(fs.readFileSync('public/mark.svg')).render().asPng()
const header = Buffer.alloc(22)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(1, 4)
header.writeUInt16LE(1, 10)
header.writeUInt16LE(32, 12)
header.writeUInt32LE(png.length, 14)
header.writeUInt32LE(22, 18)
fs.writeFileSync('public/fuji-recipe-manager.ico', Buffer.concat([header, png]))
if (process.platform === 'darwin') {
  const { execFileSync } = await import('node:child_process')
  const dir = 'release/Fuji Recipe Manager.iconset'
  fs.mkdirSync(dir, { recursive: true })
  const svg = fs.readFileSync('public/mark.svg')
  for (const size of [16, 32, 128, 256, 512]) {
    for (const scale of [1, 2]) {
      const icon = new Resvg(svg, { fitTo: { mode: 'width', value: size * scale } }).render()
      fs.writeFileSync(
        dir + '/icon_' + size + 'x' + size + (scale === 2 ? '@2x' : '') + '.png',
        icon.asPng(),
      )
    }
  }
  execFileSync('iconutil', ['-c', 'icns', '-o', 'release/Fuji Recipe Manager.icns', dir])
}
