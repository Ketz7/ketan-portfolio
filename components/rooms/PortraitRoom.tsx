'use client'

import { useState } from 'react'
import Room from '@/components/Gallery/Room'
import PaintingPanel from '@/components/Gallery/PaintingPanel'
import CandleGlow from '@/components/ui/CandleGlow'
import RoomLabel from '@/components/Gallery/RoomLabel'
import LivingPainting from '@/components/Gallery/LivingPainting'

export default function PortraitRoom() {
  const [open, setOpen] = useState(false)

  return (
    <Room id="portrait">
      <CandleGlow x="42%" y="48%" intensity={1.2} />
      <RoomLabel number="Room II" title="The Portrait Room" />

      <div
        className="room-row"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          gap: 'clamp(40px, 6vw, 100px)',
          padding: '60px 48px 80px',
        }}
      >
        {/* Living portrait: drawn in characters, scrambles under the cursor */}
        <LivingPainting
          art="portrait"
          width="clamp(220px, 22vw, 320px)"
          height="clamp(280px, 28vw, 420px)"
          fontSize={7}
          onClick={() => setOpen(true)}
        />

        {/* Wall text */}
        <div style={{ maxWidth: '340px' }}>
          <h2
            style={{
              fontFamily: 'var(--font-cinzel), serif',
              fontSize: 'clamp(22px, 3vw, 38px)',
              color: 'var(--text-primary)',
              letterSpacing: '0.08em',
              marginBottom: '20px',
              lineHeight: 1.2,
            }}
          >
            The Portrait Room
          </h2>
          <div style={{ width: '40px', height: '1px', background: 'var(--frame-gold)', marginBottom: '20px', opacity: 0.6 }} aria-hidden="true" />
          <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '15px', color: 'var(--text-muted)', lineHeight: 1.75 }}>
            Drawn in characters from a photograph. Hover to scramble it, click it to read the story behind the engineer.
          </p>
        </div>
      </div>

      <PaintingPanel isOpen={open} onClose={() => setOpen(false)} title="About Ketan">
        <p style={{ marginBottom: '20px', fontSize: '15px', lineHeight: 1.75 }}>
          I&apos;m a Senior Software Engineer based in India, with a degree from Northumbria University in the UK.
          I&apos;ve spent the last 5+ years building systems that quietly do a lot of heavy lifting — credential
          platforms handling 300,000 requests a day, pipelines that cut infrastructure costs by 80%, search
          engines that surface the right document from thousands.
        </p>
        <p style={{ marginBottom: '20px', fontSize: '15px', lineHeight: 1.75 }}>
          My background spans backend engineering, cloud infrastructure, data pipelines, and more recently
          GenAI — building RAG systems that actually work in production, not just demos.
        </p>
        <p style={{ marginBottom: '20px', fontSize: '15px', lineHeight: 1.75 }}>
          I&apos;m open to relocating or working remotely with EU-based teams.
          I&apos;m drawn to companies that care about craft, move thoughtfully, and build things that last.
        </p>
        <p style={{ fontSize: '14px', color: 'var(--candle-warm)', fontStyle: 'italic' }}>
          Visa sponsorship required.
        </p>
      </PaintingPanel>
    </Room>
  )
}
