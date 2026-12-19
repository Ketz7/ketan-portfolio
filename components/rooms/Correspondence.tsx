'use client'

import { useState } from 'react'
import Room from '@/components/Gallery/Room'
import CandleGlow from '@/components/ui/CandleGlow'
import RoomLabel from '@/components/Gallery/RoomLabel'
import LivingPainting from '@/components/Gallery/LivingPainting'

const LINKS = [
  { label: 'Email', value: 'ketanmaurya@gmail.com', href: 'mailto:ketanmaurya@gmail.com' },
  { label: 'LinkedIn', value: 'ketan-maurya', href: 'https://linkedin.com/in/ketan-maurya-1b759517b' },
  { label: 'GitHub', value: 'Ketz7', href: 'https://github.com/Ketz7' },
]

const SEND_LABEL = {
  idle: '[ Send the letter ]',
  sending: '[ Sending… ]',
  sent: '[ Sent ]',
  error: '[ Didn’t send — try again ]',
} as const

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

  const label = SEND_LABEL[status]

  return (
    <Room id="contact">
      <CandleGlow x="50%" y="48%" intensity={1.1} />
      <RoomLabel number="Room VII" title="The Correspondence Room" />

      <div
        className="room-row"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          gap: 'clamp(40px, 6vw, 96px)',
          padding: '72px 48px 100px',
        }}
      >
        {/* The traveller: where the letter is headed */}
        <LivingPainting art="lofoten" width="clamp(260px, 28vw, 440px)" height="clamp(190px, 20vw, 310px)" fontSize={8} />

        <div style={{ width: 'min(100%, 400px)', display: 'flex', flexDirection: 'column', gap: '28px' }}>
          <div>
            <h2 className="letter-heading">Correspondence</h2>
            <p className="letter-lede">Open to roles in the EU, on site or remote. The fastest way to reach me is email.</p>
            <ul className="letter-links">
              {LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    className="letter-link"
                    href={link.href}
                    target={link.href.startsWith('mailto') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                  >
                    <span className="letter-link-label">{link.label}</span>
                    <span className="letter-link-value">{link.value}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="letter-heading">Send a letter</h2>
            {status === 'sent' ? (
              <p className="letter-sent" role="status">Your letter has been received. I’ll write back soon.</p>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input className="letter-input" type="text" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required aria-label="Your name" />
                <input className="letter-input" type="email" placeholder="Your email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required aria-label="Your email" />
                <textarea className="letter-input" style={{ resize: 'vertical', minHeight: '110px' }} placeholder="Your message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required aria-label="Your message" />
                <button type="submit" className="gallery-btn" disabled={status === 'sending'}>{label}</button>
                {status === 'error' && (
                  <p className="letter-error" role="alert">The letter didn’t go through. Try again, or write to ketanmaurya@gmail.com directly.</p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </Room>
  )
}
