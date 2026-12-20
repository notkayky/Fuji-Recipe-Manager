import { packager } from '@electron/packager'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

if (process.platform !== 'darwin') throw Error('Run the macOS packager on a Mac.')
const [out] = await packager({
  dir: '.',
  out: 'release',
  name: 'Kaychrome',
  platform: 'darwin',
  arch: process.arch,
  appBundleId: 'io.github.notkayky.kaychrome',
  appCategoryType: 'public.app-category.photography',
  icon: 'release/Kaychrome.icns',
  asar: true,
  ignore: [/^\/(?!dist(?:\/|$)|desktop(?:\/|$)|package\.json$|node_modules(?:\/|$))/],
})
const bundle = join(out, 'Kaychrome.app')
// Ad hoc signatures allow native testing. This is not a Developer ID signature.
execFileSync('codesign', ['--force', '--deep', '--sign', '-', bundle], { stdio: 'inherit' })
execFileSync('codesign', ['--verify', '--strict', '--deep', bundle], { stdio: 'inherit' })
console.log('Verified ' + bundle)
