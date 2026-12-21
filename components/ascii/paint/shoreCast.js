// components/ascii/paint/shoreCast.js
// The small cast of the shore, written straight into the ASCII grid after glyph selection:
//   a couple out for a run (the tide washes their footprints away), a fish that jumps,
//   a crab with somewhere to be, gulls, and a sailing ship that crosses the horizon on its own clock.
// One act at a time, so the sea stays restful; the first act comes early so visitors catch one.

// the couple always opens, so every visitor meets them
const ACTS = ['joggers', 'fish', 'crab', 'gulls', 'joggers', 'fish', 'crab']

// four rows tall so the couple reads at a glance; two strides
const RUNNER = [
  [' O ', '/|\\', ' | ', '/ \\'],
  [' O ', '-|/', ' | ', ' |\\'],
]
const SHIP = ['   |\\  ', '   | \\ ', ' __|__\\_', ' \\_____/']
const CRAB = ['V(;,,;)V', 'v(;,,;)v']

const INK = { figure: [240, 234, 246], mirror: [120, 120, 150], print: [150, 138, 170], fish: [226, 232, 242], ripple: [170, 182, 214], crab: [236, 132, 98], ship: [205, 200, 222], gull: [200, 196, 210] }

/** @param {number} shore resting tide line (fraction of height) */
export function createCast(shore) {
  return { shore, act: null, next: 4, i: 0, prints: [], ship: null, nextShip: 10 }
}

/** Upside down, a '/' leans the other way. */
const flipV = (row) => row.replace(/[\\/]/g, (ch) => (ch === '/' ? '\\' : '/'))

function sprite(put, art, x, y, rgb) {
  art.forEach((row, ry) => {
    for (let k = 0; k < row.length; k++) {
      const ch = row.charCodeAt(k)
      if (ch !== 32) put(Math.round(x) + k, y + ry, rgb[0], rgb[1], rgb[2], ch)
    }
  })
}

function startAct(type, cols, rows, c) {
  const dir = Math.random() < 0.5 ? 1 : -1
  if (type === 'joggers') return { type, dir, x: dir > 0 ? -8 : cols + 8, lastPrint: 0 }
  if (type === 'crab') return { type, dir, x: dir > 0 ? -9 : cols + 1, clock: 0 }
  if (type === 'gulls') {
    const y = 0.12 + Math.random() * 0.2
    return { type, birds: [0, 1, 2].map((k) => ({ x: -2 - k * 3, y: y + k * 0.025, ph: k })) }
  }
  // fish: jump somewhere away from the moon path (it sits at 62% across)
  const u = Math.random() < 0.5 ? 0.12 + Math.random() * 0.3 : 0.76 + Math.random() * 0.14
  return { type, dir, x0: Math.round(u * cols), y0: Math.round((c.shore - 0.2 + Math.random() * 0.1) * rows), age: 0 }
}

/** The couple. Returns true while still on stage. */
function stepJoggers(put, a, cols, rows, c, t, dt) {
  a.x += a.dir * cols * 0.07 * dt
  const feet = Math.round((c.shore + 0.055) * rows)
  const f = Math.floor(t * 6) % 2
  const top = feet - RUNNER[0].length + 1
  for (const [art, x] of [[RUNNER[f], a.x], [RUNNER[1 - f], a.x - a.dir * 5]]) {
    sprite(put, art, x, top, INK.figure)
    // their reflection on the wet sand, upside down and dim
    // reverse a copy (older Safari lacks toReversed)
    sprite(put, [...art].reverse().slice(0, 3).map(flipV), x, feet + 1, INK.mirror)
  }
  put(Math.round(a.x - a.dir * 5) + (a.dir > 0 ? 0 : 2), top, ...INK.figure, 126) // her ponytail, '~'
  if (t - a.lastPrint > 0.22) {
    a.lastPrint = t
    c.prints.push({ x: Math.round(a.x) + 1, y: feet, v: feet / rows, born: t })
  }
  return a.dir > 0 ? a.x < cols + 8 : a.x > -12
}

/** A fish leaps out and back in, then the rings spread. */
function stepFish(put, a, dt) {
  a.age += dt
  const u = a.age / 1.5
  if (u < 1) {
    const x = a.x0 + a.dir * u * 9
    const y = Math.round(a.y0 - Math.sin(Math.PI * u) * 3.5)
    sprite(put, [a.dir > 0 ? '><>' : '<><'], x, y, INK.fish)
    if (u < 0.12) put(a.x0 + 1, a.y0, ...INK.ripple, 42) // the splash it leaves
    return true
  }
  const r = Math.round((a.age - 1.5) * 5)
  const lx = Math.round(a.x0 + a.dir * 9) + 1
  put(lx - r, a.y0, ...INK.ripple, 40) // '('
  put(lx + r, a.y0, ...INK.ripple, 41) // ')'
  if (r < 2) put(lx, a.y0, ...INK.ripple, 111)
  return a.age < 2.6
}

/** A crab, sideways, in bursts. */
function stepCrab(put, a, cols, rows, c, t, dt) {
  a.clock += dt
  const moving = a.clock % 2 < 1.2
  if (moving) a.x += a.dir * cols * 0.05 * dt
  const y = Math.round((c.shore + 0.085) * rows)
  sprite(put, [CRAB[moving ? Math.floor(t * 8) % 2 : 0]], a.x, y, INK.crab)
  return a.dir > 0 ? a.x < cols + 2 : a.x > -10
}

function stepGulls(put, a, cols, rows, t, dt) {
  for (const bd of a.birds) {
    bd.x += dt * cols * 0.025
    const y = Math.floor(bd.y * rows + Math.sin(t * 1.5 + bd.ph) * 0.6)
    put(Math.floor(bd.x), y, ...INK.gull, Math.sin(t * 6 + bd.ph) > 0 ? 118 : 45) // 'v' flapping, '-' gliding
  }
  return !a.birds.every((bd) => bd.x > cols)
}

/** The ship keeps its own slow clock, crossing the horizon about once a minute and a half. */
function stepShip(put, c, cols, horizonRow, dt) {
  if (!c.ship) {
    c.nextShip -= dt
    if (c.nextShip <= 0) c.ship = { x: -9 }
    return
  }
  c.ship.x += cols * 0.012 * dt
  sprite(put, SHIP, c.ship.x, horizonRow - SHIP.length + 1, INK.ship)
  if (c.ship.x > cols + 1) { c.ship = null; c.nextShip = 60 + Math.random() * 40 }
}

/** Footprints stay on the wet sand until the tide comes in over them. */
function drawPrints(put, c, foot, t) {
  c.prints = c.prints.filter((p) => foot < p.v - 0.004 && t - p.born < 40)
  for (const p of c.prints) put(p.x, p.y, ...INK.print, 46)
}

/**
 * Advance and draw the cast. `foot` is where the water reaches right now (fraction of height).
 * @param {(x:number,y:number,r:number,g:number,b:number,ch:number)=>void} put
 */
export function stepCast(put, c, cols, rows, horizonRow, foot, t, dt) {
  stepShip(put, c, cols, horizonRow, dt)
  drawPrints(put, c, foot, t)
  if (!c.act) {
    c.next -= dt
    if (c.next > 0) return
    c.act = startAct(ACTS[c.i++ % ACTS.length], cols, rows, c)
  }
  const a = c.act
  let alive = false
  if (a.type === 'joggers') alive = stepJoggers(put, a, cols, rows, c, t, dt)
  else if (a.type === 'fish') alive = stepFish(put, a, dt)
  else if (a.type === 'crab') alive = stepCrab(put, a, cols, rows, c, t, dt)
  else alive = stepGulls(put, a, cols, rows, t, dt)
  if (!alive) { c.act = null; c.next = 6 + Math.random() * 7 }
}
