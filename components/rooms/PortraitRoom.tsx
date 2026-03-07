'use client'

import { useState } from 'react'
import Room from '@/components/Gallery/Room'
import PaintingPanel from '@/components/Gallery/PaintingPanel'
import CandleGlow from '@/components/ui/CandleGlow'
import RoomLabel from '@/components/Gallery/RoomLabel'

export default function PortraitRoom() {
  const [open, setOpen] = useState(false)

  return (
    <Room id="portrait">
      <CandleGlow x="42%" y="48%" intensity={1.2} />
      <RoomLabel number="Room II" title="The Portrait Room" />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          gap: 'clamp(40px, 6vw, 100px)',
          padding: '60px 48px 80px',
        }}
      >
        {/* Painting — Rembrandt placeholder */}
        {/* Replace with actual Painting component + /paintings/portrait.webp once downloaded */}
        <div
          onClick={() => setOpen(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') setOpen(true) }}
          aria-label="Open About Ketan"
          style={{
            position: 'relative',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          {/* Gold frame */}
          <div
            style={{
              padding: '14px',
              background: 'linear-gradient(135deg, #A07830 0%, #6B4F10 25%, #C09040 50%, #6B4F10 75%, #A07830 100%)',
              boxShadow: '0 0 40px rgba(196,135,42,0.35), 0 8px 32px rgba(0,0,0,0.8)',
            }}
          >
            <div style={{ padding: '6px', background: 'linear-gradient(135deg, #4A3008, #8B6020, #4A3008)' }}>
              <div style={{ width: 'clamp(220px, 22vw, 320px)', height: 'clamp(280px, 28vw, 420px)', overflow: 'hidden', position: 'relative' }}>
              <img
                src="/paintings/portrait.webp"
                alt="Portrait study in the style of Rembrandt"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center top',
                  filter: 'brightness(0.75) sepia(0.2) contrast(1.1)',
                  display: 'block',
                }}
              />
            </div>
            </div>
          </div>
          {/* Placard */}
          <div style={{ marginTop: '12px', textAlign: 'center', padding: '8px 16px', background: 'rgba(12,12,20,0.8)', border: '1px solid rgba(139,105,20,0.3)' }}>
            <p style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: '11px', color: 'var(--text-primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>The Engineer</p>
            <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>Oil on canvas, 2024</p>
          </div>
        </div>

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
          <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.75 }}>
            Click the portrait to read the story behind the engineer.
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
