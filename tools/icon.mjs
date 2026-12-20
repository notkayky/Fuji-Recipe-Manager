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
fs.writeFileSync('public/kaychrome.ico', Buffer.concat([header, png]))
