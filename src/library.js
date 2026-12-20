const covers = [
  ['Pacific Gold', 'ocean', 'Classic Chrome', 'Daylight', 4, -4, -1, 1, 2, 'Summer'],
  ['Tokyo Afterhours', 'tokyo', 'Classic Negative', 'Auto', 2, -3, -1, 2, 2, 'Street'],
  ['Silver Peaks', 'alps', 'Acros', 'Daylight', 0, 0, 1, 2, 0, 'Monochrome'],
  ['Kyoto Spring', 'kyoto', 'Astia', 'Daylight', 2, -2, -1, -1, 1, 'Street'],
  ['Desert Fade', 'desert', 'Classic Chrome', 'Shade', 2, -3, -2, -1, -1, 'Summer'],
  ['Alpine Mist', 'lake', 'Provia', 'Auto', -1, -1, -1, 0, -2, 'Travel'],
  ['Midtown 400', 'street', 'Monochrome', 'Auto', 0, 0, 1, 2, 0, 'Monochrome'],
  ['Electric Blue', 'car', 'Velvia', 'Auto', -2, 2, 0, 1, 1, 'Street'],
  ['Sunday Drive', 'canyon', 'Nostalgic Neg.', 'Daylight', 3, -3, -1, 0, 1, 'Travel'],
  ['Sea Glass', 'palm', 'Provia', 'Daylight', -2, 2, -1, -1, 0, 'Summer'],
  ['Neon Dusk', 'city', 'Eterna', 'Auto', 2, -2, 0, 2, 3, 'Street'],
  ['West Coast', 'coast', 'Classic Chrome', 'Daylight', 3, -3, -1, 2, 1, 'Travel'],
]
export const initial = covers.map(([name, photo, film, wb, r, b, h, sh, c, collection], i) => ({
  id: 'sample-' + i,
  name,
  photo,
  collection,
  sample: true,
  favorite: false,
  values: {
    FilmSimulation: film,
    DynamicRange: '200',
    GrainEffect: 'Weak',
    GrainEffectSize: 'Small',
    ChromeEffect: 'Weak',
    ColorChromeBlue: 'Off',
    WhiteBalance: wb,
    WBShiftR: String(r),
    WBShiftB: String(b),
    HighlightTone: String(h),
    ShadowTone: String(sh),
    Color: String(c),
    Sharpness: '-1',
    NoisReduction: '-4',
    Clarity: '0',
  },
}))
// Only v0.1.0 preselected these three examples. A stored decision always wins.
const legacyHearts = new Set(['sample-0', 'sample-3', 'sample-5'])
export function migrateFavorites(recipes) {
  return recipes.map((r) => {
    if (!r.sample || !legacyHearts.has(r.id) || r.favoriteOrigin) return r
    return { ...r, favorite: false, favoriteOrigin: r.favorite ? 'cleared' : 'manual' }
  })
}
export function setFavorite(r, favorite) {
  return { ...r, favorite, favoriteOrigin: 'manual' }
}
