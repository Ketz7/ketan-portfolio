// components/ascii/paint/masterpiece.js
// Image-based scenes: an old master on the gallery wall, re-drawn live in characters.
// Hover to hold a lantern up to it.

function loadImage(src) {
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = rej
    img.src = src
  })
}

/** Cover-fit a focus box of the image (fractions) into a W x H canvas. */
function coverCrop(img, W, H, box, filter) {
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d', { willReadFrequently: true })
  const [fx0, fy0, fx1, fy1] = box
  const bw = img.width * (fx1 - fx0), bh = img.height * (fy1 - fy0)
  const want = W / H
  let sw = bw, sh = bw / want
  if (sh > bh) { sh = bh; sw = bh * want }
  const sx = img.width * (fx0 + fx1) / 2 - sw / 2
  const sy = img.height * (fy0 + fy1) / 2 - sh / 2
  if (filter) ctx.filter = filter
  ctx.drawImage(img, Math.max(0, sx), Math.max(0, sy), sw, sh, 0, 0, W, H)
  ctx.filter = 'none'
  return c
}

/**
 * Monet's hand: a pond is mostly one blue, so luminance alone gives an even wall of letters.
 * Read the hue instead. Water is sparse horizontal strokes, pads are solid round marks, the
 * flowers are bright stars. A cell's brightness still picks the weight inside each family.
 */
export function lilyGlyph(x, y, L, r, g, b) {
  const mx = Math.max(r, g, b, 1), mn = Math.min(r, g, b)
  const sat = (mx - mn) / mx
  if (r > g * 1.15 && r > b * 1.05 && sat > 0.22) return L > 0.45 ? 42 : 38 // * &  flowers
  if (g >= b * 0.98 && g > r * 1.08 && sat > 0.18) {
    const pads = 'ooO0@'
    return pads.charCodeAt(Math.min(4, Math.floor(L * 5.5))) // lily pads
  }
  const ripple = '  .,-~='
  // stagger by row so the strokes read as horizontal brushwork, not a grid
  const k = Math.floor(L * 7.5 + (((y * 7 + (x >> 2)) % 3) - 1) * 0.35)
  return ripple.charCodeAt(Math.max(0, Math.min(6, k)))
}

/**
 * A conservator's underdrawing: line work, not a photograph. Graphite goes where the subject is
 * dark (hair, brows, eyes, shirt) and the contours; the bright wall stays blank paper.
 */
const EDGE = new Set([45, 47, 124, 92]) // - / | \ from the painter's Sobel pass
const HATCH = ' .:;+=x#%'
export function underdrawingGlyph(_x, _y, L, _r, _g, _b, code) {
  if (EDGE.has(code)) return code
  // measured on the photo: wall 0.64, skin 0.45, mouth 0.34, hair 0.28, eyes 0.22, shirt 0.08
  const d = (0.4 - L) / 0.32 // 0 = paper (skin and wall), 1 = darkest graphite
  if (d <= 0) return 32
  return HATCH.charCodeAt(Math.min(HATCH.length - 1, 1 + Math.floor(d * (HATCH.length - 1))))
}
/** Recolour the marks: warm graphite on dark paper, heavier marks brighter. */
export function underdrawingPost(cells) {
  for (let i = 0; i < cells.length; i += 4) {
    const c = cells[i + 3]
    if (c === 32) continue
    const w = EDGE.has(c) ? 1 : 0.45 + 0.55 * (HATCH.indexOf(String.fromCharCode(c)) / (HATCH.length - 1))
    cells[i] = 236 * w; cells[i + 1] = 206 * w; cells[i + 2] = 150 * w
  }
}

/**
 * @param {string} src
 * @param {{ name?: string, box?: number[], filter?: string, knobs?: object, glyph?: Function, post?: Function, vignette?: number[] }} [opts]
 *   knobs: painter overrides (underlay, edges, blackPoint…); glyph / post: per-cell glyph and colour hooks
 */
export function masterpieceScene(src, opts = {}) {
  return {
    name: opts.name || 'study.py',
    supersample: 3,
    underlay: 0.3,
    bloom: 0.5,
    bloomThreshold: 0.72,
    gridDots: 0.02,
    edges: 0.3,
    shimmer: 0.6,
    gamma: 0.95,
    blackPoint: 0.04,
    whitePoint: 0.9,
    ...opts.knobs,
    glyph: opts.glyph,
    post: opts.post,
    load: () => loadImage(src),
    init(W, H, img) {
      return { pic: coverCrop(img, W, H, opts.box || [0, 0, 1, 1], opts.filter || 'contrast(1.15) saturate(1.15) brightness(1.1)'), lamp: 0, lx: W / 2, ly: H / 2, L: Math.min(W, H) }
    },
    paint(ctx, W, H, _t, s, input, dt) {
      ctx.drawImage(s.pic, 0, 0)
      // the room light: slightly dim, so the lantern means something
      ctx.fillStyle = 'rgba(4,4,10,0.22)'
      ctx.fillRect(0, 0, W, H)
      if (opts.vignette) {
        // sink everything outside the subject into shadow, so the subject carries the glyphs
        const [vx, vy, vr] = opts.vignette
        const R = Math.max(W, H) * vr
        const v = ctx.createRadialGradient(W * vx, H * vy, R * 0.45, W * vx, H * vy, R)
        v.addColorStop(0, 'rgba(4,4,10,0)')
        v.addColorStop(1, 'rgba(4,4,10,0.92)')
        ctx.fillStyle = v
        ctx.fillRect(0, 0, W, H)
      }
      const p = input.pointer
      s.lamp += ((p.active ? 1 : 0) - s.lamp) * Math.min(1, dt * 3)
      if (p.active) { s.lx += (p.px - s.lx) * Math.min(1, dt * 8); s.ly += (p.py - s.ly) * Math.min(1, dt * 8) }
      if (s.lamp > 0.01) {
        const r = s.L * 0.42
        ctx.globalCompositeOperation = 'lighter'
        const g = ctx.createRadialGradient(s.lx, s.ly, 0, s.lx, s.ly, r)
        g.addColorStop(0, `rgba(255,200,120,${0.32 * s.lamp})`)
        g.addColorStop(1, 'rgba(255,170,90,0)')
        ctx.fillStyle = g
        ctx.fillRect(s.lx - r, s.ly - r, r * 2, r * 2)
        ctx.globalCompositeOperation = 'source-over'
      }
    },
  }
}
