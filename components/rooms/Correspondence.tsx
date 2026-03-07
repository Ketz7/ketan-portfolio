'use client'

import { useState } from 'react'
import Room from '@/components/Gallery/Room'
import CandleGlow from '@/components/ui/CandleGlow'
import RoomLabel from '@/components/Gallery/RoomLabel'

const LINKS = [
  { label: 'Email', value: 'ketanmaurya@gmail.com', href: 'mailto:ketanmaurya@gmail.com' },
  { label: 'LinkedIn', value: 'ketan-maurya', href: 'https://linkedin.com/in/ketan-maurya-1b759517b' },
  { label: 'GitHub', value: 'Ketz7', href: 'https://github.com/Ketz7' },
]

export default function Correspondence() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      setStatus(res.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '11px 14px',
    background: 'rgba(12,12,20,0.8)',
    border: '1px solid rgba(139,105,20,0.35)',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-inter), sans-serif',
    fontSize: '14px',
    outline: 'none',
  }

  return (
    <Room id="contact">
      <CandleGlow x="50%" y="48%" intensity={1.1} />
      <RoomLabel number="Room VI" title="The Correspondence Room" />

      {/* Vermeer — Woman Writing a Letter */}
      <img
        src="/paintings/woman-letter.webp"
        alt=""
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '2%',
          top: '50%',
          transform: 'translateY(-50%)',
          height: '65%',
          width: 'auto',
          objectFit: 'cover',
          filter: 'brightness(0.3) sepia(0.4)',
          zIndex: 0,
          pointerEvents: 'none',
          opacity: 0.7,
        }}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          gap: 'clamp(40px, 6vw, 90px)',
          padding: '72px 48px 100px',
          flexWrap: 'wrap',
        }}
      >
        {/* Wax-sealed envelopes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h2 style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: '16px', color: 'var(--text-primary)', letterSpacing: '0.1em', marginBottom: '8px' }}>Correspondence</h2>
          {LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.href.startsWith('mailto') ? undefined : '_blank'}
              rel="noopener noreferrer"
              style={{
                display: 'flex', alignItems: 'center', gap: '14px',
                padding: '14px 18px',
                border: '1px solid rgba(139,105,20,0.35)',
                background: 'rgba(12,12,20,0.6)',
                textDecoration: 'none',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                minWidth: 'clamp(220px, 20vw, 280px)',
              }}
              onMouseEnter={(e) => { const el = e.currentTarget as HTMLElement; el.style.borderColor = 'var(--highlight)'; el.style.background = 'rgba(139,105,20,0.1)' }}
              onMouseLeave={(e) => { const el = e.currentTarget as HTMLElement; el.style.borderColor = 'rgba(139,105,20,0.35)'; el.style.background = 'rgba(12,12,20,0.6)' }}
            >
              <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: 'radial-gradient(circle, var(--candle-warm), #6B3A10)', flexShrink: 0 }} aria-hidden="true" />
              <div>
                <p style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '2px' }}>{link.label}</p>
                <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '13px', color: 'var(--text-primary)' }}>{link.value}</p>
              </div>
            </a>
          ))}
        </div>

        {/* Contact form */}
        <div style={{ minWidth: 'clamp(280px, 26vw, 360px)', maxWidth: '380px' }}>
          <h2 style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: '16px', color: 'var(--text-primary)', letterSpacing: '0.1em', marginBottom: '20px' }}>Send a Letter</h2>
          {status === 'sent' ? (
            <div style={{ padding: '24px', border: '1px solid rgba(139,105,20,0.5)', textAlign: 'center' }}>
              <p style={{ fontFamily: 'var(--font-cinzel), serif', color: 'var(--highlight)', fontSize: '13px', letterSpacing: '0.1em' }}>Your letter has been received.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input style={inputStyle} type="text" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required aria-label="Your name" />
              <input style={inputStyle} type="email" placeholder="Your email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required aria-label="Your email" />
              <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: '110px' }} placeholder="Your message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required aria-label="Your message" />
              <button
                type="submit"
                disabled={status === 'sending'}
                style={{
                  padding: '13px',
                  background: 'rgba(139,105,20,0.12)',
                  border: '1px solid rgba(139,105,20,0.6)',
                  color: 'var(--highlight)',
                  fontFamily: 'var(--font-cinzel), serif',
                  fontSize: '11px',
                  letterSpacing: '0.25em',
                  textTransform: 'uppercase',
                  cursor: status === 'sending' ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                }}
              >
                {status === 'sending' ? '[ Sending... ]' : status === 'error' ? '[ Failed — Try Again ]' : '[ Send ]'}
              </button>
            </form>
          )}
        </div>
      </div>
    </Room>
  )
}
