import { test } from 'node:test'
import locations from '../desktop/locations.cjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import web from '../desktop/web.cjs'
import { parseRecipe, fields, missing } from '../desktop/recipe.mjs'
import { generate, findProfiles, install, profileInfo } from '../desktop/profiles.mjs'
test('Mac application and library discovery use macOS paths', () => {
  const found = locations.studioLocations(
    'darwin',
    {},
    '/Users/demo/Library/Application Support',
    '/Users/demo',
  )
  assert.ok(
    found.roots.includes('/Users/demo/Library/Application Support/com.fujifilm.denji/X RAW STUDIO'),
  )
  assert.ok(
    found.executables.includes(
      '/Applications/FUJIFILM X RAW STUDIO/FUJIFILM X RAW STUDIO.app/Contents/MacOS/FUJIFILM X RAW STUDIO',
    ),
  )
  assert.ok(
    found.executables.includes(
      '/Users/demo/Applications/FUJIFILM X RAW STUDIO.app/Contents/MacOS/FUJIFILM X RAW STUDIO',
    ),
  )
})
test('Mac discovery checks Applications, Spotlight and a custom app independently of the profile', async (t) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'fuji-mac-'))
  t.after(() => fs.rmSync(home, { recursive: true, force: true }))
  const { roots, executables } = locations.studioLocations(
    'darwin',
    {},
    path.join(home, 'Library', 'Application Support'),
    home,
  )
  const userApps = executables.slice(3)
  const alternate = path.join(home, 'Custom', 'Studio.app')
  const binary = path.join(alternate, 'Contents', 'MacOS', 'FUJIFILM X RAW STUDIO')
  fs.mkdirSync(path.dirname(binary), { recursive: true })
  fs.writeFileSync(binary, '')
  const offline = async () => {
    throw Error('Spotlight disabled')
  }
  assert.equal(await locations.findMacStudio(userApps, null, offline), undefined)
  assert.equal(await locations.findMacStudio(userApps, null, async () => [home, alternate]), alternate)
  assert.equal(await locations.findMacStudio(userApps, alternate, offline), alternate)
  assert.equal(locations.isStudioBundle(path.join(home, 'Other.app')), false)
  fs.mkdirSync(path.dirname(userApps[0]), { recursive: true })
  fs.writeFileSync(userApps[0], '')
  assert.equal(
    await locations.findMacStudio(userApps, null, offline),
    path.join(home, 'Applications', 'FUJIFILM X RAW STUDIO.app'),
  )
  assert.equal(await locations.findMacStudio(userApps, alternate, offline), alternate)
  assert.deepEqual(findProfiles(roots), [])
  const file = path.join(roots[1], 'X-T5', 'Reference.FP1')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, xml)
  assert.deepEqual(
    findProfiles(roots).map((p) => [p.file, p.device]),
    [[file, 'X-T5']],
  )
})
test('Windows looks up LocalAppData and Program Files', () => {
  const found = locations.studioLocations(
    'win32',
    { LOCALAPPDATA: 'C:/Local', ProgramFiles: 'C:/Program Files' },
    'C:/Roaming',
    'C:/Users/demo',
  )
  assert.equal(found.roots[0], 'C:\\Local\\com.fujifilm.denji\\X_RAW_STUDIO')
  assert.ok(found.executables[0].endsWith('FUJIFILM_X_RAW_STUDIO.exe'))
})
const source =
  'Film Simulation: Classic Chrome\nDR: DR200\nGrain: Weak, Large\nColor Chrome Effect: Off\nColor Chrome FX Blue: Strong\nWhite Balance: Daylight, +2 Red & ‑4 Blue\nHighlights: −1.5\nShadows +0.5\nColour: 2\nSharpness: -1\nISO N.R. -4\nClarity: 0'
const recipe = { name: 'Local 100', values: parseRecipe(source).values }
const props = ['ShootingCondition', 'WideDRange', 'WBShootCond', ...Object.keys(fields)]
const xml =
  '<?xml version="1.0"?><ConversionProfile><PropertyGroup device="X-T5" version="X-T5_0100" label="Reference"><Keep>original</Keep>' +
  props.map((k) => '<' + k + '>0</' + k + '>').join('') +
  '</PropertyGroup></ConversionProfile>'
test('read typical aliases, signed shifts and fractional tones', () => {
  assert.deepEqual(missing(recipe.values), [])
  assert.equal(recipe.values.HighlightTone, '-1.5')
  assert.equal(recipe.values.WBShiftB, '-4')
  assert.equal(recipe.values.NoisReduction, '-4')
})
test('unrecognized or conflicting settings stay incomplete', () => {
  assert.equal(parseRecipe('Clarity 1\nClarity 2').values.Clarity, undefined)
  assert.deepEqual(missing({ ...recipe.values, Color: '12', ShadowTone: '1.2' }), [
    'ShadowTone',
    'Color',
  ])
  assert.equal(parseRecipe('White Balance: 5400K, +3 Red & -4 Blue').values.WBColorTemp, '5400')
})
test('extract a table from a single article without site heading or comments', () => {
  const data = web.extract(
    '<h1>Blog</h1><article><h2 class="entry-title">Field notes — X</h2><table><tr><td>Film Simulation</td><td>Acros Yellow Filter</td></tr><tr><td>Grain Effect</td><td>Off</td></tr></table><aside>bad</aside></article>',
  )
  assert.equal(data.name, 'Field notes')
  assert.equal(parseRecipe(data.text).values.FilmSimulation, 'Acros Yellow Filter')
  assert.ok(!data.text.includes('bad'))
})
test('single recipe required', () =>
  assert.throws(() => web.extract('<article>first</article><article>second</article>')))
test('reject unrelated links and insecure redirects', () => {
  for (const url of [
    'http://film.recipes',
    'https://film.recipes.bad.example',
    'https://user@film.recipes',
    'https://localhost',
  ])
    assert.throws(() => web.validateURL(url))
})
test('template round trip preserves other metadata', () => {
  const result = generate(xml, recipe)
  assert.equal(profileInfo(result).label, recipe.name)
  assert.match(result, /<Keep>original<\/Keep>/)
  assert.match(result, /<FilmSimulation>Classic<\/FilmSimulation>/)
  assert.match(result, /<HighlightTone>-1.5<\/HighlightTone>/)
})
test('reject unknown formats, unsafe names and wrong model', () => {
  assert.throws(() => generate(xml.replace('X-T5', 'X-T4'), recipe))
  assert.throws(() => generate(xml, { ...recipe, name: '../test' }))
  assert.throws(() => generate(xml.replace('<Color>0</Color>', ''), recipe))
  assert.throws(() =>
    generate(xml, { ...recipe, values: { ...recipe.values, FilmSimulation: 'Reala Ace' } }),
  )
})
test('discover and install a new file without changing existing files', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fuji-recipe-manager-test-'))
  const sample = path.join(dir, 'reference.FP1')
  const output = path.join(dir, 'FRM - Local 100.FP1')
  t.after(() => {
    for (const file of [sample, output]) if (fs.existsSync(file)) fs.unlinkSync(file)
    fs.rmdirSync(dir)
  })
  fs.writeFileSync(sample, xml)
  install(sample, recipe)
  assert.equal(findProfiles([dir]).length, 2)
  assert.throws(() => install(sample, recipe), { code: 'EEXIST' })
  assert.equal(fs.readFileSync(sample, 'utf8'), xml)
})
import { initial, migrateFavorites, setFavorite } from '../src/library.js'
test('starter recipes never auto-favorite', () => {
  assert.equal(initial.filter((r) => r.favorite).length, 0)
})
test('only old preselected examples are cleared once and can be restored', () => {
  const saved = [...initial.map((r) => ({ ...r, favorite: true })), { id: 'custom', favorite: true }]
  const first = migrateFavorites(saved)
  assert.deepEqual(
    first.filter((r) => !r.favorite).map((r) => r.id),
    ['sample-0', 'sample-3', 'sample-5'],
  )
  const restored = first.map((r) => (r.favoriteOrigin === 'cleared' ? setFavorite(r, true) : r))
  assert.deepEqual(migrateFavorites(restored), restored)
  assert.ok(restored.every((r) => r.favorite))
  assert.equal(migrateFavorites([setFavorite(initial[0], false)])[0].favorite, false)
})
