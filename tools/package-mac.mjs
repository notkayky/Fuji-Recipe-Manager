import { packager } from '@electron/packager'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

if (process.platform !== 'darwin') throw Error('Run the macOS packager on a Mac.')
const [out] = await packager({
  dir: '.',
  out: 'release',
  name: 'Fuji Recipe Manager',
  platform: 'darwin',
  arch: process.argv.includes('--universal') ? 'universal' : process.arch,
  appBundleId: 'io.github.notkayky.fuji-recipe-manager',
  appCategoryType: 'public.app-category.photography',
  icon: 'release/Fuji Recipe Manager.icns',
  asar: true,
  ignore: [/^\/(?!dist(?:\/|$)|desktop(?:\/|$)|package\.json$|node_modules(?:\/|$))/],
})
const bundle = join(out, 'Fuji Recipe Manager.app')
// Ad hoc signatures allow native testing. This is not a Developer ID signature.
execFileSync('codesign', ['--force', '--deep', '--sign', '-', bundle], { stdio: 'inherit' })
execFileSync('codesign', ['--verify', '--strict', '--deep', bundle], { stdio: 'inherit' })
console.log('Verified ' + bundle)
