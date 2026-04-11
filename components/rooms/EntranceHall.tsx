'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Room from '@/components/Gallery/Room'
import CandleGlow from '@/components/ui/CandleGlow'

const SKILLS = [
  'Python · FastAPI · Backend',
  'AWS · Terraform · Cloud',
  'LangChain · RAG · GenAI',
]

export default function EntranceHall() {
  const [skillIndex, setSkillIndex] = useState(0)
  const [displayed, setDisplayed] = useState('')
  const [typing, setTyping] = useState(true)

  useEffect(() => {
    const target = SKILLS[skillIndex]
    if (typing) {
      if (displayed.length < target.length) {
        const t = setTimeout(() => setDisplayed(target.slice(0, displayed.length + 1)), 60)
        return () => clearTimeout(t)
      } else {
        const t = setTimeout(() => setTyping(false), 1800)
        return () => clearTimeout(t)
      }
    } else {
      if (displayed.length > 0) {
        const t = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 30)
        return () => clearTimeout(t)
      } else {
        setSkillIndex((i) => (i + 1) % SKILLS.length)
        setTyping(true)
      }
    }
  }, [displayed, typing, skillIndex])

  const scrollToNext = () => {
    const container = document.getElementById('gallery-container')
    if (container) container.scrollBy({ left: window.innerWidth, behavior: 'smooth' })
  }

  return (
    <Room id="entrance">
      <CandleGlow x="50%" y="50%" intensity={0.8} />

      {/* Background — Friedrich: Wanderer above the Sea of Fog */}
      <img
        src="/paintings/entrance.webp"
        alt=""
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center top',
          filter: 'brightness(0.22) sepia(0.4)',
          zIndex: 0,
        }}
      />

      {/* Content */}
      <div
        style={{
          position: 'relative',
          zIndex: 20,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          textAlign: 'center',
          padding: '0 24px',
        }}
      >
        <div
          style={{
            width: '1px',
            height: '48px',
            background: 'linear-gradient(to bottom, transparent, rgba(139,105,20,0.6))',
            marginBottom: '24px',
          }}
          aria-hidden="true"
        />

        <p
          style={{
            fontFamily: 'var(--font-cinzel), serif',
            fontSize: 'clamp(10px, 1.1vw, 12px)',
            color: 'var(--text-muted)',
            letterSpacing: '0.4em',
            textTransform: 'uppercase',
            marginBottom: '16px',
          }}
        >
          Welcome to the gallery of
        </p>

        <h1
          style={{
            fontFamily: 'var(--font-cinzel), serif',
            fontSize: 'clamp(32px, 6vw, 80px)',
            fontWeight: 700,
            color: 'var(--text-primary)',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            lineHeight: 1.1,
            marginBottom: '12px',
            textShadow: '0 0 60px rgba(196,135,42,0.3)',
          }}
        >
          Ketan Maurya
        </h1>

        <div
          style={{
            width: '80px',
            height: '1px',
            background: 'var(--frame-gold)',
            margin: '16px auto',
            opacity: 0.6,
          }}
          aria-hidden="true"
        />

        <p
          style={{
            fontFamily: 'var(--font-cinzel), serif',
            fontSize: 'clamp(11px, 1.3vw, 15px)',
            color: 'var(--candle-warm)',
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            marginBottom: '32px',
          }}
        >
          Senior Software Engineer
        </p>

        <div
          style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: 'clamp(11px, 1vw, 13px)',
            color: 'var(--text-muted)',
            letterSpacing: '0.15em',
            minHeight: '20px',
            marginBottom: '52px',
          }}
          aria-live="polite"
          aria-atomic="true"
        >
          &gt; {displayed}<span style={{ opacity: 0.7 }}>_</span>
        </div>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={scrollToNext}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '12px',
              padding: '14px 32px',
              border: '1px solid rgba(139,105,20,0.6)',
              background: 'rgba(139,105,20,0.08)',
              fontFamily: 'var(--font-cinzel), serif',
              fontSize: '11px',
              color: 'var(--highlight)',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget
              el.style.background = 'rgba(139,105,20,0.2)'
              el.style.borderColor = 'var(--highlight)'
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget
              el.style.background = 'rgba(139,105,20,0.08)'
              el.style.borderColor = 'rgba(139,105,20,0.6)'
            }}
          >
            [ Enter the Gallery ]
          </button>

          <Link
            href="/blog"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '12px',
              padding: '14px 32px',
              border: '1px solid rgba(139,105,20,0.6)',
              background: 'rgba(139,105,20,0.08)',
              fontFamily: 'var(--font-cinzel), serif',
              fontSize: '11px',
              color: 'var(--highlight)',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              textDecoration: 'none',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget
              el.style.background = 'rgba(139,105,20,0.2)'
              el.style.borderColor = 'var(--highlight)'
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget
              el.style.background = 'rgba(139,105,20,0.08)'
              el.style.borderColor = 'rgba(139,105,20,0.6)'
            }}
          >
            [ Read the Blog ]
          </Link>
        </div>
      </div>
    </Room>
  )
}
