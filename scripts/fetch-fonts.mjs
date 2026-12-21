// scripts/fetch-fonts.mjs
// Downloads the site's typefaces (latin subset) into app/fonts so builds never call Google Fonts.
// Google sometimes answers with /l/font?kit=… URLs that next/font/google can't parse under
// Turbopack, which failed roughly one build in three. Self-hosting removes that network step.
// Re-run only when weights or families change:  node scripts/fetch-fonts.mjs
import { mkdir, writeFile } from 'node:fs/promises'

const WOFF2_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
// an old Safari gets TrueType back, which Satori (social card, icons) needs
const TTF_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_6_8) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1'

const FAMILIES = [
  { slug: 'cinzel', query: 'Cinzel:wght@400;600;700' },
  { slug: 'inter', query: 'Inter:wght@400;500;600' },
  { slug: 'space-mono', query: 'Space+Mono:wght@400;700' },
  { slug: 'newsreader', query: 'Newsreader:ital,wght@0,400;0,500;1,400;1,500' },
  { slug: 'anton', query: 'Anton' },
]

const OUT = new URL('../app/fonts/', import.meta.url)

async function css(query, ua) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(`https://fonts.googleapis.com/css2?family=${query}&display=swap`, {
      headers: { 'User-Agent': ua },
    })
    if (res.ok) return res.text()
  }
  throw new Error(`Google Fonts CSS failed for ${query}`)
}

async function save(url, name) {
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer())
  await writeFile(new URL(name, OUT), buf)
  console.log(`  ${name}  ${(buf.length / 1024).toFixed(1)} KB`)
}

await mkdir(OUT, { recursive: true })

for (const { slug, query } of FAMILIES) {
  console.log(slug)
  const text = await css(query, WOFF2_UA)
  // keep only the latin block of each @font-face (the comment precedes the rule)
  const blocks = [...text.matchAll(/\/\* latin \*\/\s*@font-face\s*{([^}]*)}/g)].map((m) => m[1])
  const seen = new Map() // a variable font shares one file across weights
  for (const b of blocks) {
    const style = b.match(/font-style:\s*(\w+)/)[1]
    const weight = b.match(/font-weight:\s*(\d+)/)[1]
    const url = b.match(/url\(([^)]+)\)/)[1]
    if (!seen.has(url)) seen.set(url, { style, weights: [] })
    seen.get(url).weights.push(weight)
  }
  for (const [url, { style, weights }] of seen) {
    const w = weights.length > 1 ? `${weights[0]}-${weights.at(-1)}` : weights[0]
    await save(url, `${slug}-${w}${style === 'italic' ? '-italic' : ''}.woff2`)
  }
}

// Cinzel Bold as TrueType for next/og
const ttfCss = await css('Cinzel:wght@700', TTF_UA)
await save(ttfCss.match(/url\(([^)]+)\) format\('truetype'\)/)[1], 'cinzel-700.ttf')
