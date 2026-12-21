// Cinzel for build-time images (social card, icons). Satori needs TTF/OTF, not WOFF2, so ask
// Google Fonts with an old browser's user agent, which gets TrueType back. Any failure returns
// null and the image falls back to the default font: a build never breaks on a font fetch.
export async function loadCinzel(weight = 700): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=Cinzel:wght@${weight}`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_6_8) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1' },
    }).then((r) => r.text())
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1]
    if (!url) return null
    return await fetch(url).then((r) => r.arrayBuffer())
  } catch {
    return null
  }
}
