import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Untitled (Missing) — Ketan Maurya' }

// The 404 is a room in the gallery too: an empty frame where a painting used to hang.
export default function NotFound() {
  return (
    <main className="lost">
      <p className="rr-kicker">Room 404</p>
      <div className="lost-frame" aria-hidden="true">
        <div className="lost-wall">
          <span className="lost-ghost" />
          <span className="lost-note">On loan to another website.</span>
        </div>
      </div>
      <div className="lost-placard">
        <h1 className="lost-title">Untitled (Missing), 2026</h1>
        <p className="lost-sub">The room you were looking for has moved, or never existed.</p>
      </div>
      <div className="lost-actions">
        <Link href="/" className="gallery-btn">Back to the gallery</Link>
        <Link href="/blog" className="rr-nav-link">Visit the Reading Room</Link>
      </div>
    </main>
  )
}
