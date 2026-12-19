// components/ascii/paint/masterpiece.js
// Image-based scenes: a painting (or a photo) re-drawn live in characters.
//   masterpieceScene: an old master on the gallery wall. Hover to hold a lantern up to it.
//   portraitScene:    the self-portrait. The wall behind is removed, the face gets the full
//                     glyph range, it decodes in once, and scrambles under the cursor.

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

/** @param {string} src */
export function portraitScene(src) {
  return {
    name: 'whoami.py',
    supersample: 3,
    underlay: 0.18,
    bloom: 0.35,
    bloomThreshold: 0.8,
    gridDots: 0.03,
    edges: 0.22,
    shimmer: 0.5,
    gamma: 0.9,
    blackPoint: 0.05,
    whitePoint: 0.97,
    load: () => loadImage(src),
    init(W, H, img) {
      // tight on the head and shoulders, so the face spans most of the frame
      const photo = coverCrop(img, W, H, [0.2, 0.24, 0.84, 0.86])
      const ctx = photo.getContext('2d', { willReadFrequently: true })
      const im = ctx.getImageData(0, 0, W, H)
      const px = im.data
      const n = W * H
      const lum = new Float32Array(n)
      const wall = new Uint8Array(n)
      for (let i = 0; i < n; i++) {
        const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2]
        const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
        const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255
        lum[i] = L
        wall[i] = L > 0.62 || (L > 0.4 && sat < 0.09) ? 1 : 0
      }
      // keep only what is connected to the face (drops the door frame and wall shading)
      const keep = new Uint8Array(n)
      const stack = [Math.floor(H * 0.45) * W + Math.floor(W / 2)]
      while (stack.length) {
        const i = stack.pop()
        if (keep[i] || wall[i]) continue
        keep[i] = 1
        const x = i % W, y = (i / W) | 0
        if (x > 0) stack.push(i - 1)
        if (x < W - 1) stack.push(i + 1)
        if (y > 0) stack.push(i - W)
        if (y < H - 1) stack.push(i + W)
      }
      // levels from the subject only: the face gets the full glyph range
      const vals = []
      for (let i = 0; i < n; i += 3) if (keep[i]) vals.push(lum[i])
      vals.sort((a, b) => a - b)
      const lo = vals[Math.floor(vals.length * 0.04)] ?? 0
      const hi = vals[Math.floor(vals.length * 0.985)] ?? 1
      for (let i = 0; i < n; i++) {
        if (!keep[i]) { px[i * 4 + 3] = 0; continue }
        const k = Math.min(1, Math.max(0, (lum[i] - lo) / (hi - lo || 1)))
        const v = 0.16 + 0.84 * Math.pow(k, 0.85) // hair and shirt keep a faint texture
        const s = v / Math.max(lum[i], 0.02)
        // keep the skin's hue, nudge shadows cool and highlights warm
        px[i * 4] = Math.min(255, px[i * 4] * s * 0.95 + 18 * k)
        px[i * 4 + 1] = Math.min(255, px[i * 4 + 1] * s * 0.92 + 10)
        px[i * 4 + 2] = Math.min(255, px[i * 4 + 2] * s * 0.9 + 14 * (1 - k))
      }
      ctx.putImageData(im, 0, 0)
      return { photo, born: null, ptr: null, L: Math.min(W, H) }
    },
    paint(ctx, W, H, t, s, input) {
      if (s.born === null) s.born = t
      s.ptr = input.pointer
      ctx.fillStyle = '#05070a'
      ctx.fillRect(0, 0, W, H)
      ctx.drawImage(s.photo, 0, 0)
      // decode in once, top to bottom, with a scanline
      const reveal = (t - s.born) / 1.8
      if (reveal < 1.1) {
        const y = reveal * H
        ctx.fillStyle = '#05070a'
        ctx.fillRect(0, y, W, H - y)
        ctx.fillStyle = 'rgba(120,255,230,0.9)'
        ctx.fillRect(0, y - H * 0.012, W, H * 0.012)
      }
      // a warm patch where the cursor is (the scramble happens in glyph())
      const p = input.pointer
      if (p.active) {
        const r = s.L * 0.16
        ctx.globalCompositeOperation = 'lighter'
        const g = ctx.createRadialGradient(p.px, p.py, 0, p.px, p.py, r)
        g.addColorStop(0, 'rgba(255,107,107,0.55)')
        g.addColorStop(1, 'rgba(255,107,107,0)')
        ctx.fillStyle = g
        ctx.fillRect(p.px - r, p.py - r, r * 2, r * 2)
        ctx.globalCompositeOperation = 'source-over'
      }
    },
    glyph(x, y, _L, _r, _g, _b, code, s, t) {
      const p = s.ptr
      if (!p || !p.active || code === 32) return undefined
      const d = Math.hypot((x - p.x) * 0.5, y - p.y)
      if (d > 5) return undefined
      return 33 + Math.floor(((Math.sin(x * 12.9898 + y * 78.233 + Math.floor(t * 18)) * 43758.5453) % 1 + 1) % 1 * 90)
    },
  }
}
