import fs from 'node:fs'
import path from 'node:path'
import { XMLParser, XMLValidator } from 'fast-xml-parser'
import { fields, missing, active, monochrome } from './recipe.mjs'

const parser = new XMLParser({ ignoreAttributes: false, parseTagValue: false, processEntities: false })
export function profileInfo(xml) {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml) || XMLValidator.validate(xml) !== true)
    throw Error('Invalid profile XML')
  const group = parser.parse(xml).ConversionProfile?.PropertyGroup
  if (!group?.['@_device'] || !group.FilmSimulation) throw Error('Missing profile metadata')
  return {
    device: group['@_device'],
    label: group['@_label'],
    simulation: group.FilmSimulation,
    version: group['@_version'],
  }
}
export function findProfiles(roots) {
  const found = []
  function visit(base, depth) {
    let entries
    try {
      entries = fs.readdirSync(base, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const file = path.join(base, entry.name)
      if (entry.isDirectory() && depth > 0) visit(file, depth - 1)
      if (!entry.isFile() || !/[.]fp1$/i.test(file)) continue
      try {
        if (fs.statSync(file).size > 128000) continue
        found.push({ ...profileInfo(fs.readFileSync(file, 'utf8')), file })
      } catch {
        /* Ignore incomplete and unsupported profiles. */
      }
    }
  }
  for (const root of new Set(roots)) visit(root, 3)
  return found
}
// Keep device metadata and unknown elements byte-for-byte. Never synthesize camera IDs.
export function generate(xml, recipe) {
  const info = profileInfo(xml)
  if (info.device !== 'X-T5' || !/^X-T5_\d+$/.test(info.version))
    throw Error('Use an X-T5 template saved in X RAW STUDIO.')
  const s = recipe.values
  if (missing(s).length) throw Error('Complete the highlighted fields first.')
  const label = recipe.name.trim()
  if (!/^[a-zA-Z0-9][a-zA-Z0-9 _.-]{0,39}$/.test(label))
    throw Error(
      'For FP1 use up to 40 letters, digits, spaces, dots, underscores or hyphens. Begin with a letter or digit.',
    )
  if (!/<PropertyGroup\b[^>]*\blabel="[^"]*"/.test(xml)) throw Error('The template needs a label.')
  if (monochrome(s))
    throw Error('Monochrome profiles need additional tone settings. Save to your library for now.')
  const film = { 'Classic Chrome': 'Classic', Provia: 'Provia', Velvia: 'Velvia', Astia: 'Astia' }[
    s.FilmSimulation
  ]
  if (
    !film ||
    !['Daylight', 'Shade', 'Auto', 'Temperature'].includes(s.WhiteBalance) ||
    s.DynamicRange === 'Auto'
  )
    throw Error(
      'This prototype supports Classic Chrome, Provia, Velvia and Astia with fixed DR and Auto, Daylight, Shade or Kelvin WB.',
    )
  const changes = { ShootingCondition: 'OFF', WBShootCond: 'OFF', WideDRange: '0' }
  for (const key of Object.keys(fields)) {
    if (!active(key, s)) continue
    let value = s[key]
    if (key === 'FilmSimulation') value = film
    if (key === 'WBColorTemp') value += 'K'
    if (['ChromeEffect', 'ColorChromeBlue', 'GrainEffect', 'GrainEffectSize'].includes(key))
      value = value.toUpperCase()
    changes[key] = value
  }
  let output = xml.replace(/(<PropertyGroup\b[^>]*\blabel=")[^"]*"/, '$1' + label + '"')
  for (const [key, value] of Object.entries(changes)) {
    const pattern = new RegExp('<' + key + '>[^<]*</' + key + '>', 'g')
    if (output.match(pattern)?.length !== 1) throw Error('Unsupported template field: ' + key)
    output = output.replace(pattern, '<' + key + '>' + value + '</' + key + '>')
  }
  if (profileInfo(output).label !== label) throw Error('Profile validation failed.')
  return output
}
export function install(template, recipe) {
  const source = fs.readFileSync(template, 'utf8')
  const xml = generate(source, recipe)
  const target = path.join(path.dirname(template), 'Kaychrome - ' + recipe.name.trim() + '.FP1')
  fs.writeFileSync(target, xml, { flag: 'wx' })
  return path.basename(target)
}
