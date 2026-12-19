// components/ascii/paint/marine.js
// "Marine Drive, monsoon" — the landing painting, full bleed.
// Night across Back Bay: the city low on the horizon, the Queen's Necklace (the arc of
// sodium lamps along the promenade) doubled in the sea, rain over everything.
//   hover = hold an umbrella (rain parts around the cursor)
//   click = call the thunder

function seeded(seed) {
  let s = seed >>> 0
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0) / 4294967295
}

const HZ = 0.66 // far shore, as a fraction of height
const DIP = 0.035 // how far the bay's curve swings towards the viewer
const shoreY = (u, H) => H * (HZ + DIP * Math.sin(Math.PI * Math.min(1, Math.max(0, u))))

export const marineScene = {
  name: 'marine_drive.py',
  supersample: 2,
  underlay: 0.26,
  bloom: 1.1,
  bloomThreshold: 0.5,
  gridDots: 0, // empty sky must stay empty: the title sits there
  edges: 0.5,
  shimmer: 0.7,
  gamma: 1,
  blackPoint: 0.06,
  whitePoint: 0.85,

  init(W, H) {
    const rnd = seeded(11)
    const L = Math.min(W, H)

    // ---- the city: drawn once. Tall at the edges (Nariman Point, Malabar Hill),
    // low in the middle so the title has a dark sky to sit in.
    const city = document.createElement('canvas')
    city.width = W; city.height = H
    const c = city.getContext('2d')
    const beacons = []
    let x = -W * 0.01
    while (x < W * 1.01) {
      const u = x / W
      const w = W * (0.014 + rnd() * 0.028)
      const edge = Math.pow(Math.abs(u - 0.5) * 2, 1.8)
      const h = H * (0.04 + edge * 0.27 + rnd() * 0.07 * (0.3 + edge))
      const base = shoreY(u, H) - H * 0.004
      const top = base - h
      const far = rnd() < 0.45
      c.fillStyle = far ? '#272a4a' : '#1d2040'
      c.fillRect(x, top, w, h + 2)
      // windows on a loose grid, one cell each so they survive the downsample; mostly warm, some cool tube-light
      const ww = 2, wh = 3.4
      for (let wy = top + wh; wy < base - wh; wy += wh * 2) {
        for (let wx = x + ww; wx < x + w - ww; wx += ww * 2) {
          if (rnd() > (far ? 0.62 : 0.5)) {
            c.fillStyle = rnd() < 0.78 ? `rgba(255,${190 + rnd() * 40 | 0},120,${0.55 + rnd() * 0.4})` : 'rgba(190,215,255,0.7)'
            c.fillRect(wx, wy, ww, wh)
          }
        }
      }
      if (h > H * 0.16) beacons.push({ x: x + w / 2, y: top - 1, ph: rnd() * 6.28 })
      x += w + (rnd() < 0.3 ? W * 0.005 : 0)
    }

    // ---- the Necklace: lamps along the curve, evenly spaced
    const lamps = []
    const N = Math.max(40, Math.round(W / 9))
    for (let i = 0; i <= N; i++) {
      const u = i / N
      // only some lamps throw a long reflection; irregular lengths keep it from reading as a grating
      lamps.push({ x: u * W, y: shoreY(u, H) - H * 0.008, f: 0.85 + rnd() * 0.15, refl: rnd() < 0.55 ? 0.05 + rnd() * 0.2 : 0 })
    }
    const cars = Array.from({ length: 26 }, (_, i) => ({ u: rnd(), v: (0.012 + rnd() * 0.02) * (i % 2 ? 1 : -1) }))

    // ---- clouds: low, heavy, lit orange from below by the city
    const clouds = Array.from({ length: 9 }, () => ({
      x: rnd() * W * 1.4 - W * 0.2, y: H * (0.06 + rnd() * 0.42), rx: L * (0.35 + rnd() * 0.5), ry: L * (0.06 + rnd() * 0.08),
      v: L * (0.004 + rnd() * 0.006), a: 0.1 + rnd() * 0.12,
    }))

    // ---- rain, in grid fractions (written straight into the cells in post())
    const drops = Array.from({ length: 240 }, () => ({ u: rnd(), v: rnd(), s: 0.55 + rnd() * 0.6, land: HZ + 0.06 + rnd() * (0.94 - HZ) }))

    return {
      city, beacons, lamps, cars, clouds, drops, splashes: [],
      W, H, L, flash: 0, nextBolt: 6 + rnd() * 6, bolt: null, ptr: null, rnd,
    }
  },

  paint(ctx, W, H, t, s, input, dt) {
    const L = s.L
    s.ptr = input.pointer

    // ---- thunder: random, or on click
    s.nextBolt -= dt
    if (s.nextBolt <= 0 || input.clicks.length) {
      s.flash = 1
      s.nextBolt = 11 + Math.random() * 12
      const bx = input.clicks.length ? input.clicks[0].x : W * (0.15 + Math.random() * 0.7)
      const pts = [[bx, 0]]
      let y = 0, x0 = bx
      while (y < H * HZ * 0.92) { y += H * (0.03 + Math.random() * 0.05); x0 += (Math.random() - 0.5) * L * 0.08; pts.push([x0, y]) }
      s.bolt = pts
    }
    s.flash = Math.max(0, s.flash - dt * 2.2)
    const fl = flashLevel(s.flash)

    // ---- sky
    const hz = H * HZ
    const sky = ctx.createLinearGradient(0, 0, 0, hz)
    sky.addColorStop(0, '#030409')
    sky.addColorStop(0.5, '#0a0c20')
    sky.addColorStop(0.8, '#2a1830')
    sky.addColorStop(1, '#74402e') // sodium haze sitting on the city
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, W, hz + H * DIP + 2)
    ctx.globalCompositeOperation = 'lighter'

    // clouds drift east, lit from below
    for (const cl of s.clouds) {
      cl.x += cl.v * dt
      if (cl.x - cl.rx > W) cl.x = -cl.rx
      const lit = Math.min(1, cl.y / hz) // lower clouds catch more city light
      const g = ctx.createRadialGradient(cl.x, cl.y + cl.ry * 0.5, 0, cl.x, cl.y, cl.rx)
      g.addColorStop(0, `rgba(${90 + lit * 70 | 0},${50 + lit * 25 | 0},${60},${cl.a * (0.5 + lit)})`)
      g.addColorStop(1, 'rgba(40,30,50,0)')
      ctx.fillStyle = g
      ctx.save(); ctx.translate(cl.x, cl.y); ctx.scale(1, cl.ry / cl.rx); ctx.translate(-cl.x, -cl.y)
      ctx.fillRect(cl.x - cl.rx, cl.y - cl.rx, cl.rx * 2, cl.rx * 2)
      ctx.restore()
    }
    if (fl) {
      ctx.fillStyle = `rgba(150,165,255,${0.32 * fl})`
      ctx.fillRect(0, 0, W, hz)
    }
    ctx.globalCompositeOperation = 'source-over'

    // the bolt
    if (s.bolt && s.flash > 0.5) {
      ctx.strokeStyle = 'rgba(235,240,255,0.95)'
      ctx.lineWidth = Math.max(1.2, L * 0.006)
      ctx.beginPath(); ctx.moveTo(s.bolt[0][0], s.bolt[0][1])
      for (const [px, py] of s.bolt) ctx.lineTo(px, py)
      ctx.stroke()
    }

    // ---- city
    ctx.drawImage(s.city, 0, 0)
    for (const b of s.beacons) {
      const on = Math.sin(t * 2.2 + b.ph) > 0.6
      if (on) { ctx.fillStyle = '#ff4a3a'; ctx.fillRect(b.x - 1, b.y - 2, 2.5, 2.5) }
    }

    // ---- water: below the curve
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(0, H)
    for (let i = 0; i <= 40; i++) { const u = i / 40; ctx.lineTo(u * W, shoreY(u, H)) }
    ctx.lineTo(W, H)
    ctx.closePath()
    ctx.clip()
    const sea = ctx.createLinearGradient(0, hz, 0, H)
    sea.addColorStop(0, '#1c1424')
    sea.addColorStop(0.25, '#0b0d1c')
    sea.addColorStop(1, '#04050b')
    ctx.fillStyle = sea
    ctx.fillRect(0, hz, W, H - hz)
    // the city, upside down and darkened
    ctx.globalAlpha = 0.34
    ctx.translate(0, 2 * hz + H * DIP * 1.4)
    ctx.scale(1, -1)
    ctx.drawImage(s.city, 0, 0)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalAlpha = 1
    // the necklace's long reflections
    ctx.globalCompositeOperation = 'lighter'
    for (const lp of s.lamps) {
      const len = H * (0.14 + 0.12 * lp.f)
      const g = ctx.createLinearGradient(0, lp.y, 0, lp.y + len)
      g.addColorStop(0, `rgba(255,170,70,${0.55 * lp.f})`)
      g.addColorStop(1, 'rgba(255,140,60,0)')
      ctx.fillStyle = g
      ctx.fillRect(lp.x - L * 0.004, lp.y + H * 0.01, L * 0.008, len)
    }
    if (fl) { ctx.fillStyle = `rgba(150,165,255,${0.12 * fl})`; ctx.fillRect(0, hz, W, H - hz) }
    ctx.globalCompositeOperation = 'source-over'
    ctx.restore()

    // ---- promenade: sea wall, road, traffic, lamps
    ctx.strokeStyle = '#2a2230'
    ctx.lineWidth = Math.max(1, H * 0.006)
    ctx.beginPath()
    ctx.moveTo(0, shoreY(0, H))
    for (let i = 1; i <= 40; i++) { const u = i / 40; ctx.lineTo(u * W, shoreY(u, H)) }
    ctx.stroke()
    for (const car of s.cars) {
      car.u = (car.u + car.v * dt + 1) % 1
      const y = shoreY(car.u, H) - H * (car.v > 0 ? 0.003 : 0.006)
      ctx.fillStyle = car.v > 0 ? 'rgba(255,245,225,0.9)' : 'rgba(255,70,60,0.85)'
      ctx.fillRect(car.u * W, y, 2, 1.5)
    }
    ctx.globalCompositeOperation = 'lighter'
    // lamp glow feeds the bloom and underlay; the beads themselves are written in post()
    for (const lp of s.lamps) {
      const r = L * 0.03
      const g = ctx.createRadialGradient(lp.x, lp.y, 0, lp.x, lp.y, r)
      g.addColorStop(0, `rgba(255,190,110,${0.7 * lp.f})`)
      g.addColorStop(0.3, `rgba(255,150,60,${0.25 * lp.f})`)
      g.addColorStop(1, 'rgba(255,140,60,0)')
      ctx.fillStyle = g
      ctx.fillRect(lp.x - r, lp.y - r, r * 2, r * 2)
    }
    ctx.globalCompositeOperation = 'source-over'
  },

  // the sea moves: rows below the shore slide sideways, more the nearer they are
  displace(_x, y, t, _s, _cols, rows) {
    const v = y / rows
    if (v < HZ + 0.01) return null
    const near = (v - HZ) / (1 - HZ)
    return [Math.sin(y * 1.3 + t * 1.8 + Math.sin(y * 0.21 + t * 0.6) * 2) * (0.4 + near * 2.2), 0]
  },

  // the sky stays clear of glyphs (it is colour only, the title lives there);
  // the promenade is quiet so the lamps read as beads; dim water reads as horizontal strokes
  glyph(x, y, L, _r, _g, _b, code, s, t) {
    if (code === 32 || !s.rows) return undefined
    const v = y / s.rows
    const shore = shoreY(x / s.cols, 1)
    if (v < shore - 0.012) {
      // sky: colour only. Towers are blue-dominant, the sodium haze is red-dominant.
      if (L < 0.42 && (_r > _b + 8 || v < shore - 0.3)) return 32
      return undefined
    }
    if (Math.abs(v - shore) < 0.022 && L < 0.75) return L > 0.3 ? 46 : 32
    if (L < 0.1) return 32
    if (v > HZ + DIP + 0.01 && L < 0.45) {
      const set = '.-~=-'
      return set.charCodeAt(Math.min(set.length - 1, Math.floor(L * 9 + ((x * 7 + y * 3 + Math.floor(t * 2)) % 3) * 0.4)))
    }
    return undefined
  },

  // everything that must stay crisp is written straight into the grid, after glyph selection
  post(cells, _soft, cols, rows, s, t) {
    s.rows = rows; s.cols = cols
    const dt = Math.min(0.1, Math.max(0, t - (s.lastPost ?? t))); s.lastPost = t
    const put = (x, y, r, g, b, ch) => {
      if (x < 0 || y < 0 || x >= cols || y >= rows) return
      const i = (y * cols + x) * 4
      cells[i] = r; cells[i + 1] = g; cells[i + 2] = b; cells[i + 3] = ch
    }
    const umbrella = s.ptr && s.ptr.active ? s.ptr : null
    drawNecklace(put, cols, rows, s, t)
    drawTraffic(put, cols, rows, s)
    drawRain(put, cols, rows, s, dt, umbrella)
    if (umbrella) drawUmbrella(put, umbrella)
  },
}

/** Lightning comes as two quick pulses with a dark gap between them. */
function flashLevel(f) {
  if (f > 0.55) return 1
  if (f > 0.25) return 0.15
  if (f > 0.12) return 0.7
  return 0
}

const UMBRELLA = 9 // half-width in cells of the dry patch under the cursor
const UMBRELLA_ART = [
  "    _.-~~~-._    ",
  "  .'         '.  ",
  " /             \\ ",
  "'-.-.-.-.-.-.-.-'",
  '        |        ',
  '        |        ',
  '        J        ',
]

/** The Necklace: crisp beads, and their reflections as broken vertical streaks. */
function drawNecklace(put, cols, rows, s, t) {
  for (let k = 0; k < s.lamps.length; k++) {
    const lp = s.lamps[k]
    const x = Math.round((lp.x / s.W) * cols), y = Math.round((lp.y / s.H) * rows)
    put(x, y, 255, 222, 150, k % 4 === 0 ? 42 : 111) // '*' every fourth, 'o' between
    const len = Math.round(rows * lp.refl)
    for (let j = 3; j < len; j++) {
      const yy = y + j
      if (Math.sin(yy * 3.1 + k * 1.7 + Math.floor(t * 5)) < -0.1) continue // broken by the swell
      const near = (yy / rows - HZ) / (1 - HZ)
      const dx = Math.round(Math.sin(yy * 1.3 + t * 1.8 + Math.sin(yy * 0.21 + t * 0.6) * 2) * (0.4 + near * 2.2))
      const fade = 1 - j / len
      put(x + dx, yy, 255 * (0.35 + 0.6 * fade), 160 * (0.35 + 0.6 * fade), 70 * (0.4 + 0.5 * fade), streakGlyph(j / len))
    }
  }
}
/** '|' near the lamp, ':' further down, '.' at the tail. */
function streakGlyph(f) {
  if (f < 0.4) return 124
  if (f < 0.75) return 58
  return 46
}

/** Traffic on the promenade: headlights one way, tail-lights the other. */
function drawTraffic(put, cols, rows, s) {
  for (const car of s.cars) {
    const x = Math.floor(car.u * cols)
    const y = Math.round((shoreY(car.u, s.H) / s.H) * rows) - (car.v > 0 ? 0 : 1)
    if (car.v > 0) put(x, y, 255, 246, 225, 61) // '='
    else put(x, y, 255, 80, 64, 45) // '-'
  }
}

/** Rain falls as '/', lands on the sea as a brief 'o' then '.', and keeps off the umbrella. */
function drawRain(put, cols, rows, s, dt, umbrella) {
  for (const d of s.drops) {
    d.v += d.s * dt * 1.1
    d.u -= d.s * dt * 0.18
    if (d.v > d.land) {
      s.splashes.push({ x: Math.floor(d.u * cols), y: Math.floor(d.land * rows), life: 0.25 })
      d.v = -0.02; d.u = Math.random() * 1.15
    }
    if (d.u < 0) d.u += 1.15
    const x = Math.floor(d.u * cols), y = Math.floor(d.v * rows)
    if (umbrella && underUmbrella(x, y, umbrella)) continue
    const k = 0.3 + d.s * 0.35
    put(x, y, 140 * k, 165 * k, 225 * k, 47)
  }
  for (const sp of s.splashes) {
    sp.life -= dt
    put(sp.x, sp.y, 120, 140, 185, sp.life > 0.18 ? 111 : 46)
  }
  s.splashes = s.splashes.filter((sp) => sp.life > 0)
}
function underUmbrella(x, y, p) {
  const dx = x - p.x, dy = y - p.y
  return dy > -4 && dy < UMBRELLA && Math.abs(dx) < UMBRELLA - 1 // under the canopy stays dry
}

/** A small canopy over the cursor. */
function drawUmbrella(put, p) {
  const cx = Math.round(p.x), cy = Math.round(p.y)
  UMBRELLA_ART.forEach((row, ry) => {
    for (let k = 0; k < row.length; k++) {
      const ch = row.charCodeAt(k)
      if (ch !== 32) put(cx - 8 + k, cy - 4 + ry, 245, 212, 140, ch)
    }
  })
}
