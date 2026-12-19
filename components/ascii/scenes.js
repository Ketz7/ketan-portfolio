// components/ascii/scenes.js
// Cell-buffer ASCII scenes (the older format; painted scenes live in ./paint). Each fills a buffer every frame:
//   buf.b  brightness 0..1 (picks the glyph from RAMP)
//   buf.r/g/bl  colour 0..255
//   buf.ch  optional fixed char code (0 = use the brightness ramp)
// Plain JS, no React, so it can be reused anywhere (blog posts, OG images...).

export const RAMP = ' .:-=+*#%@'

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
function hash(x, y = 0, z = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}
function seeded(seed) {
  let s = seed >>> 0
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0) / 4294967295
}

function set(buf, x, y, b, r, g, bl, ch = 0) {
  if (x < 0 || y < 0 || x >= buf.cols || y >= buf.rows) return
  const i = y * buf.cols + x
  buf.b[i] = b
  buf.r[i] = r
  buf.g[i] = g
  buf.bl[i] = bl
  buf.ch[i] = ch
}
function text(buf, x, y, str, r, g, bl, b = 1) {
  for (let k = 0; k < str.length; k++) set(buf, x + k, y, b, r, g, bl, str.charCodeAt(k))
}
function line(buf, x0, y0, x1, y1, fn) {
  // Bresenham; fn(x, y, progress 0..1, slopeChar)
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0)
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1
  const steep = Math.abs(dy) > dx * 2, flat = dx > Math.abs(dy) * 2
  const ch = steep ? '|' : flat ? '-' : sx === sy ? '\\' : '/'
  const n = Math.max(dx, -dy) || 1
  let err = dx + dy, x = x0, y = y0, k = 0
  for (;;) {
    fn(x, y, k / n, ch)
    if (x === x1 && y === y1) break
    const e2 = 2 * err
    if (e2 >= dy) { err += dy; x += sx }
    if (e2 <= dx) { err += dx; y += sy }
    k++
  }
}

// =====================================================================
// RAG retrieval: a query drifts through embedding space, top-k light up
// =====================================================================
const TOPICS = [
  { c: [78, 205, 196], cx: 0.2, cy: 0.3, label: '10-K filings' },
  { c: [255, 107, 107], cx: 0.76, cy: 0.27, label: 'earnings calls' },
  { c: [255, 196, 87], cx: 0.3, cy: 0.74, label: 'market news' },
  { c: [167, 139, 250], cx: 0.72, cy: 0.74, label: 'broker research' },
]
export const ragScene = {
  name: 'retrieve.py',
  init() {
    const rnd = seeded(42)
    const docs = []
    TOPICS.forEach((tp, ti) => {
      for (let k = 0; k < 34; k++) {
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.16
        docs.push({ u: tp.cx + Math.cos(a) * rr, v: tp.cy + Math.sin(a) * rr * 1.3, ph: rnd() * 10, ti })
      }
    })
    return { docs }
  },
  frame(buf, s, t) {
    const { cols, rows } = buf
    buf.b.fill(0); buf.ch.fill(0)
    // faint grid
    for (let y = 1; y < rows; y += 3) for (let x = 2; x < cols; x += 6) set(buf, x, y, 0.12, 80, 90, 120, 46)

    // soft cluster haze (labels are drawn last, so documents never overwrite their letters)
    TOPICS.forEach((tp) => {
      const cx = Math.round(tp.cx * cols), cy = Math.round(tp.cy * rows)
      for (let y = cy - 6; y <= cy + 6; y++) for (let x = cx - 14; x <= cx + 14; x++) {
        const d = Math.hypot((x - cx) / 14, (y - cy) / 6)
        if (d < 1 && hash(x, y, Math.floor(t * 2)) > 0.55) set(buf, x, y, 0.18 * (1 - d) + 0.06, ...tp.c, 46)
      }
    })

    // query wanders on a lissajous path
    const qu = 0.5 + 0.3 * Math.sin(t * 0.21), qv = 0.5 + 0.28 * Math.sin(t * 0.33 + 1)
    const qx = Math.round(qu * (cols - 1)), qy = Math.round(qv * (rows - 1))
    const W = cols, H = rows * 2 // aspect-correct distance space

    const pos = s.docs.map((d, i) => {
      const u = d.u + 0.015 * Math.sin(t * 0.4 + d.ph), v = d.v + 0.015 * Math.cos(t * 0.35 + d.ph)
      const x = Math.round(clamp(u) * (cols - 1)), y = Math.round(clamp(v) * (rows - 1))
      const dist = Math.hypot((u - qu) * W, (v - qv) * H)
      return { i, x, y, dist, ti: d.ti }
    })
    const ranked = [...pos].sort((a, b) => a.dist - b.dist)
    const K = 6, top = ranked.slice(0, K)
    const maxD = Math.hypot(W, H) * 0.5

    // edges with packets flowing back to the query
    top.forEach((p, rank) => {
      const [r, g, bl] = TOPICS[p.ti].c
      line(buf, p.x, p.y, qx, qy, (x, y, prog, ch) => {
        const pkt = (t * 0.8 + rank * 0.17) % 1
        const near = Math.abs(prog - pkt) < 0.06
        set(buf, x, y, near ? 1 : 0.35, near ? 255 : r, near ? 255 : g, near ? 255 : bl, near ? 42 : ch.charCodeAt(0))
      })
    })

    // documents
    const isTop = new Set(top.map((p) => p.i))
    for (const p of pos) {
      const [r, g, bl] = TOPICS[p.ti].c
      if (isTop.has(p.i)) {
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) set(buf, p.x + dx, p.y + dy, 0.5, r, g, bl, 0)
        set(buf, p.x, p.y, 1, 255, 255, 255, 64) // '@'
        const score = (1 - p.dist / maxD).toFixed(2)
        text(buf, p.x + 2, p.y, score, r, g, bl, 0.9)
      } else {
        const tw = 0.45 + 0.25 * Math.sin(t * 2 + p.i)
        set(buf, p.x, p.y, tw, r, g, bl, p.i % 3 ? 42 : 111) // '*' / 'o'
      }
    }

    // query: rotating ring + label
    for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2
      const x = Math.round(qx + Math.cos(ang) * 5), y = Math.round(qy + Math.sin(ang) * 2.5)
      const k = 0.5 + 0.5 * Math.sin(ang * 3 - t * 4)
      set(buf, x, y, 0.3 + 0.7 * k, 120, 240, 255, k > 0.6 ? 111 : 46)
    }
    set(buf, qx, qy, 1, 255, 255, 255, 81) // 'Q'
    TOPICS.forEach((tp) => {
      const cx = Math.round(tp.cx * cols), cy = Math.round(tp.cy * rows)
      text(buf, cx - Math.floor(tp.label.length / 2), Math.min(rows - 2, cy + 7), tp.label, ...tp.c, 0.75)
    })
    const label = 'q: "Q3 revenue drivers?"'
    text(buf, Math.min(cols - label.length - 1, qx + 7), Math.max(0, qy - 3), label, 140, 245, 255, 1)
    text(buf, 1, rows - 1, `top_k=${K}  index=hnsw  dims=1536`, 110, 120, 150, 0.7)
  },
}
