// components/ascii/paint/library.js
// "The Reading Room at night" — the blog's living painting. A wall of book spines lit by a green
// banker's lamp, dust drifting in its light, an arched window with Mumbai rain running down the
// glass, and a cat asleep on the desk whose tail twitches now and then.
//   hover = hold a lantern up to the shelves

function seeded(seed) {
  let s = seed >>> 0
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0) / 4294967295
}

const SPINES = ['#6b1f1f', '#1f4a35', '#1d2a4a', '#8a6a2a', '#b8a888', '#2a2228', '#5a3a1c', '#7a2a3a', '#2f5a5a']
const WIN = { x0: 0.72, x1: 0.95, y0: 0.07, y1: 0.6 } // the window, in fractions
const DESK_Y = 0.8
const LAMP = { x: 0.8, y: 0.62 } // the lamp's bulb

/** shelves of books, drawn once */
function drawShelves(W, H, rnd) {
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')
  g.fillStyle = '#140d0b'
  g.fillRect(0, 0, W, H)
  const shelfH = H * 0.155
  const right = W * 0.68
  for (let top = H * 0.03; top + shelfH < H * DESK_Y; top += shelfH) {
    let x = W * 0.02
    while (x < right) {
      const w = W * (0.01 + rnd() * 0.018)
      const h = shelfH * (0.62 + rnd() * 0.3)
      const lean = rnd() < 0.05 // the odd book leaning on its neighbour
      g.save()
      g.translate(x, top + shelfH - 4)
      if (lean) g.rotate(-0.18)
      g.fillStyle = SPINES[Math.floor(rnd() * SPINES.length)]
      g.fillRect(0, -h, w, h)
      if (rnd() < 0.55) { // gilt bands on the spine
        g.fillStyle = 'rgba(212,168,67,0.75)'
        g.fillRect(0, -h * 0.82, w, Math.max(1, h * 0.03))
        g.fillRect(0, -h * 0.2, w, Math.max(1, h * 0.03))
      }
      g.restore()
      x += w + (rnd() < 0.12 ? W * 0.012 : 1)
    }
    g.fillStyle = '#3a2618' // the shelf board
    g.fillRect(0, top + shelfH - 4, right + W * 0.01, 5)
  }
  return c
}

export const libraryScene = {
  name: 'reading_room.py',
  supersample: 2,
  underlay: 0.3,
  bloom: 0.9,
  bloomThreshold: 0.55,
  gridDots: 0,
  edges: 0.3, // book edges become the | of their spines
  shimmer: 0.5,
  gamma: 0.95,
  blackPoint: 0.08,
  whitePoint: 0.9,

  init(W, H) {
    const rnd = seeded(23)
    const L = Math.min(W, H)
    const lights = Array.from({ length: 26 }, () => ({ x: WIN.x0 + 0.01 + rnd() * (WIN.x1 - WIN.x0 - 0.02), y: 0.36 + rnd() * 0.2, warm: rnd() < 0.8, ph: rnd() * 6.28 }))
    const motes = Array.from({ length: 34 }, () => ({ x: rnd(), y: rnd(), v: 0.004 + rnd() * 0.01, ph: rnd() * 6.28 }))
    const drips = Array.from({ length: 28 }, () => ({ u: rnd(), v: rnd(), s: 0.04 + rnd() * 0.1 }))
    return { W, H, L, shelves: drawShelves(W, H, rnd), lights, motes, drips, tail: 0, nextTwitch: 4, lamp: 0, lx: W / 2, ly: H / 2, rows: 0, cols: 0 }
  },

  paint(ctx, W, H, t, s, input, dt) {
    const L = s.L
    ctx.drawImage(s.shelves, 0, 0)

    // the window: night outside, the city's lights through the rain
    const wx = W * WIN.x0, wy = H * WIN.y0, ww = W * (WIN.x1 - WIN.x0), wh = H * (WIN.y1 - WIN.y0)
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(wx, wy + ww / 2)
    ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0)
    ctx.lineTo(wx + ww, wy + wh)
    ctx.lineTo(wx, wy + wh)
    ctx.closePath()
    const sky = ctx.createLinearGradient(0, wy, 0, wy + wh)
    sky.addColorStop(0, '#070a1a'); sky.addColorStop(0.7, '#1c1830'); sky.addColorStop(1, '#4a2a2a')
    ctx.fillStyle = sky
    ctx.fill()
    ctx.clip()
    for (const li of s.lights) {
      const on = Math.sin(t * 0.3 + li.ph) > -0.85
      if (!on) continue
      ctx.fillStyle = li.warm ? 'rgba(255,196,110,0.85)' : 'rgba(190,215,255,0.75)'
      ctx.fillRect(W * li.x, H * li.y, 2, 2.5)
    }
    ctx.restore()
    ctx.strokeStyle = '#3a2618' // window frame and glazing bars
    ctx.lineWidth = Math.max(2, L * 0.012)
    ctx.beginPath()
    ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + ww / 2)
    ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0)
    ctx.lineTo(wx + ww, wy + wh); ctx.closePath()
    ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh)
    ctx.moveTo(wx, wy + wh * 0.55); ctx.lineTo(wx + ww, wy + wh * 0.55)
    ctx.stroke()

    // the desk
    ctx.fillStyle = '#2a1a10'
    ctx.fillRect(0, H * DESK_Y, W, H * (1 - DESK_Y))
    ctx.fillStyle = '#3d2716'
    ctx.fillRect(0, H * DESK_Y, W, Math.max(2, H * 0.012))

    // the lamp: brass stem, green shade, warm pool of light (a slow, faint flicker)
    const flick = 0.92 + 0.05 * Math.sin(t * 7.1) * Math.sin(t * 2.3)
    const bx = W * LAMP.x, by = H * LAMP.y
    ctx.globalCompositeOperation = 'lighter'
    const pool = ctx.createRadialGradient(bx, by + H * 0.12, 0, bx, by + H * 0.12, L * 0.5)
    pool.addColorStop(0, `rgba(255,200,120,${0.3 * flick})`)
    pool.addColorStop(0.45, `rgba(220,150,80,${0.09 * flick})`)
    pool.addColorStop(1, 'rgba(120,70,40,0)')
    ctx.fillStyle = pool
    ctx.fillRect(0, 0, W, H)
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = '#b08a3a'
    ctx.fillRect(bx - 2, by, 4, H * (DESK_Y - LAMP.y))
    ctx.fillRect(bx - L * 0.05, H * DESK_Y - 4, L * 0.1, 4)
    ctx.fillStyle = '#2a7a4e' // the green shade, its rim catching the bulb
    ctx.beginPath()
    ctx.moveTo(bx - L * 0.13, by + 2); ctx.quadraticCurveTo(bx, by - L * 0.09, bx + L * 0.13, by + 2)
    ctx.closePath(); ctx.fill()
    ctx.fillStyle = 'rgba(255,214,150,0.95)'
    ctx.fillRect(bx - L * 0.13, by, L * 0.26, Math.max(2, L * 0.008))

    // the cat, asleep on the desk, tail twitching now and then
    s.nextTwitch -= dt
    if (s.nextTwitch <= 0) { s.tail = 1; s.nextTwitch = 5 + Math.random() * 7 }
    s.tail = Math.max(0, s.tail - dt * 1.4)
    const cx = W * 0.6, cy = H * DESK_Y // close enough to the lamp to be lit by it
    ctx.fillStyle = '#6a6270' // grey fur: light enough to read as a shape in characters
    ctx.beginPath(); ctx.ellipse(cx, cy - L * 0.04, L * 0.1, L * 0.045, 0, Math.PI, 0); ctx.fill() // body
    ctx.beginPath(); ctx.ellipse(cx + L * 0.09, cy - L * 0.035, L * 0.04, L * 0.032, 0, 0, Math.PI * 2); ctx.fill() // head
    ctx.beginPath() // ears
    ctx.moveTo(cx + L * 0.065, cy - L * 0.055); ctx.lineTo(cx + L * 0.075, cy - L * 0.085); ctx.lineTo(cx + L * 0.09, cy - L * 0.06)
    ctx.moveTo(cx + L * 0.1, cy - L * 0.06); ctx.lineTo(cx + L * 0.118, cy - L * 0.082); ctx.lineTo(cx + L * 0.125, cy - L * 0.05)
    ctx.fill()
    ctx.strokeStyle = '#6a6270'; ctx.lineWidth = L * 0.016; ctx.lineCap = 'round'
    const sw = Math.sin(t * 12) * s.tail * L * 0.03
    ctx.beginPath(); ctx.moveTo(cx - L * 0.09, cy - L * 0.01)
    ctx.quadraticCurveTo(cx - L * 0.16, cy - L * 0.01 + sw, cx - L * 0.15, cy - L * 0.06 + sw)
    ctx.stroke()
    ctx.fillStyle = 'rgba(255,200,130,0.85)' // the lamp catching the cat's back and ears
    ctx.beginPath(); ctx.ellipse(cx + L * 0.01, cy - L * 0.08, L * 0.07, L * 0.012, 0, Math.PI, 0); ctx.fill()

    // the lantern under the cursor
    const p = input.pointer
    s.lamp += ((p.active ? 1 : 0) - s.lamp) * Math.min(1, dt * 3)
    if (p.active) { s.lx += (p.px - s.lx) * Math.min(1, dt * 8); s.ly += (p.py - s.ly) * Math.min(1, dt * 8) }
    if (s.lamp > 0.01) {
      const r = L * 0.38
      ctx.globalCompositeOperation = 'lighter'
      const g = ctx.createRadialGradient(s.lx, s.ly, 0, s.lx, s.ly, r)
      g.addColorStop(0, `rgba(255,200,120,${0.3 * s.lamp})`)
      g.addColorStop(1, 'rgba(255,170,90,0)')
      ctx.fillStyle = g
      ctx.fillRect(s.lx - r, s.ly - r, r * 2, r * 2)
      ctx.globalCompositeOperation = 'source-over'
    }
  },

  // the desk speaks in wood grain, not letters; everything else uses the ramp and the spines' edges
  glyph(x, y, L, _r, _g, _b, code, s) {
    if (code === 32 || !s.rows) return undefined
    if (y / s.rows <= DESK_Y + 0.015) return undefined
    if (L < 0.1) return 32
    const grain = '-=-_='
    return grain.charCodeAt((x * 3 + y * 7) % grain.length)
  },

  // rain on the glass and dust in the lamplight, written straight into the grid
  post(cells, _soft, cols, rows, s, t) {
    s.rows = rows; s.cols = cols
    const dt = Math.min(0.1, Math.max(0, t - (s.lastPost ?? t))); s.lastPost = t
    const put = (x, y, r, g, b, ch) => {
      if (x < 0 || y < 0 || x >= cols || y >= rows) return
      const i = (y * cols + x) * 4
      cells[i] = r; cells[i + 1] = g; cells[i + 2] = b; cells[i + 3] = ch
    }
    for (const d of s.drips) {
      d.v += d.s * dt
      if (d.v > 1) { d.v = 0; d.u = Math.random() }
      const x = Math.floor((WIN.x0 + 0.01 + d.u * (WIN.x1 - WIN.x0 - 0.02)) * cols)
      const y = Math.floor((WIN.y0 + 0.08 + d.v * (WIN.y1 - WIN.y0 - 0.1)) * rows)
      put(x, y, 150, 175, 220, 124) // '|' running down
      put(x, y - 1, 90, 110, 150, 46)
    }
    for (const m of s.motes) { // dust drifting up through the lamp's light
      m.y -= m.v * dt
      if (m.y < 0.25) { m.y = DESK_Y - 0.02; m.x = Math.random() }
      const x = Math.floor((LAMP.x - 0.16 + m.x * 0.32 + Math.sin(t * 0.6 + m.ph) * 0.01) * cols)
      const y = Math.floor(m.y * rows)
      const tw = 0.5 + 0.5 * Math.sin(t * 2 + m.ph)
      put(x, y, 255 * (0.6 + 0.4 * tw), 220 * (0.6 + 0.4 * tw), 150 * (0.6 + 0.4 * tw), tw > 0.7 ? 42 : 46)
    }
  },
}
