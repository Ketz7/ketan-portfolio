// components/ascii/gl/painter.js
// Turns a painted scene into per-cell data for the renderer:
//   1. scene.paint() draws a normal picture (gradients, shapes, glow) at ~2x cell resolution
//   2. it is averaged down to one pixel per cell ("integrate each dot")
//   3. each cell gets an ink colour and a glyph: alphabet by brightness, slashes along
//      edges, slow shimmer, plus optional displacement (the "pixel shifting")
//   4. blurred copies feed the underlay, the frost and the bloom

import { RAMP } from '../scenes'

const DEFAULT_ALPHABET = " .'`,:;-~=+*xoaecszuvnrYVXUJ%#8&0@MW"

function hash(x, y, z = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

// separable box blur on an interleaved RGB Uint8 buffer, in place, via a float scratch
function boxBlur(src, dst, w, h, r, tmp) {
  const inv = 1 / (2 * r + 1)
  for (let y = 0; y < h; y++) {
    for (let c = 0; c < 3; c++) {
      let acc = 0
      for (let k = -r; k <= r; k++) acc += src[(y * w + Math.min(w - 1, Math.max(0, k))) * 3 + c]
      for (let x = 0; x < w; x++) {
        tmp[(y * w + x) * 3 + c] = acc * inv
        const a = Math.min(w - 1, x + r + 1), b = Math.max(0, x - r)
        acc += src[(y * w + a) * 3 + c] - src[(y * w + b) * 3 + c]
      }
    }
  }
  for (let x = 0; x < w; x++) {
    for (let c = 0; c < 3; c++) {
      let acc = 0
      for (let k = -r; k <= r; k++) acc += tmp[(Math.min(h - 1, Math.max(0, k)) * w + x) * 3 + c]
      for (let y = 0; y < h; y++) {
        dst[(y * w + x) * 3 + c] = acc * inv
        const a = Math.min(h - 1, y + r + 1), b = Math.max(0, y - r)
        acc += tmp[(a * w + x) * 3 + c] - tmp[(b * w + x) * 3 + c]
      }
    }
  }
}

export function createPainter(scene) {
  let cols = 0, rows = 0, W = 0, H = 0
  let paintCanvas, paintCtx, small, smallCtx
  let state = null
  let cells, soft, blur, bloom, bright, tmpA, tmpB, mask, maskF, base, lum, legacy
  let drops = []
  let lastT = 0

  function resize(c, r, aspect, asset) {
    cols = c; rows = r
    const S = scene.supersample || 2
    W = cols * S
    H = Math.round(rows * aspect * S)
    const n = cols * rows
    cells = new Uint8Array(n * 4)
    soft = new Uint8Array(n * 3)
    blur = new Uint8Array(n * 3)
    bloom = new Uint8Array(n * 3)
    bright = new Uint8Array(n * 3)
    tmpA = new Uint8Array(n * 3)
    tmpB = new Float32Array(n * 3)
    lum = new Float32Array(n)
    mask = new Uint8Array(n)
    maskF = new Float32Array(n)
    base = new Float32Array(n)
    drops = []
    if (scene.frame) {
      // legacy cell-buffer scenes (scenes.js) skip painting
      legacy = { cols, rows, b: new Float32Array(n), r: new Uint8ClampedArray(n), g: new Uint8ClampedArray(n), bl: new Uint8ClampedArray(n), ch: new Uint16Array(n) }
      state = scene.init(cols, rows, asset)
    } else {
      paintCanvas = document.createElement('canvas')
      paintCanvas.width = W; paintCanvas.height = H
      paintCtx = paintCanvas.getContext('2d', { willReadFrequently: true })
      small = document.createElement('canvas')
      small.width = cols; small.height = rows
      smallCtx = small.getContext('2d', { willReadFrequently: true })
      smallCtx.imageSmoothingEnabled = true
      smallCtx.imageSmoothingQuality = 'high'
      state = scene.init(W, H, asset)
    }
    // frost baseline: how clear the glass is when nobody touches it
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = y * cols + x
      base[i] = scene.frostBaseline ? scene.frostBaseline(x / cols, y / rows) : 0
      maskF[i] = base[i]
    }
    return { W, H }
  }

  function frostStep(t, dt, input) {
    const p = input.pointer
    if (p.active) {
      const R = scene.wipeRadius || 5
      const x0 = Math.floor(p.x - R * 1.8), x1 = Math.ceil(p.x + R * 1.8)
      const y0 = Math.floor(p.y - R), y1 = Math.ceil(p.y + R)
      for (let y = Math.max(0, y0); y <= Math.min(rows - 1, y1); y++) {
        for (let x = Math.max(0, x0); x <= Math.min(cols - 1, x1); x++) {
          const d = Math.hypot((x - p.x) / 1.8, y - p.y) / R
          if (d < 1) {
            const i = y * cols + x
            const k = 1 - d * d
            maskF[i] = Math.min(1, maskF[i] + k * 0.35)
            // condensation gathers at the bottom of a wipe and runs down
            if (!scene.reveal && d > 0.8 && y > p.y && Math.random() < 0.004) drops.push({ x, y, v: 2 + Math.random() * 4, life: 1 })
          }
        }
      }
    }
    // the glass slowly fogs back up
    const regrow = scene.frostRegrow ?? 0.07
    for (let i = 0; i < maskF.length; i++) {
      if (maskF[i] > base[i]) maskF[i] -= (maskF[i] - base[i]) * Math.min(1, dt * regrow)
      else maskF[i] += (base[i] - maskF[i]) * Math.min(1, dt * 0.5)
    }
    for (const d of drops) {
      d.y += d.v * dt
      d.x += (Math.random() - 0.5) * 0.3
      d.v = Math.min(9, d.v + dt * 2)
      d.life -= dt * 0.15
      const x = Math.round(d.x), y = Math.round(d.y)
      if (y >= 0 && y < rows && x >= 0 && x < cols) maskF[y * cols + x] = Math.max(maskF[y * cols + x], 0.95)
    }
    drops = drops.filter((d) => d.y < rows && d.life > 0)
    for (let i = 0; i < maskF.length; i++) mask[i] = maskF[i] * 255
  }

  function frame(t, input) {
    const dt = Math.min(0.1, Math.max(0, t - lastT)); lastT = t
    const n = cols * rows
    const alphabet = scene.alphabet || DEFAULT_ALPHABET
    const A = alphabet.length - 1

    if (legacy) {
      scene.frame(legacy, state, t, input.pointer)
      for (let i = 0; i < n; i++) {
        const b = legacy.b[i], k = 0.35 + 0.65 * Math.min(1, b)
        let code = legacy.ch[i]
        if (!code) code = RAMP.charCodeAt(Math.min(RAMP.length - 1, Math.round(b * (RAMP.length - 1))))
        if (b < 0.04 && !legacy.ch[i]) code = 32
        cells[i * 4] = legacy.r[i] * k; cells[i * 4 + 1] = legacy.g[i] * k; cells[i * 4 + 2] = legacy.bl[i] * k
        cells[i * 4 + 3] = code > 126 ? 63 : code
        soft[i * 3] = legacy.r[i] * b; soft[i * 3 + 1] = legacy.g[i] * b; soft[i * 3 + 2] = legacy.bl[i] * b
        lum[i] = b
      }
    } else {
      // 1. paint
      paintCtx.setTransform(1, 0, 0, 1, 0, 0)
      paintCtx.globalCompositeOperation = 'source-over'
      paintCtx.globalAlpha = 1
      paintCtx.filter = 'none'
      scene.paint(paintCtx, W, H, t, state, input, dt)
      // 2. integrate each dot
      smallCtx.clearRect(0, 0, cols, rows)
      smallCtx.drawImage(paintCanvas, 0, 0, cols, rows)
      const px = smallCtx.getImageData(0, 0, cols, rows).data
      const disp = scene.displace
      const gamma = scene.gamma ?? 1
      const shimmer = scene.shimmer ?? 1.2
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          let j = i
          if (disp) {
            const d = disp(x, y, t, state, cols, rows)
            if (d) {
              const sx = Math.min(cols - 1, Math.max(0, Math.round(x + d[0])))
              const sy = Math.min(rows - 1, Math.max(0, Math.round(y + d[1])))
              j = sy * cols + sx
            }
          }
          const r = px[j * 4], g = px[j * 4 + 1], b = px[j * 4 + 2]
          soft[i * 3] = r; soft[i * 3 + 1] = g; soft[i * 3 + 2] = b
          lum[i] = Math.pow((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255, gamma)
        }
      }
      // 3. glyphs
      const edges = scene.edges ?? 0.22
      const ink = scene.ink ?? 1.25
      const bp = scene.blackPoint ?? 0
      const wp = scene.whitePoint ?? 1
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          const L = lum[i]
          let code
          // brightness band, with a slow per-cell shimmer between neighbours
          const h = hash(x, y)
          const jit = (hash(x, y, Math.floor(t * 0.7 + h * 13)) - 0.5) * shimmer
          const Lb = Math.min(1, Math.max(0, (L - bp) / (wp - bp)))
          const band = Lb <= 0 ? 0 : Math.max(0, Math.min(A, Math.round(Lb * A + jit)))
          code = alphabet.charCodeAt(band)
          // structure: slashes follow strong edges
          if (edges && x > 0 && y > 0 && x < cols - 1 && y < rows - 1 && L > 0.1) {
            const gx = lum[i + 1] - lum[i - 1] + 0.5 * (lum[i - cols + 1] - lum[i - cols - 1] + lum[i + cols + 1] - lum[i + cols - 1])
            const gy = lum[i + cols] - lum[i - cols] + 0.5 * (lum[i + cols - 1] - lum[i - cols - 1] + lum[i + cols + 1] - lum[i - cols + 1])
            const mag = Math.hypot(gx, gy)
            if (mag > edges && h > 0.25) {
              // gradient angle: 0 = horizontal edge, 90 = vertical edge, 45 = '/', 135 = '\'
              let a = (Math.atan2(gx, gy) * 180) / Math.PI
              a = ((a % 180) + 180) % 180
              code = a < 22.5 || a >= 157.5 ? 45 : a < 67.5 ? 47 : a < 112.5 ? 124 : 92
            }
          }
          if (scene.glyph) code = scene.glyph(x, y, L, soft[i * 3], soft[i * 3 + 1], soft[i * 3 + 2], code, state, t) ?? code
          // ink: keep the hue, but let brightness follow luminance hard (dim ember -> cream-white)
          const r0 = soft[i * 3], g0 = soft[i * 3 + 1], b0 = soft[i * 3 + 2]
          const mx = Math.max(r0, g0, b0, 1)
          const Lk = Lb
          const v = Math.min(1.15, 0.1 + ink * 0.8 * Math.pow(Lk, 0.9)) * 255
          const hot = Math.max(0, (Lk - 0.72) / 0.28) * 0.55
          cells[i * 4] = Math.min(255, (r0 / mx) * v * (1 - hot) + 255 * hot)
          cells[i * 4 + 1] = Math.min(255, (g0 / mx) * v * (1 - hot) + 250 * hot)
          cells[i * 4 + 2] = Math.min(255, (b0 / mx) * v * (1 - hot) + 240 * hot)
          cells[i * 4 + 3] = code
        }
      }
      if (scene.post) scene.post(cells, soft, cols, rows, state, t)
    }

    // 4. blurs: frost + bloom
    boxBlur(soft, tmpA, cols, rows, 2, tmpB)
    boxBlur(tmpA, blur, cols, rows, 3, tmpB)
    const th = scene.bloomThreshold ?? 0.55
    for (let i = 0; i < n; i++) {
      const k = Math.max(0, (lum[i] - th) / (1 - th))
      const kk = k * k
      bright[i * 3] = soft[i * 3] * kk; bright[i * 3 + 1] = soft[i * 3 + 1] * kk; bright[i * 3 + 2] = soft[i * 3 + 2] * kk
    }
    boxBlur(bright, tmpA, cols, rows, 1, tmpB)
    boxBlur(tmpA, bloom, cols, rows, 3, tmpB)
    if (scene.frost) frostStep(t, dt, input)

    return { cells, soft, blur, bloom, mask, paint: paintCanvas, hud: scene.hud ? scene.hud(state, t) : '' }
  }

  return { resize, frame, get state() { return state } }
}
