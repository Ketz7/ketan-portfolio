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
 * @param {string} src
 * @param {{ name?: string, box?: number[], filter?: string }} [opts]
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
    load: () => loadImage(src),
    init(W, H, img) {
      return { pic: coverCrop(img, W, H, opts.box || [0, 0, 1, 1], opts.filter || 'contrast(1.15) saturate(1.15) brightness(1.1)'), lamp: 0, lx: W / 2, ly: H / 2, L: Math.min(W, H) }
    },
    paint(ctx, W, H, t, s, input, dt) {
      ctx.drawImage(s.pic, 0, 0)
      // the room light: slightly dim, so the lantern means something
      ctx.fillStyle = 'rgba(4,4,10,0.22)'
      ctx.fillRect(0, 0, W, H)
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
