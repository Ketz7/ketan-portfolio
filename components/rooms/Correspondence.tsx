'use client'

// Room VII · Correspondence — the gallery ends and a letter begins. Airmail paper, Mumbai to
// Europe: a giant invitation, a postage stamp (the Lofoten painting, live), a postmark, and
// the form written as the letter itself. On send, the stamp gets franked.
import { useState } from 'react'
import Room from '@/components/Gallery/Room'
import RoomLabel from '@/components/Gallery/RoomLabel'
import AsciiGL from '@/components/ascii/gl/AsciiGL'
import { ARTWORKS } from '@/components/ascii/registry'

const RETURN_ADDRESS = [
  { label: 'Email', value: 'ketanmaurya@gmail.com', href: 'mailto:ketanmaurya@gmail.com' },
  { label: 'LinkedIn', value: 'in/ketan-maurya', href: 'https://linkedin.com/in/ketan-maurya-1b759517b' },
  { label: 'GitHub', value: 'github.com/Ketz7', href: 'https://github.com/Ketz7' },
]

type Status = 'idle' | 'sending' | 'sent' | 'error'
const SEND_LABEL: Record<Status, string> = {
  idle: 'Seal and send',
  sending: 'Sealing…',
  sent: 'Sent',
  error: 'Try sending again',
}

export default function Correspondence() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState<Status>('idle')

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

  return (
    <Room id="contact" tone="paper">
      <div className="airmail-edge" aria-hidden="true" />
      <RoomLabel number="Room VII" title="Correspondence" tone="paper" />

      <div className="room-row letter-row">
        {/* the invitation */}
        <section className="letter-left">
          <p className="par-avion" aria-hidden="true">Par avion · By air mail · Mumbai → Europe</p>
          <h2 className="letter-display">Write<br />to me.</h2>
          <p className="letter-pitch">
            I’m looking for a team in the EU, on site or remote, that cares about craft and builds things
            that last. If that’s you, I’d love a letter.
          </p>
          <address className="return-address">
            <span className="return-title">Return address</span>
            {RETURN_ADDRESS.map((a) => (
              <a
                key={a.label}
                href={a.href}
                className="return-line"
                target={a.href.startsWith('mailto') ? undefined : '_blank'}
                rel="noopener noreferrer"
              >
                <span className="return-label">{a.label}</span>
                <span className="return-value">{a.value}</span>
              </a>
            ))}
          </address>
        </section>

        {/* the letter */}
        <section className="letter-sheet" aria-labelledby="letter-heading">
          <div className="stamp-corner">
            <div className="stamp" role="img" aria-label="Postage stamp: Blue Hour, Lofoten, a live ASCII painting">
              <div className="stamp-art">
                <AsciiGL scene={ARTWORKS.lofoten.scene} fontSize={7} className="w-full h-full" />
              </div>
              <span className="stamp-value">Lofoten · 2026</span>
            </div>
            <div className={status === 'sent' ? 'postmark is-franked' : 'postmark'} aria-hidden="true">
              <span>{status === 'sent' ? 'SENT' : 'MUMBAI'}</span>
              <span className="postmark-date">{status === 'sent' ? 'with thanks' : 'IST · 2026'}</span>
            </div>
          </div>

          <h3 id="letter-heading" className="letter-salutation">Dear Ketan,</h3>

          {status === 'sent' ? (
            <div className="letter-sent" role="status">
              <p>Your letter is on its way. I read every one, and I’ll write back soon.</p>
              <p className="letter-signoff">— Ketan</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="letter-form">
              <label className="sr-only" htmlFor="letter-message">Your message</label>
              <textarea
                id="letter-message"
                className="letter-body"
                placeholder="Tell me about the team, the problem, and what you’d like to build…"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                maxLength={5000}
                required
              />
              <p className="letter-sign">
                <span className="letter-sign-word">Yours,</span>
                <label className="sr-only" htmlFor="letter-name">Your name</label>
                <input
                  id="letter-name"
                  className="letter-field"
                  type="text"
                  placeholder="your name"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  maxLength={200}
                  required
                />
              </p>
              <p className="letter-sign">
                <span className="letter-sign-word">Reply to</span>
                <label className="sr-only" htmlFor="letter-email">Your email</label>
                <input
                  id="letter-email"
                  className="letter-field"
                  type="email"
                  placeholder="you@company.eu"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  maxLength={200}
                  required
                />
              </p>
              <div className="letter-actions">
                <button type="submit" className="seal-btn" disabled={status === 'sending'}>{SEND_LABEL[status]}</button>
                {status === 'error' && (
                  <p className="letter-error" role="alert">
                    The letter didn’t go through. Try again, or write to ketanmaurya@gmail.com directly.
                  </p>
                )}
              </div>
            </form>
          )}
        </section>
      </div>
    </Room>
  )
}
