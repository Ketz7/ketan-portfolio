import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// Cinzel Bold for build-time images (social card, icons). Satori needs TTF/OTF, not WOFF2, so a
// TrueType copy is committed in app/fonts (see scripts/fetch-fonts.mjs). Any failure returns
// null and the image falls back to the default font: a build never breaks on a font.
export async function loadCinzel(weight: 700 = 700): Promise<ArrayBuffer | null> {
  try {
    const buf = await readFile(join(process.cwd(), 'app', 'fonts', `cinzel-${weight}.ttf`))
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer
  } catch {
    return null
  }
}
