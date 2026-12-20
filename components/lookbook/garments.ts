// components/lookbook/garments.ts
// Garment silhouettes for the Lookbook, in a 400 x 520 design box (hanger bar at the top).
// A garment is woven, not drawn: rows of monospace text from the system's own stack,
// clipped to the silhouette, with the headline metric woven in, in blue.

type Pt = [number, number]
export type Cut = 'trench' | 'hoodie' | 'puffer' | 'blazer'

interface Pattern {
  pieces: Pt[][] // filled with fabric
  cutouts?: Pt[][] // necklines etc., removed from the fabric (even-odd)
  details: (ctx: CanvasRenderingContext2D, ink: string, accent: string) => void
}

const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [400 - x, y])

const TRENCH_SLEEVE: Pt[] = [[100, 64], [82, 92], [54, 200], [38, 336], [64, 342], [86, 226], [96, 150]]
const HOODIE_SLEEVE: Pt[] = [[92, 80], [70, 112], [32, 296], [28, 404], [64, 408], [80, 300], [92, 200]]
const PUFFER_SLEEVE: Pt[] = [[74, 82], [52, 122], [24, 300], [32, 368], [72, 364], [84, 236]]
const BLAZER_SLEEVE: Pt[] = [[104, 66], [88, 94], [68, 260], [62, 424], [86, 428], [100, 284], [108, 160]]

const trace = (target: CanvasRenderingContext2D | Path2D, pts: Pt[]) => {
  pts.forEach(([x, y], i) => {
    if (i) target.lineTo(x, y)
    else target.moveTo(x, y)
  })
}

const line = (ctx: CanvasRenderingContext2D, pts: Pt[]) => {
  ctx.beginPath()
  trace(ctx, pts)
  ctx.stroke()
}

export const PATTERNS = {
  trench: {
    pieces: [
      [[150, 52], [250, 52], [300, 64], [318, 92], [322, 300], [342, 506], [58, 506], [78, 300], [82, 92], [100, 64]],
      TRENCH_SLEEVE, mirror(TRENCH_SLEEVE),
    ],
    cutouts: [[[172, 52], [200, 150], [228, 52]]],
    details(ctx, ink, accent) {
      ctx.fillStyle = ink
      ctx.fillRect(80, 290, 240, 14) // belt
      ctx.fillStyle = accent
      ctx.fillRect(192, 286, 16, 22) // buckle
      ctx.strokeStyle = ink; ctx.lineWidth = 1.5
      line(ctx, [[200, 150], [200, 506]]) // front opening
      line(ctx, [[172, 52], [150, 120], [200, 150]]) // lapels
      line(ctx, [[228, 52], [250, 120], [200, 150]])
    },
  },
  hoodie: {
    pieces: [
      [[136, 62], [140, 30], [170, 14], [230, 14], [260, 30], [264, 62]], // hood, behind
      [[140, 62], [260, 62], [310, 80], [330, 112], [330, 420], [300, 442], [100, 442], [70, 420], [70, 112], [90, 80]],
      HOODIE_SLEEVE, mirror(HOODIE_SLEEVE),
    ],
    cutouts: [[[168, 62], [200, 96], [232, 62]]],
    details(ctx, ink, accent) {
      ctx.strokeStyle = ink; ctx.lineWidth = 1.5
      ctx.strokeRect(136, 300, 128, 74) // kangaroo pocket
      ctx.strokeStyle = accent; ctx.lineWidth = 2.5
      line(ctx, [[186, 96], [182, 168]]) // drawstrings
      line(ctx, [[214, 96], [218, 168]])
      ctx.fillStyle = accent
      ctx.fillRect(176, 166, 10, 8); ctx.fillRect(214, 166, 10, 8)
    },
  },
  puffer: {
    pieces: [
      [[140, 58], [140, 24], [260, 24], [260, 58]], // high collar
      [[128, 58], [272, 58], [332, 82], [352, 122], [354, 384], [46, 384], [48, 122], [68, 82]],
      PUFFER_SLEEVE, mirror(PUFFER_SLEEVE),
    ],
    details(ctx, ink, accent) {
      ctx.strokeStyle = ink; ctx.lineWidth = 1.5
      for (let y = 110; y < 384; y += 46) line(ctx, [[48, y], [352, y]]) // quilting
      for (let y = 130; y < 368; y += 46) { line(ctx, [[30, y + 20], [80, y + 14]]); line(ctx, [[370, y + 20], [320, y + 14]]) }
      ctx.strokeStyle = accent; ctx.lineWidth = 3
      line(ctx, [[200, 24], [200, 384]]) // the zip
    },
  },
  blazer: {
    pieces: [
      [[150, 56], [250, 56], [296, 66], [312, 94], [306, 282], [316, 472], [84, 472], [94, 282], [88, 94], [104, 66]],
      BLAZER_SLEEVE, mirror(BLAZER_SLEEVE),
    ],
    cutouts: [[[168, 56], [200, 252], [232, 56]]],
    details(ctx, ink, accent) {
      ctx.strokeStyle = ink; ctx.lineWidth = 1.5
      line(ctx, [[168, 56], [138, 150], [176, 172], [200, 252]]) // notched lapels
      line(ctx, [[232, 56], [262, 150], [224, 172], [200, 252]])
      line(ctx, [[200, 252], [200, 472]])
      line(ctx, [[112, 360], [164, 356]]); line(ctx, [[288, 360], [236, 356]]) // pocket flaps
      ctx.fillStyle = accent
      for (const y of [300, 350]) { ctx.beginPath(); ctx.arc(208, y, 6, 0, Math.PI * 2); ctx.fill() }
      ctx.fillRect(248, 138, 26, 4) // pocket square
    },
  },
} satisfies Record<Cut, Pattern>

const pathFor = (polys: Pt[][]) => {
  const p = new Path2D()
  for (const poly of polys) {
    trace(p, poly)
    p.closePath()
  }
  return p
}

export interface WeaveOptions {
  cut: Cut
  fabric: string[] // the system's stack: woven as the cloth
  metric: string // woven in, in the accent colour
  ink: string
  accent: string
  font: string // CSS font-family for the weave
}

/** Draw the hanger and the woven garment into ctx (already scaled to the 400 x 520 box). */
export function weave(ctx: CanvasRenderingContext2D, o: WeaveOptions) {
  const pat: Pattern = PATTERNS[o.cut]
  ctx.clearRect(0, 0, 400, 520)

  // the hanger
  ctx.strokeStyle = o.ink; ctx.lineWidth = 2.5; ctx.lineCap = 'round'
  ctx.beginPath(); ctx.arc(200, 16, 9, Math.PI, Math.PI * 2.35); ctx.stroke() // hook
  line(ctx, [[200, 26], [200, 34]])
  line(ctx, [[200, 34], [112, 60], [288, 60], [200, 34]])

  // the cloth: text rows, clipped to the silhouette minus the cutouts
  const silhouette = pathFor(pat.pieces)
  ctx.save()
  ctx.clip(silhouette, 'nonzero')
  if (pat.cutouts) {
    const outer = new Path2D(); outer.rect(0, 0, 400, 520)
    outer.addPath(pathFor(pat.cutouts))
    ctx.clip(outer, 'evenodd')
  }
  ctx.font = `700 11px ${o.font}`
  ctx.textBaseline = 'top'
  const words = o.fabric.map((w) => w.toUpperCase())
  const lh = 12.5
  let row = 0
  for (let y = 0; y < 520; y += lh, row++) {
    let x = -((row * 23) % 60) // each row offset, like a weave
    let k = row
    while (x < 400) {
      const isMetric = k % 7 === 3
      const word = isMetric ? o.metric.toUpperCase() : words[k % words.length]
      ctx.fillStyle = isMetric ? o.accent : o.ink
      ctx.fillText(word, x, y)
      x += ctx.measureText(word + ' / ').width
      if (!isMetric) { ctx.fillStyle = o.ink; ctx.fillText('/', x - ctx.measureText('/ ').width, y) }
      k++
    }
  }
  ctx.restore()

  // the outline and the tailoring
  ctx.strokeStyle = o.ink; ctx.lineWidth = 2; ctx.lineJoin = 'round'
  ctx.stroke(silhouette)
  pat.details(ctx, o.ink, o.accent)
}
