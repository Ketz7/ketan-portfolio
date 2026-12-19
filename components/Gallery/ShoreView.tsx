'use client'

// The resting sea, shared by Room VI and the full-screen /stay page.
// Caption, tide and surf all read one clock, so "breathe in" is the wave coming in.
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import AsciiGL from '@/components/ascii/gl/AsciiGL'
import { ARTWORKS } from '@/components/ascii/registry'
import { BREATH, breathAt } from '@/components/ascii/paint/sea'
import { startSurf } from '@/components/ascii/ambience'

export default function ShoreView({ fullscreen = false }: { fullscreen?: boolean }) {
  const t0 = useRef(0)
  const [phase, setPhase] = useState('breathe in')
  const [sound, setSound] = useState(false)

  useEffect(() => {
    t0.current = performance.now()
    const id = setInterval(() => {
      const t = ((performance.now() - t0.current) / 1000) % BREATH
      setPhase(t < BREATH / 2 ? 'breathe in' : 'breathe out')
    }, 200)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!sound) return
    const surf = startSurf(() => breathAt((performance.now() - t0.current) / 1000))
    return () => surf.stop()
  }, [sound])

  return (
    <div className="shore" style={{ position: 'absolute', inset: 0 }}>
      <AsciiGL scene={ARTWORKS.sea.scene} fontSize={11} className="w-full h-full" interactive={false} />

      <p className="shore-breath" aria-hidden="true">
        <span key={phase}>{phase}</span>
      </p>

      {fullscreen && (
        <Link href="/" className="shore-back">← ketanmaurya.com</Link>
      )}

      <div className="shore-wall">
        <h2 className="shore-title">Stay a while</h2>
        <p className="shore-copy">
          The tide comes in as you breathe in, and draws back as you breathe out. There’s nothing else to do here.
        </p>
        <button type="button" className="gallery-btn gallery-btn--small" onClick={() => setSound((v) => !v)} aria-pressed={sound}>
          {sound ? 'Sound: on' : 'Sound: off'}
        </button>
        {!fullscreen && (
          <Link href="/stay" className="shore-link">Open full screen</Link>
        )}
      </div>
    </div>
  )
}
