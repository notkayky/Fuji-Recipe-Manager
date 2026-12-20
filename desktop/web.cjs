const { load } = require('cheerio')
const sources = require('./sources.json').map((site) => new URL(site.url).hostname)
function validateURL(input) {
  const u = new URL(input)
  if (
    u.protocol !== 'https:' ||
    u.port ||
    u.username ||
    u.password ||
    !sources.includes(u.hostname.replace(/^www\./, ''))
  )
    throw Error(
      'Use an HTTPS recipe link from Fuji X Weekly or Film Recipes, or paste the settings instead.',
    )
  u.hash = ''
  return u
}
function extract(html) {
  const $ = load(html)
  $('script,style,noscript,svg,figure,nav,footer,aside,.comments-area,#comments,.sharedaddy').remove()
  const name =
    $('article .entry-title, h1.entry-title').first().text().trim() ||
    $('title').text().split('|')[0].trim() ||
    $('h1').first().text().trim()
  const block = $('.entry-content').length
    ? $('.entry-content')
    : $('article').length
      ? $('article')
      : $('body')
  if (block.length !== 1) throw Error('Open one recipe article or paste the settings for one recipe.')
  block.find('br').replaceWith('\n')
  block.find('td,th').each((_, e) => $(e).after(' '))
  block.find('p,tr,div,li,h2,h3').each((_, e) => {
    $(e).before('\n').after('\n')
  })
  const lines = block
    .text()
    .split(/\n/)
    .map((x) => x.trim())
    .filter(Boolean)
  const starts = lines.flatMap((x, i) => (/^film sim(?:ulation)?\b\s*[:\s]/i.test(x) ? [i] : []))
  if (starts.length > 1) throw Error('Multiple settings blocks found. Paste just one recipe.')
  const start = starts[0] ?? 0
  return {
    name: name.split(/\s+[—–|]\s+| film recipe settings/i)[0].slice(0, 90),
    text: lines
      .slice(start, start + 40)
      .join('\n')
      .slice(0, 6500),
  }
}
async function fromWeb(input) {
  let url = validateURL(input)
  const signal = AbortSignal.timeout(15000)
  for (let i = 0; i < 4; i++) {
    const res = await fetch(url, {
      signal,
      redirect: 'manual',
      headers: { 'user-agent': 'FujiRecipeManager/0.1 (desktop recipe reader)' },
    })
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      await res.body?.cancel()
      url = validateURL(new URL(res.headers.get('location'), url))
      continue
    }
    if (!res.ok || !res.headers.get('content-type')?.includes('text/html'))
      throw Error('Could not read this article. Try pasting the recipe text.')
    const chunks = []
    let length = 0
    for await (const part of res.body) {
      length += part.length
      if (length > 4000000) throw Error('Page too large. Paste the settings instead.')
      chunks.push(part)
    }
    return { ...extract(Buffer.concat(chunks).toString()), url: url.href }
  }
  throw Error('Too many redirects. Paste the recipe text instead.')
}
module.exports = { extract, fromWeb, validateURL }
