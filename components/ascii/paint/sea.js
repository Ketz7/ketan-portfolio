// components/ascii/paint/sea.js
// "The Shore" — a resting sea at moonrise. Built to be watched, not played with:
// the tide comes in as you breathe in and draws back as you breathe out (10 s),
// the moon lays a path of light to your feet, now and then a ship passes on the horizon.

export const BREATH = 10 // seconds, shared with the caption and the sound

function seeded(seed) {
  let s = seed >>> 0
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0) / 4294967295
}
function drawStars(cells, cols, rows, s, t) {
  for (const st of s.stars) {
    const tw = st.a * (0.6 + 0.4 * Math.sin(t * 0.8 + st.ph))
    if (tw < 0.3) continue
    const x = Math.floor((st.x / s.W) * cols), y = Math.floor((st.y / s.H) * rows)
    if (x < 0 || y < 0 || x >= cols || y >= rows) continue
    const i = (y * cols + x) * 4
    const k = tw * 255
    cells[i] = k * 0.9; cells[i + 1] = k * 0.92; cells[i + 2] = k; cells[i + 3] = tw > 0.62 ? 43 : 46 // '+' or '.'
  }
}

function hash(x, y, z = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

const HZ = 0.5 // horizon
const SHORE = 0.8 // where the foam rests mid-breath

/** 0 → 1 → 0 over one breath: in for the first half, out for the second */
export const breathAt = (t) => 0.5 - 0.5 * Math.cos((t * Math.PI * 2) / BREATH)

export const seaScene = {
  name: 'shore.py',
  supersample: 2,
  underlay: 0.32,
  bloom: 0.85,
  bloomThreshold: 0.58,
  gridDots: 0,
  edges: 0,
  shimmer: 0.45,
  gamma: 1,
  blackPoint: 0.075,
  whitePoint: 0.9,

  init(W, H) {
    const rnd = seeded(5)
    const L = Math.min(W, H)
    const stars = Array.from({ length: Math.round(W * H * 0.0006) }, () => ({ x: rnd() * W, y: rnd() * H * HZ * 0.8, a: 0.25 + rnd() * 0.5, ph: rnd() * 6.28 }))
    const streaks = Array.from({ length: 5 }, () => ({ x: rnd() * W, y: H * (HZ - 0.03 - rnd() * 0.14), w: W * (0.18 + rnd() * 0.3), h: H * (0.004 + rnd() * 0.006), v: W * (0.002 + rnd() * 0.003) }))
    return { L, W, H, stars, streaks, ship: { x: -0.1, next: 4 }, birds: null, nextBirds: 18, breath: 0, rows: 0 }
  },

  paint(ctx, W, H, t, s, _input, dt) {
    const L = s.L
    const b = breathAt(t)
    s.breath = b
    s.phase = (t % BREATH) < BREATH / 2 ? 'breathe in' : 'breathe out'
    const hz = H * HZ

    // ---- sky: night overhead, the last of the dusk on the horizon
    const sky = ctx.createLinearGradient(0, 0, 0, hz)
    sky.addColorStop(0, '#04060f')
    sky.addColorStop(0.55, '#0d1430')
    sky.addColorStop(0.85, '#33304f')
    sky.addColorStop(1, '#8a6370')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, W, hz + 1)
    // thin cloud streaks catching the afterglow
    for (const c of s.streaks) {
      c.x += c.v * dt
      if (c.x > W) c.x = -c.w
      const g = ctx.createLinearGradient(c.x, 0, c.x + c.w, 0)
      g.addColorStop(0, 'rgba(200,140,160,0)')
      g.addColorStop(0.5, 'rgba(215,150,165,0.32)')
      g.addColorStop(1, 'rgba(200,140,160,0)')
      ctx.fillStyle = g
      ctx.fillRect(c.x, c.y, c.w, c.h)
    }
    // the moon, just risen
    const mx = W * 0.62, my = hz - H * 0.085, mr = L * 0.045
    ctx.globalCompositeOperation = 'lighter'
    const halo = ctx.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 6)
    halo.addColorStop(0, 'rgba(240,220,190,0.28)')
    halo.addColorStop(1, 'rgba(160,140,170,0)')
    ctx.fillStyle = halo
    ctx.fillRect(mx - mr * 6, my - mr * 6, mr * 12, mr * 12)
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = '#f3e6cf'
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, 6.283); ctx.fill()

    // ---- sea
    const footY = H * (SHORE + 0.06 * b) // foam line: further up the beach on the in-breath
    const sea = ctx.createLinearGradient(0, hz, 0, footY)
    sea.addColorStop(0, '#3b3552')
    sea.addColorStop(0.12, '#18203d')
    sea.addColorStop(1, '#0a1022')
    ctx.fillStyle = sea
    ctx.fillRect(0, hz, W, footY - hz + 1)
    // long swells rolling in, spaced out by perspective
    const N = 16
    for (let k = 0; k < N; k++) {
      const v = ((k / N) + t * 0.018) % 1
      const y = hz + (footY - hz) * v * v
      const a = 0.08 + 0.24 * v
      ctx.fillStyle = `rgba(150,165,215,${a})`
      ctx.fillRect(0, y, W, Math.max(1, H * 0.003 * (0.5 + v * 2)))
    }
    // the moon path: broken dashes of light, widening towards you
    ctx.globalCompositeOperation = 'lighter'
    const tick = Math.floor(t * 3)
    for (let y = hz + 1; y < footY; y += H * 0.0045) {
      const v = (y - hz) / (footY - hz)
      const half = W * (0.012 + 0.09 * v)
      const n = 2 + Math.floor(v * 5)
      for (let k = 0; k < n; k++) {
        const r = hash(Math.floor(y), k, tick + k)
        if (r < 0.35) continue
        const x = mx + (hash(Math.floor(y), k * 7, tick) - 0.5) * 2 * half
        const w = Math.max(2, W * (0.004 + 0.014 * v) * r)
        ctx.fillStyle = `rgba(250,232,195,${0.55 + 0.45 * r * (1 - v * 0.3)})`
        ctx.fillRect(x - w / 2, y, w, Math.max(1.5, H * 0.003))
      }
    }
    ctx.globalCompositeOperation = 'source-over'

    // a ship crosses the horizon every so often
    const sh = s.ship
    if (sh.x < 0) { sh.next -= dt; if (sh.next <= 0) sh.x = 0 }
    else {
      sh.x += dt * 0.006
      const x = sh.x * W, y = hz - 1.5
      ctx.fillStyle = '#d8d2c0'; ctx.fillRect(x, y, 3, 1.2)
      if (Math.sin(t * 3) > 0.3) { ctx.fillStyle = '#ff6a4a'; ctx.fillRect(x + 3, y - 1, 1.2, 1.2) }
      if (sh.x > 1.02) { sh.x = -0.1; sh.next = 40 + Math.random() * 40 }
    }

    // ---- beach: wet sand mirrors the sky, dry sand above the tide line
    const sand = ctx.createLinearGradient(0, footY, 0, H)
    sand.addColorStop(0, '#3a3044')
    sand.addColorStop(0.25, '#1f1a28')
    sand.addColorStop(1, '#0d0b12')
    ctx.fillStyle = sand
    ctx.fillRect(0, footY, W, H - footY)
    // the sheen the last wave left behind (strongest just after it draws back)
    const wet = H * (SHORE + 0.06) - footY
    if (wet > 0) {
      const g = ctx.createLinearGradient(0, footY, 0, footY + wet)
      g.addColorStop(0, `rgba(140,120,150,${0.35 * (1 - b)})`)
      g.addColorStop(1, 'rgba(140,120,150,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, footY, W, wet)
    }
    // foam: an uneven bright lace on the edge of the water
    ctx.fillStyle = `rgba(235,235,245,${0.55 + 0.3 * b})`
    const seg = W / 90
    for (let i = 0; i < 90; i++) {
      const wob = Math.sin(i * 0.7 + t * 0.6) * H * 0.006 + Math.sin(i * 0.23 - t * 0.3) * H * 0.01
      const th = H * (0.003 + 0.006 * hash(i, 3, Math.floor(t * 2)))
      ctx.fillRect(i * seg, footY + wob - th, seg + 1, th)
    }
    // a second, fainter line of foam further out, on its way in
    ctx.fillStyle = `rgba(200,205,230,${0.18 + 0.2 * (1 - b)})`
    const y2 = footY - H * (0.03 + 0.04 * (1 - b))
    for (let i = 0; i < 90; i += 2) {
      const wob = Math.sin(i * 0.5 + t * 0.4) * H * 0.006
      ctx.fillRect(i * seg, y2 + wob, seg * 1.6, Math.max(1, H * 0.003))
    }
  },

  // the sea breathes sideways a little; the beach stays still
  displace(_x, y, t, _s, _cols, rows) {
    const v = y / rows
    if (v < HZ + 0.005 || v > SHORE + 0.07) return null
    const near = (v - HZ) / (SHORE - HZ)
    return [Math.sin(y * 0.8 + t * 0.7) * (0.3 + near * 0.9), 0]
  },

  // sky is colour only (the moon disc and the stars are the exceptions); water reads as
  // horizontal strokes; the foam has its own vocabulary
  glyph(x, y, L, _r, _g, _b, code, s) {
    if (code === 32 || !s.rows) return undefined
    const v = y / s.rows
    if (v < HZ - 0.004) return L > 0.62 ? undefined : 32
    const foot = SHORE + 0.06 * s.breath
    if (Math.abs(v - foot) < 0.03 || (v < foot && v > foot - 0.12 && _b > 150 && _r > 150 && Math.abs(_r - _b) < 40)) {
      if (L < 0.22) return 32
      const set = '.-~=*'
      return set.charCodeAt(Math.min(set.length - 1, Math.floor(L * set.length)))
    }
    if (v > foot + 0.03) return L > 0.28 ? 46 : 32 // the beach stays almost bare
    if (v > HZ + 0.005) {
      // water only ever speaks in strokes; the moon path glitters as = and *
      if (L >= 0.5) return L > 0.78 ? 42 : 61
      const set = '.-~=-'
      return set.charCodeAt(Math.min(set.length - 1, Math.floor(L * 9 + ((x * 5 + y) % 3) * 0.4)))
    }
    return undefined
  },

  // stars and, rarely, a few birds, written straight into the grid
  post(cells, _soft, cols, rows, s, t) {
    s.rows = rows
    const dt = Math.min(0.1, Math.max(0, t - (s.lastPost ?? t))); s.lastPost = t
    drawStars(cells, cols, rows, s, t)
    if (!s.birds) {
      s.nextBirds -= dt
      if (s.nextBirds <= 0) {
        const y = 0.12 + Math.random() * 0.22
        s.birds = [0, 1, 2].map((k) => ({ x: -2 - k * 3, y: y + k * 0.025, ph: k }))
      }
      return
    }
    for (const bd of s.birds) {
      bd.x += dt * cols * 0.025
      const x = Math.floor(bd.x), y = Math.floor(bd.y * rows + Math.sin(t * 1.5 + bd.ph) * 0.6)
      if (x < 0 || x >= cols || y < 0 || y >= rows) continue
      const i = (y * cols + x) * 4
      cells[i] = 200; cells[i + 1] = 196; cells[i + 2] = 210
      cells[i + 3] = Math.sin(t * 6 + bd.ph) > 0 ? 118 : 45 // 'v' wings down, '-' gliding
    }
    if (s.birds.every((bd) => bd.x > cols)) { s.birds = null; s.nextBirds = 30 + Math.random() * 40 }
  },

  hud(s) {
    return s.phase || ''
  },
}
