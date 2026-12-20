export const fields = {
  FilmSimulation: [
    'Film simulation',
    [
      'Classic Chrome',
      'Classic Negative',
      'Provia',
      'Velvia',
      'Astia',
      'Nostalgic Neg.',
      'Reala Ace',
      'Acros',
      'Eterna',
      'Pro Neg. Hi',
      'Pro Neg. Std',
      'Monochrome',
      'Eterna Bleach Bypass',
      'Sepia',
    ],
  ],
  DynamicRange: ['Dynamic range', ['100', '200', '400', 'Auto']],
  GrainEffect: ['Grain effect', ['Off', 'Weak', 'Strong']],
  GrainEffectSize: ['Grain size', ['Small', 'Large']],
  ChromeEffect: ['Color Chrome effect', ['Off', 'Weak', 'Strong']],
  ColorChromeBlue: ['Color Chrome FX Blue', ['Off', 'Weak', 'Strong']],
  WhiteBalance: [
    'White balance',
    [
      'Auto',
      'Daylight',
      'Shade',
      'Incandescent',
      'Underwater',
      'Fluorescent 1',
      'Fluorescent 2',
      'Fluorescent 3',
      'Temperature',
      'White Priority',
      'Ambience Priority',
    ],
  ],
  WBColorTemp: ['Temperature (K)', 2000, 10000],
  WBShiftR: ['Red shift', -9, 9],
  WBShiftB: ['Blue shift', -9, 9],
  HighlightTone: ['Highlight', -2, 4, 0.5],
  ShadowTone: ['Shadow', -2, 4, 0.5],
  Color: ['Color', -4, 4],
  Sharpness: ['Sharpness', -4, 4],
  NoisReduction: ['High ISO NR', -4, 4],
  Clarity: ['Clarity', -5, 5],
}
fields.FilmSimulation[1].push('Acros Yellow Filter', 'Acros Red Filter', 'Acros Green Filter')
export const monochrome = (s) => /^(Acros|Monochrome|Sepia)/.test(s.FilmSimulation)
export function active(key, s) {
  if (key === 'WBColorTemp') return s.WhiteBalance === 'Temperature'
  if (key === 'GrainEffectSize') return s.GrainEffect !== 'Off'
  if (monochrome(s) && ['ChromeEffect', 'ColorChromeBlue', 'Color'].includes(key)) return false
  return true
}
export function missing(s) {
  return Object.keys(fields).filter((k) => {
    if (!active(k, s)) return false
    const [, options, max, step = 1] = fields[k],
      v = s[k]
    return Array.isArray(options)
      ? !options.includes(v)
      : !/^[-+]?\d+(\.\d+)?$/.test(v) || +v < options || +v > max || !Number.isInteger(+v / step)
  })
}
const keys = {
  FilmSimulation: 'film simulation|film sim|simulation',
  DynamicRange: 'dynamic range|dr',
  GrainEffect: 'grain effect|grain',
  GrainEffectSize: 'grain (?:effect )?size',
  ColorChromeBlue: 'colou?r chrome (?:fx |effect )?blue|col\\.? chr\\.? blue|ccfx blue',
  ChromeEffect: 'colou?r chrome(?: effect)?|col\\.? chr\\.? effect',
  WhiteBalance: 'white balance|wb',
  WBShiftR: 'red shift|wb shift r',
  WBShiftB: 'blue shift|wb shift b',
  WBColorTemp: 'colou?r temperature|temperature',
  HighlightTone: 'highlights?(?: tone)?',
  ShadowTone: 'shadows?(?: tone)?',
  Color: 'colou?r|saturation',
  Sharpness: 'sharpness',
  NoisReduction: '(?:high )?(?:iso )?(?:n\\.?r\\.?|noise reduction)',
  Clarity: 'clarity',
}
const clean = (v) =>
  v
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/^classicneg$/, 'classicnegative')
    .replace(/^nostalgicnegative$/, 'nostalgicneg')
export function parseRecipe(text) {
  const values = {},
    warnings = [],
    seen = new Set()
  const put = (key, v) => {
    if (v == null || v === '') return
    if (seen.has(key) && values[key] !== v) {
      delete values[key]
      warnings.push('Conflicting ' + fields[key][0] + ' values')
    } else values[key] = v
    seen.add(key)
  }
  const lines = text
    .normalize('NFKC')
    .replace(/[‐‑‒–—−]/g, '-')
    .split(/[\r\n;]+/)
    .map((x) =>
      x
        .trim()
        .replace(/^[•*]\s*/, '')
        .replace(/\s+/g, ' '),
    )
    .filter(Boolean)
  for (let i = 0; i < lines.length; i++) {
    for (const [k, re] of Object.entries(keys)) {
      const match = lines[i].match(new RegExp('^(?:' + re + ')(?:\\s*[:=]\\s*|\\s+|$)(.*)$', 'i'))
      if (!match) continue
      const value = match[1] || lines[i + 1] || ''
      let v = value
      if (k === 'GrainEffect') {
        const size = value.match(/\b(small|large)\b/i)?.[1]
        if (size) put('GrainEffectSize', clean(size) === 'small' ? 'Small' : 'Large')
        v = value.split(/[, /]/)[0]
      }
      if (k === 'WhiteBalance') {
        for (const [name, key] of [
          ['Red', 'WBShiftR'],
          ['Blue', 'WBShiftB'],
        ]) {
          const shift =
            value.match(new RegExp('([+-]?\\s*\\d+)\\s*' + name + '\\b', 'i'))?.[1] ||
            value.match(new RegExp(name + '\\s*:?\\s*([+-]?\\s*\\d+)', 'i'))?.[1]
          if (shift) put(key, String(Number(shift.replace(/\s/g, ''))))
        }
        const temp = value.match(/^(\d{4,5})\s*K/i)
        if (temp) {
          put('WBColorTemp', temp[1])
          v = 'Temperature'
        } else v = value.split(/[,(&]|[+-]\s*\d/)[0].trim()
      }
      if (k === 'DynamicRange') v = value.replace(/^dr\s*/i, '').replace(/%$/, '')
      const options = fields[k][1]
      const parsed = Array.isArray(options)
        ? options.find((x) => clean(x) === clean(v))
        : /^[+-]?\d+(\.\d+)?$/.test(v)
          ? String(Number(v))
          : undefined
      if (parsed === undefined) warnings.push(fields[k][0] + ' needs review')
      else put(k, parsed)
      break
    }
  }
  return { values, warnings: [...new Set(warnings)] }
}
