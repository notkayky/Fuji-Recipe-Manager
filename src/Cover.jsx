import React, { useEffect, useState } from 'react'
import { Aperture, Film } from 'lucide-react'
import { monochrome } from '../desktop/recipe.mjs'
const palettes = [
  ['#186d54', '#e6e9c9', '#f5be4e'],
  ['#dc692c', '#ffe6ab', '#a43522'],
  ['#24425b', '#cfebeb', '#f08350'],
  ['#803a35', '#f8dec8', '#f2a94b'],
  ['#34353b', '#dfe1e6', '#8c94ad'],
]
export function Cover({ r }) {
  const [url, set] = useState('')
  useEffect(() => {
    let alive = true
    set('')
    if (r.custom)
      window.studio.cover(r.custom).then((x) => {
        if (alive) set(x)
      })
    return () => {
      alive = false
    }
  }, [r.custom])
  if (url) return <img alt="" src={url} />
  if (r.photo && !r.custom)
    return (
      <img
        className={(monochrome(r.values) ? 'mono ' : '') + r.photo}
        alt=""
        src={'./photos/' + r.photo + '.jpg'}
      />
    )
  const index = monochrome(r.values)
    ? 4
    : /fuji|reala/i.test(r.name + ' ' + r.values.FilmSimulation)
      ? 0
      : [...r.name].reduce((n, c) => n + c.charCodeAt(0), 0) % 4
  const [ink, paper, accent] = palettes[index]
  return (
    <div aria-hidden className="filmArt" style={{ '--tone': ink, '--paper': paper, '--stripe': accent }}>
      <div className="boxArt">
        <div className="boxHeader">
          <Aperture /> KAYCHROME <b>135 / 36</b>
        </div>
        <div className="boxName">{r.name || 'Custom recipe'}</div>
        <div className="filmStripe" />
        <div className="boxBottom">
          <Film />
          {r.values.FilmSimulation || 'Film recipe'}
          <b>{r.values.DynamicRange ? 'DR' + r.values.DynamicRange : '35mm'}</b>
        </div>
      </div>
    </div>
  )
}
