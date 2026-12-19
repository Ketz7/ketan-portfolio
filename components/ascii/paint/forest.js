// components/ascii/paint/forest.js
// "Blue Hour, Lofoten" — a quiet, surreal winter dusk in a flat gouache palette.
// Shown as painted canvas. The cursor is the wind: smoke and snow bend around it,
// and the layers drift apart slightly with depth.

function seeded(seed) {
  let s = seed >>> 0
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0) / 4294967295
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

const PAL = {
  skyTop: '#2ea3c0', skyMid: '#71c0cc', skyLow: '#f0b8a0', haze: '#f4c9b2',
  cloud: '#e98c8a', cloudLit: '#f7c6b2',
  sun: '#f5d36e',
  peakFar: '#c98f9b', peakNear: '#9a5c6d', cap: '#f6dcd6',
  fjord: '#5aa8b6', fjordLit: '#bfe3e6',
  snowFar: '#f2c0b2', snowNear: '#e3928a', snowEdge: '#d97f7f',
  shadow: 'rgba(150,70,85,0.45)',
  spruce: '#1f3c40', spruceLit: '#2f5655',
  cabin: '#b23a2e', cabinDark: '#7e2620', roof: '#2a2a33', trim: '#f4e6dc', window: '#ffd77a',
  coat: '#1b1b22', smoke: '245,241,236',
}

function ridge(rnd, n, rough) {
  const pts = new Float32Array(n + 1)
  pts[0] = rnd(); pts[n] = rnd()
  for (let step = n; step > 1; step >>= 1) {
    for (let i = step / 2; i < n; i += step) pts[i] = (pts[i - step / 2] + pts[i + step / 2]) / 2 + (rnd() - 0.5) * rough * (step / n)
  }
  let lo = Infinity, hi = -Infinity
  for (const p of pts) { lo = Math.min(lo, p); hi = Math.max(hi, p) }
  return pts.map((p) => (p - lo) / (hi - lo || 1))
}

// flat, stylised spruce: stacked tiers, one lit side, long cast shadow
function spruce(ctx, x, baseY, h, sway) {
  const tiers = 5
  const w = h * 0.26
  ctx.fillStyle = PAL.shadow
  ctx.beginPath()
  ctx.moveTo(x - w * 0.2, baseY)
  ctx.lineTo(x + h * 1.5, baseY + h * 0.22)
  ctx.lineTo(x + h * 1.45, baseY + h * 0.27)
  ctx.lineTo(x + w * 0.2, baseY + 1)
  ctx.closePath(); ctx.fill()
  for (let k = 0; k < tiers; k++) {
    const f0 = k / tiers, f1 = (k + 1.25) / tiers
    const yTop = baseY - h + h * f0 * 0.95
    const yBot = baseY - h + h * Math.min(1, f1) * 0.95
    const lean = Math.pow(1 - f0, 2) * sway
    const half = w * (0.35 + 0.65 * f1)
    ctx.fillStyle = PAL.spruce
    ctx.beginPath(); ctx.moveTo(x + lean, yTop); ctx.lineTo(x + lean - half, yBot); ctx.lineTo(x + lean + half, yBot); ctx.closePath(); ctx.fill()
    ctx.fillStyle = PAL.spruceLit
    ctx.beginPath(); ctx.moveTo(x + lean, yTop); ctx.lineTo(x + lean - half, yBot); ctx.lineTo(x + lean - half * 0.45, yBot); ctx.closePath(); ctx.fill()
    ctx.fillStyle = PAL.cap
    ctx.beginPath(); ctx.moveTo(x + lean, yTop); ctx.lineTo(x + lean - half * 0.4, yTop + (yBot - yTop) * 0.35); ctx.lineTo(x + lean + half * 0.25, yTop + (yBot - yTop) * 0.25); ctx.closePath(); ctx.fill()
  }
  ctx.fillStyle = '#3a2a2a'
  ctx.fillRect(x - w * 0.06, baseY - h * 0.05, w * 0.12, h * 0.05)
}

export const forestScene = {
  name: 'lofoten.py',
  title: 'Blue Hour, Lofoten',
  canvas: true,        // shown as painted canvas
  supersample: 4,
  underlay: 0.25,
  bloom: 0.8,
  bloomThreshold: 0.75,
  gridDots: 0.03,
  edges: 0.5,
  shimmer: 1.2,
  gamma: 1,
  blackPoint: 0.05,
  whitePoint: 0.95,

  init(W, H) {
    const rnd = seeded(1905)
    const clouds = Array.from({ length: 7 }, () => ({
      x: rnd() * W, y: H * (0.08 + rnd() * 0.36), w: W * (0.12 + rnd() * 0.22), h: H * (0.008 + rnd() * 0.012), v: W * (0.002 + rnd() * 0.004),
    }))
    const far = ridge(rnd, 16, 1.2)
    const near = ridge(rnd, 16, 0.9)
    const trees = [
      { x: 0.12, h: 0.3 }, { x: 0.18, h: 0.22 }, { x: 0.07, h: 0.18 }, { x: 0.24, h: 0.15 },
      { x: 0.86, h: 0.2 }, { x: 0.47, h: 0.09 }, { x: 0.52, h: 0.07 },
    ].map((tr, i) => ({ ...tr, ph: i * 1.7 }))
    const birds = [{ x: -0.1, y: 0.2, s: 1 }, { x: -0.14, y: 0.23, s: 0.8 }]
    const flakes = Array.from({ length: Math.round(W * H * 0.0006) }, () => ({ x: rnd() * W, y: rnd() * H, z: 0.3 + rnd() * 0.7, p: rnd() * 6.28 }))
    return { clouds, far, near, trees, birds, flakes, wind: 0.3, walker: { x: W * 0.3, step: 0, wait: 0, prints: [] }, puffs: [], cam: { x: 0, y: 0 }, gust: { x: -9999, y: -9999, k: 0 } }
  },

  paint(ctx, W, H, t, s, input, dt) {
    s.wind = 0.3 + 0.2 * Math.sin(t * 0.09)
    const horizon = H * 0.6

    // cursor = a breath of wind, and a gentle parallax
    const p = input.pointer || {}
    const tx = p.active ? (p.px / W - 0.5) : 0, ty = p.active ? (p.py / H - 0.5) : 0
    s.cam.x += (tx - s.cam.x) * Math.min(1, dt * 2.5)
    s.cam.y += (ty - s.cam.y) * Math.min(1, dt * 2.5)
    s.gust.k += ((p.active ? 1 : 0) - s.gust.k) * Math.min(1, dt * 3)
    if (p.active) { s.gust.x = p.px; s.gust.y = p.py }
    const layer = (depth) => { ctx.setTransform(1, 0, 0, 1, -s.cam.x * W * 0.025 * depth, -s.cam.y * H * 0.012 * depth) }
    s.push = (q, rad) => { // push a particle away from the cursor
      const dx = q.x - s.gust.x, dy = q.y - s.gust.y, d = Math.hypot(dx, dy) || 1
      if (d > rad || s.gust.k < 0.01) return
      const f = (1 - d / rad) * s.gust.k
      q.x += (dx / d) * f * rad * 0.06
      q.y += (dy / d) * f * rad * 0.03
    }
    layer(0.2)

    const sky = ctx.createLinearGradient(0, 0, 0, horizon)
    sky.addColorStop(0, PAL.skyTop); sky.addColorStop(0.5, PAL.skyMid); sky.addColorStop(0.85, PAL.skyLow); sky.addColorStop(1, PAL.haze)
    ctx.fillStyle = sky; ctx.fillRect(-W * 0.05, -H * 0.05, W * 1.1, H * 1.1)

    // low pale sun
    const sx = W * 0.64, sy = H * 0.37, sr = Math.min(W, H) * 0.028
    ctx.fillStyle = 'rgba(255,230,170,0.25)'
    ctx.beginPath(); ctx.arc(sx, sy, sr * 2.2, 0, 6.283); ctx.fill()
    ctx.fillStyle = PAL.sun
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 6.283); ctx.fill()

    // long thin streak clouds, drifting
    for (const c of s.clouds) {
      c.x += c.v * dt
      if (c.x - c.w > W) c.x = -c.w
      ctx.fillStyle = PAL.cloud
      ctx.beginPath(); ctx.ellipse(c.x, c.y, c.w / 2, c.h, 0, 0, 6.283); ctx.fill()
      ctx.fillStyle = PAL.cloudLit
      ctx.beginPath(); ctx.ellipse(c.x - c.w * 0.05, c.y - c.h * 0.45, c.w * 0.38, c.h * 0.45, 0, 0, 6.283); ctx.fill()
    }

    // two birds crossing slowly
    ctx.strokeStyle = '#3b3340'; ctx.lineWidth = Math.max(1, W * 0.002); ctx.lineCap = 'round'
    for (const b of s.birds) {
      b.x += dt * 0.006
      if (b.x > 1.15) b.x = -0.15
      const bx = b.x * W, by = (b.y + Math.sin(t * 0.4 + b.s) * 0.006) * H, wsz = W * 0.008 * b.s
      const flap = Math.sin(t * 5 + b.s * 3) * wsz * 0.5
      ctx.beginPath(); ctx.moveTo(bx - wsz, by - flap); ctx.lineTo(bx, by); ctx.lineTo(bx + wsz, by - flap); ctx.stroke()
    }

    // fjord peaks: flat layered bands with snow caps
    const peaks = (pts, top, base, fill) => {
      ctx.fillStyle = fill
      ctx.beginPath(); ctx.moveTo(0, base)
      const P = []
      for (let i = 0; i < pts.length; i++) P.push([(i / (pts.length - 1)) * W, base - (base - top) * Math.pow(pts[i], 1.4)])
      ctx.lineTo(P[0][0], P[0][1])
      for (let i = 1; i < P.length; i++) {
        const mx = (P[i - 1][0] + P[i][0]) / 2, my = (P[i - 1][1] + P[i][1]) / 2
        ctx.quadraticCurveTo(P[i - 1][0], P[i - 1][1], mx, my)
      }
      ctx.lineTo(P[P.length - 1][0], P[P.length - 1][1])
      ctx.lineTo(W, base); ctx.closePath(); ctx.fill()
      ctx.save(); ctx.clip()
      ctx.fillStyle = PAL.cap
      ctx.beginPath(); ctx.moveTo(0, 0)
      for (const [x, y] of P) ctx.lineTo(x, Math.min(base, y + (base - top) * 0.13 + Math.sin(x * 0.2) * 1.2))
      ctx.lineTo(W, 0); ctx.closePath(); ctx.fill()
      ctx.restore()
    }
    layer(0.45)
    peaks(s.far, H * 0.3, horizon, PAL.peakFar)
    layer(0.7)
    peaks(s.near, H * 0.43, horizon + 1, PAL.peakNear)
    layer(0.8)

    // fjord strip with drifting light lines and the sun's glitter path
    const fTop = horizon, fBot = H * 0.64
    ctx.fillStyle = PAL.fjord; ctx.fillRect(-W * 0.05, fTop, W * 1.1, fBot - fTop)
    ctx.fillStyle = PAL.fjordLit
    for (let k = 0; k < 6; k++) {
      const y = fTop + (fBot - fTop) * (0.2 + k * 0.13)
      const x = ((k * 97 + t * W * 0.01) % (W * 1.2)) - W * 0.1
      ctx.fillRect(x, y, W * (0.05 + (k % 3) * 0.03), Math.max(1, H * 0.003))
    }
    ctx.fillStyle = 'rgba(255,225,160,0.8)'
    for (let k = 0; k < 4; k++) {
      const y = fTop + (fBot - fTop) * (0.15 + k * 0.22)
      ctx.fillRect(sx - W * 0.015 + Math.sin(t * 1.2 + k) * W * 0.004, y, W * 0.03 * (1 - k * 0.15), Math.max(1, H * 0.003))
    }

    // pink sunset snow plain
    const snow = ctx.createLinearGradient(0, fBot, 0, H)
    snow.addColorStop(0, PAL.snowFar); snow.addColorStop(0.5, PAL.snowNear); snow.addColorStop(1, PAL.snowEdge)
    layer(1)
    ctx.fillStyle = snow; ctx.fillRect(-W * 0.05, fBot, W * 1.1, H * 1.05 - fBot)

    // trees in perspective: taller = closer
    const depthY = (h) => fBot + (H - fBot) * smooth(0.05, 0.35, h) * 0.75
    for (const tr of [...s.trees].sort((a, b) => a.h - b.h)) {
      const hh = tr.h * H
      spruce(ctx, tr.x * W, depthY(tr.h), hh, Math.sin(t * 0.6 + tr.ph) * hh * 0.015)
    }

    paintCabin(ctx, W, H, t, depthY(0.11), W * 0.71)
    layer(1.25)
    paintTraveller(ctx, W, H, t, s, dt)
    layer(1.5)

    for (const f of s.flakes) {
      f.y += (4 + f.z * 9) * dt; f.x += (Math.sin(t * 0.7 + f.p) * 3 * f.z + s.wind * 4) * dt
      if (f.y > H) { f.y -= H; f.x = Math.random() * W }
      if (f.x > W) f.x -= W
      if (f.x < 0) f.x += W
      s.push(f, Math.min(W, H) * 0.12)
      ctx.fillStyle = `rgba(255,250,246,${0.5 + f.z * 0.4})`
      const z = 0.8 + f.z * 1.4
      ctx.fillRect(f.x, f.y, z, z)
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
  },

  hud(s) {
    return `smoke ${s.puffs.length} · wind ${(s.wind * 6 + s.gust.k * 4).toFixed(1)} m/s · −9°C`
  },
}

function paintCabin(ctx, W, H, t, groundY, cx) {
  const w = W * 0.07, h = w * 0.55
  const x0 = cx - w / 2, y0 = groundY - h
  ctx.fillStyle = PAL.shadow
  ctx.beginPath(); ctx.moveTo(x0, groundY); ctx.lineTo(x0 + w, groundY); ctx.lineTo(x0 + w + w * 1.6, groundY + h * 0.5); ctx.lineTo(x0 + w * 1.4, groundY + h * 0.5); ctx.closePath(); ctx.fill()
  ctx.fillStyle = PAL.cabin; ctx.fillRect(x0, y0, w, h)
  ctx.fillStyle = PAL.cabinDark; ctx.fillRect(x0 + w * 0.62, y0, w * 0.38, h)
  ctx.fillStyle = PAL.roof
  ctx.beginPath(); ctx.moveTo(x0 - w * 0.1, y0); ctx.lineTo(x0 + w * 0.3, y0 - h * 0.6); ctx.lineTo(x0 + w * 1.1, y0 - h * 0.6); ctx.lineTo(x0 + w * 1.1, y0); ctx.closePath(); ctx.fill()
  ctx.fillStyle = PAL.cap
  ctx.beginPath(); ctx.moveTo(x0 - w * 0.1, y0 - 1); ctx.lineTo(x0 + w * 0.3, y0 - h * 0.62); ctx.lineTo(x0 + w * 1.1, y0 - h * 0.62); ctx.lineTo(x0 + w * 1.1, y0 - h * 0.45); ctx.lineTo(x0 + w * 0.32, y0 - h * 0.45); ctx.closePath(); ctx.fill()
  ctx.fillStyle = PAL.trim; ctx.fillRect(x0 + w * 0.18, y0 + h * 0.3, w * 0.22, h * 0.32)
  const flick = 0.9 + 0.1 * Math.sin(t * 6) * Math.sin(t * 2.3)
  ctx.fillStyle = PAL.window; ctx.globalAlpha = flick
  ctx.fillRect(x0 + w * 0.21, y0 + h * 0.34, w * 0.16, h * 0.24)
  ctx.globalAlpha = 1
}

// A traveller in a long coat walking slowly through; cigarette smoke rising in one long column.
function paintTraveller(ctx, W, H, t, s, dt) {
  const w = s.walker
  const groundY = H * 0.9
  const h = H * 0.27
  const speed = W / 140
  if (w.wait > 0) w.wait -= dt
  else {
    w.x += speed * dt
    w.step += dt * 1.1
    if (w.x > W * 1.08) { w.x = -W * 0.08; w.wait = 3; w.prints = [] }
  }
  const x = w.x, phase = w.step * Math.PI
  if (Math.floor(w.step * 2) !== w.lastPrint && w.wait <= 0) {
    w.lastPrint = Math.floor(w.step * 2)
    w.prints.push({ x: x + (w.lastPrint % 2 ? 1.5 : -1.5), a: 1 })
  }
  for (const p of w.prints) {
    ctx.fillStyle = `rgba(170,80,90,${0.35 * p.a})`
    ctx.beginPath(); ctx.ellipse(p.x, groundY + h * 0.01, h * 0.03, h * 0.008, 0, 0, 6.283); ctx.fill()
    p.a -= dt * 0.01
  }
  w.prints = w.prints.filter((p) => p.a > 0)

  ctx.fillStyle = PAL.shadow
  ctx.beginPath(); ctx.moveTo(x - h * 0.05, groundY); ctx.lineTo(x + h * 1.1, groundY + h * 0.2); ctx.lineTo(x + h * 1.05, groundY + h * 0.26); ctx.lineTo(x + h * 0.05, groundY + 1); ctx.closePath(); ctx.fill()

  const bob = Math.abs(Math.sin(phase)) * h * 0.012
  const top = groundY - h + bob
  const stride = Math.sin(phase) * h * 0.07
  ctx.strokeStyle = PAL.coat; ctx.lineCap = 'round'; ctx.lineWidth = h * 0.06
  ctx.beginPath()
  ctx.moveTo(x, top + h * 0.7); ctx.lineTo(x + stride, groundY)
  ctx.moveTo(x, top + h * 0.7); ctx.lineTo(x - stride, groundY)
  ctx.stroke()
  ctx.fillStyle = PAL.coat
  ctx.beginPath()
  ctx.moveTo(x - h * 0.075, top + h * 0.17); ctx.lineTo(x + h * 0.075, top + h * 0.17)
  ctx.lineTo(x + h * 0.1 + stride * 0.12, top + h * 0.75); ctx.lineTo(x - h * 0.1 + stride * 0.12, top + h * 0.75)
  ctx.closePath(); ctx.fill()
  ctx.strokeStyle = 'rgba(240,160,140,0.55)'; ctx.lineWidth = Math.max(0.8, h * 0.012)
  ctx.beginPath(); ctx.moveTo(x - h * 0.075, top + h * 0.19); ctx.lineTo(x - h * 0.1, top + h * 0.73); ctx.stroke()
  ctx.fillStyle = '#2b2226'
  ctx.beginPath(); ctx.arc(x + h * 0.01, top + h * 0.1, h * 0.06, 0, 6.283); ctx.fill()
  ctx.fillStyle = '#26262e'
  ctx.beginPath(); ctx.arc(x + h * 0.01, top + h * 0.085, h * 0.063, Math.PI, 0); ctx.fill()

  const cyc = (t + 100) % 8
  const lift = cyc < 2 ? smooth(0, 0.5, cyc) * (1 - smooth(1.5, 2, cyc)) : 0
  const shoulder = [x + h * 0.05, top + h * 0.21]
  const hand = lift > 0 ? [x + h * (0.11 - 0.05 * lift), top + h * (0.4 - 0.25 * lift)] : [x + h * 0.11, top + h * 0.42]
  ctx.strokeStyle = PAL.coat; ctx.lineWidth = h * 0.05
  ctx.beginPath(); ctx.moveTo(shoulder[0], shoulder[1]); ctx.lineTo(hand[0], hand[1]); ctx.stroke()
  const ember = [hand[0] + h * 0.03, hand[1] - h * 0.006]
  ctx.strokeStyle = '#f3efe6'; ctx.lineWidth = h * 0.012
  ctx.beginPath(); ctx.moveTo(hand[0], hand[1]); ctx.lineTo(ember[0], ember[1]); ctx.stroke()
  ctx.fillStyle = lift > 0.8 ? '#ff7a3a' : '#e8603a'
  ctx.beginPath(); ctx.arc(ember[0], ember[1], h * 0.009, 0, 6.283); ctx.fill()

  const n = Math.floor(dt * 45 + Math.random())
  for (let k = 0; k < n; k++) s.puffs.push({ x: ember[0], y: ember[1] - 1, r: h * 0.006, a: 0.5, age: 0, ph: t * 1.3, j: Math.random() - 0.5, vx: 0 })
  if (cyc > 2.2 && cyc < 3.2 && Math.random() < dt * 25) {
    s.puffs.push({ x: x + h * 0.06, y: top + h * 0.11, r: h * 0.012, a: 0.6, age: 0, ph: Math.random() * 6.28, vx: h * 0.15 })
  }
  for (const p of s.puffs) {
    p.age += dt
    p.y -= dt * h * (0.32 + p.age * 0.02)
    // a travelling wave up the column: it snakes more the higher it gets, then frays
    const sway = Math.sin(p.age * 1.7 - p.ph) * h * (0.02 + p.age * 0.035)
    const fray = (p.j || 0) * h * 0.04 * Math.max(0, p.age - 2.5)
    p.x += (p.vx - speed * 0.85 + s.wind * h * 0.05 + fray) * dt + (sway - (p.sw || 0))
    p.sw = sway
    if (s.push) s.push(p, h * 0.9)
    p.vx *= 1 - dt
    p.r += dt * h * (0.004 + p.age * 0.002)
    p.a -= dt * (0.045 + p.age * 0.01)
    if (p.a <= 0) continue
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 1.8)
    g.addColorStop(0, `rgba(${PAL.smoke},${p.a * 0.45})`); g.addColorStop(1, `rgba(${PAL.smoke},0)`)
    ctx.fillStyle = g
    ctx.fillRect(p.x - p.r * 1.8, p.y - p.r * 1.8, p.r * 3.6, p.r * 3.6)
  }
  s.puffs = s.puffs.filter((p) => p.a > 0 && p.y > -10)
}
