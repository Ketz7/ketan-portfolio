'use client'

// A woven garment on its hanger. Brush it with the cursor and it swings (a damped pendulum
// around the hook); a new look swings in. The loop sleeps when the garment is at rest.
import { useEffect, useRef } from 'react'
import { weave, type Cut } from './garments'

interface GarmentProps {
  cut: Cut
  fabric: string[]
  metric: string
  label: string // accessible description of the look
}

const css = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback

export default function Garment({ cut, fabric, metric, label }: GarmentProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const swingRef = useRef<HTMLDivElement>(null)
  const sim = useRef({ a: 0, v: 0, raf: 0, lastX: null as number | null, reduced: false })

  // weave the cloth whenever the look changes
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let cancelled = false
    const draw = () => {
      if (cancelled) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = 400 * dpr
      canvas.height = 520 * dpr
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      weave(ctx, {
        cut, fabric, metric,
        ink: css('--runway-ink', '#101012'),
        accent: css('--klein', '#1F2BFF'),
        font: css('--font-space-mono', 'monospace') + ', monospace',
      })
    }
    document.fonts.ready.then(draw)
    return () => { cancelled = true }
  }, [cut, fabric, metric])

  // the pendulum
  const step = () => {
    const s = sim.current
    s.v += -0.014 * s.a - 0.045 * s.v
    s.a += s.v
    if (swingRef.current) swingRef.current.style.transform = `rotate(${s.a}rad)`
    if (Math.abs(s.a) < 0.0004 && Math.abs(s.v) < 0.0004) { s.a = 0; s.v = 0; s.raf = 0; return }
    s.raf = requestAnimationFrame(step)
  }
  const push = (impulse: number) => {
    const s = sim.current
    if (s.reduced) return
    s.v = Math.max(-0.05, Math.min(0.05, s.v + impulse))
    if (!s.raf) s.raf = requestAnimationFrame(step)
  }

  useEffect(() => {
    const s = sim.current
    s.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return () => cancelAnimationFrame(s.raf)
  }, [])

  // every new look swings in on its hanger
  useEffect(() => { push(0.035) }, [cut]) // eslint-disable-line react-hooks/exhaustive-deps

  const onMove = (e: React.PointerEvent) => {
    const s = sim.current
    if (s.lastX !== null) push((e.clientX - s.lastX) * 0.0009)
    s.lastX = e.clientX
  }

  return (
    <div className="garment" onPointerMove={onMove} onPointerLeave={() => { sim.current.lastX = null }}>
      <div ref={swingRef} className="garment-swing">
        <canvas ref={canvasRef} className="garment-canvas" role="img" aria-label={label} />
      </div>
    </div>
  )
}
