// components/ascii/gl/AsciiGL.jsx
'use client'

import { useEffect, useRef } from 'react'
import { createRenderer } from './renderer'
import { createPainter } from './painter'

/**
 * Live ASCII artwork. Pass a scene object (see components/ascii/paint/*).
 *  - WebGL2 renderer with bloom / underlay / frost, Canvas2D fallback
 *  - pauses off-screen, honours prefers-reduced-motion
 *  - pointer: hover/drag wipes frost, clicks are passed to the scene
 */
/**
 * @param {{ scene: any, fontSize?: number, fps?: number, mode?: number, className?: string, style?: any, onStats?: (s: any) => void, interactive?: boolean }} props
 */
export default function AsciiGL({
  scene, fontSize = 11, fps = 30, mode = 0, className = "", style, onStats, interactive = true,
}) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const family =
      getComputedStyle(document.body).getPropertyValue('--font-space-mono').trim() ||
      getComputedStyle(document.body).getPropertyValue('--font-geist-mono').trim() ||
      'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'

    let renderer = null
    try { renderer = createRenderer(canvas) } catch (e) { console.warn('ASCII WebGL unavailable', e) }
    const ctx2d = renderer ? null : canvas.getContext('2d')
    const painter = createPainter(scene)

    let asset = null, ready = false
    let cols = 0, rows = 0, cellW = 0, cellH = 0, dpr = 1, ox = 0, oy = 0
    let raf = 0, visible = true, lastDraw = 0, t0 = performance.now()

    // Adaptive quality governor. Starts lighter on small/low-power devices, then steps down
    // (fps first, canvas resolution last) if frames run over budget. Never touches fontSize,
    // so the composition stays the same. Exposed on the wrapper as data-quality for testing.
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const nav = /** @type {any} */ (navigator)
    const lowPower = (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 4
    const FPS_STEPS = [30, 24, 20, 15].filter((s) => s <= fps)
    if (!FPS_STEPS.length || FPS_STEPS[0] !== fps) FPS_STEPS.unshift(fps)
    let fpsStep = coarse || lowPower ? Math.min(1, FPS_STEPS.length - 1) : 0
    let dprCap = coarse ? 1.5 : 2
    let costEma = 0, gapEma = 0, warmUntil = 0, overCount = 0
    const curFps = () => FPS_STEPS[fpsStep]
    const markQuality = () => { wrap.dataset.quality = `${curFps()}fps@${dpr.toFixed(2)}x` }
    function degrade() {
      if (fpsStep < FPS_STEPS.length - 1) fpsStep++
      else if (dprCap > 1) { dprCap = 1; layout() }
      else return
      costEma = gapEma = 0; overCount = 0
      warmUntil = performance.now() + 1500
      markQuality()
    }
    let frames = 0, fpsClock = performance.now(), lastHud = 0
    const input = { pointer: { x: -99, y: -99, px: 0, py: 0, active: false, down: false }, clicks: [] }
    let paintSize = { W: 1, H: 1 }

    function layout() {
      if (scene.load && !asset) return
      dpr = Math.min(window.devicePixelRatio || 1, dprCap)
      const w = wrap.clientWidth, h = wrap.clientHeight
      if (!w || !h) return
      // narrow screens get a slightly finer grid, but never coarser than asked for
      const fs = w < 520 ? Math.min(fontSize, Math.max(7, fontSize - 2)) : fontSize
      cellW = fs * 0.62
      cellH = fs * 1.08
      cols = Math.max(12, Math.floor(w / cellW))
      rows = Math.max(8, Math.floor(h / cellH))
      ox = (w - cols * cellW) / 2
      oy = (h - rows * cellH) / 2
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      paintSize = painter.resize(cols, rows, cellH / cellW, asset)
      if (renderer) renderer.buildAtlas(cellW, cellH, dpr, family)
      ready = true
      markQuality()
    }

    function draw(now) {
      if (!ready) return
      const t = (now - t0) / 1000
      const f = painter.frame(t, input)
      input.clicks.length = 0
      if (renderer) {
        renderer.draw({
          ...f, cols, rows, cellW, cellH, ox, oy, dpr, t, mode: scene.canvas ? 2 : mode,
          frost: !!scene.frost, under: scene.underlay ?? 0.22, bloomK: scene.bloom ?? 0.9, gridDots: scene.gridDots ?? 0.05,
        })
      } else {
        // fallback: plain glyphs
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx2d.fillStyle = '#000'; ctx2d.fillRect(0, 0, canvas.width, canvas.height)
        ctx2d.font = `${cellH * 0.82}px ${family}`
        ctx2d.textBaseline = 'top'
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4
          if (f.cells[i + 3] <= 32) continue
          ctx2d.fillStyle = `rgb(${f.cells[i]},${f.cells[i + 1]},${f.cells[i + 2]})`
          ctx2d.fillText(String.fromCharCode(f.cells[i + 3]), ox + x * cellW, oy + y * cellH)
        }
      }
      if (onStats) {
        frames++
        if (now - fpsClock > 1000) { onStats({ fps: frames, hud: f.hud }); frames = 0; fpsClock = now; lastHud = now }
        else if (now - lastHud > 250 && f.hud) { onStats({ hud: f.hud }); lastHud = now }
      }
    }

    function loop(now) {
      raf = 0
      if (!visible || document.hidden) return // resumed by the IntersectionObserver / visibilitychange
      raf = requestAnimationFrame(loop)
      const budget = 1000 / curFps()
      if (now - lastDraw < budget - 2) return
      const gap = lastDraw ? now - lastDraw : budget
      lastDraw = now
      const s = performance.now()
      draw(now)
      govern(performance.now() - s, gap, budget, now)
    }

    function govern(cost, gap, budget, now) {
      if (now < warmUntil) return
      // ignore huge gaps (tab switch, room scrolled back into view)
      if (gap > 400) return
      costEma = costEma ? costEma * 0.9 + cost * 0.1 : cost
      gapEma = gapEma ? gapEma * 0.9 + gap * 0.1 : gap
      // over budget = JS paint eats most of the frame, or the browser can't deliver our cadence (GPU-bound)
      const over = costEma > budget * 0.55 || gapEma > budget * 1.35
      overCount = over ? overCount + 1 : Math.max(0, overCount - 1)
      if (overCount > curFps() * 2) degrade() // ~2 s of sustained trouble
    }

    function resume() {
      if (raf || reduced || !ready || !visible || document.hidden) return
      lastDraw = 0
      warmUntil = performance.now() + 600
      raf = requestAnimationFrame(loop)
    }
    const onVis = () => resume()
    document.addEventListener('visibilitychange', onVis)

    function start() {
      layout()
      if (reduced) { draw(t0 + 8000); return }
      // paint one still frame now, so pieces that load off-screen are never an empty frame on arrival
      draw(performance.now())
      warmUntil = performance.now() + 2500 // skip shader-compile / atlas spikes
      raf = requestAnimationFrame(loop)
    }

    // resizing clears the canvas, so repaint right away instead of waiting for the next visible tick
    const ro = new ResizeObserver(() => { layout(); draw(reduced ? t0 + 8000 : performance.now()) })
    ro.observe(wrap)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; resume() })
    io.observe(wrap)

    function toCells(e) {
      const rect = canvas.getBoundingClientRect()
      const cx = (e.clientX - rect.left - ox) / cellW
      const cy = (e.clientY - rect.top - oy) / cellH
      return { cx, cy, px: (cx / cols) * paintSize.W, py: (cy / rows) * paintSize.H }
    }
    const onMove = (e) => {
      const p = toCells(e)
      Object.assign(input.pointer, { x: p.cx, y: p.cy, px: p.px, py: p.py, active: true })
    }
    const onLeave = () => { input.pointer.active = false; input.pointer.down = false }
    const onDown = (e) => { input.pointer.down = true; const p = toCells(e); input.clicks.push({ x: p.px, y: p.py }) }
    const onUp = () => { input.pointer.down = false }
    if (interactive) {
      canvas.addEventListener('pointermove', onMove)
      canvas.addEventListener('pointerleave', onLeave)
      canvas.addEventListener('pointerdown', onDown)
      window.addEventListener('pointerup', onUp)
    }

    let cancelled = false
    if (scene.load) scene.load().then((a) => { if (!cancelled) { asset = a; start() } }).catch(() => {})
    else start()

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      ro.disconnect(); io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [scene, fontSize, fps, mode, onStats, interactive])

  return (
    <div ref={wrapRef} className={`relative overflow-hidden bg-black ${className}`} style={style}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-pan-y" aria-hidden />
    </div>
  )
}
