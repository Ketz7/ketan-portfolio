'use client'

// Doors on the edges of every room: "Next: The Archive" on the right (with a gentle nudge),
// a quieter "Previous" on the left, and on the landing a one-time hint on how to walk through.
// On phones the rooms stack vertically, so the next door becomes one round button.
import { useEffect, useState } from 'react'

interface Room { id: string; label: string; title: string }

interface RoomDoorsProps {
  rooms: readonly Room[]
  active: number
  onNavigate: (index: number) => void
  tone: 'dark' | 'light'
}

const HINT_SEEN = 'gallery-hint-seen'

export default function RoomDoors({ rooms, active, onNavigate, tone }: RoomDoorsProps) {
  const [hint, setHint] = useState(false)

  // the hint shows on the landing until the visitor first moves, once per session
  useEffect(() => {
    const seen = sessionStorage.getItem(HINT_SEEN) === '1'
    if (active === 0 && !seen) {
      const t = setTimeout(() => setHint(true), 2500) // after the landing has had its moment
      return () => clearTimeout(t)
    }
    if (active > 0) {
      sessionStorage.setItem(HINT_SEEN, '1')
      const t = setTimeout(() => setHint(false), 0)
      return () => clearTimeout(t)
    }
  }, [active])

  const last = active === rooms.length - 1
  const next = last ? 0 : active + 1
  const cls = (base: string) => (tone === 'light' ? `${base} door--light` : base)

  return (
    <>
      {active > 0 && (
        <button type="button" className={cls('door door--prev')} onClick={() => onNavigate(active - 1)} aria-label={`Previous room: ${rooms[active - 1].title}`}>
          <span className="door-chevron" aria-hidden="true">‹</span>
          <span className="door-text">
            <span className="door-kicker">Previous</span>
            <span className="door-room">{rooms[active - 1].title}</span>
          </span>
        </button>
      )}

      <button type="button" className={cls('door door--next')} onClick={() => onNavigate(next)} aria-label={last ? 'Back to the entrance' : `Next room: ${rooms[next].title}`}>
        <span className="door-text">
          <span className="door-kicker">{last ? 'Start again' : 'Next'}</span>
          <span className="door-room">{last ? 'The Entrance' : rooms[next].title}</span>
        </span>
        <span className="door-chevron" aria-hidden="true">{last ? '↺' : '›'}</span>
      </button>

      {hint && (
        <p className="walk-hint" role="status">
          <span className="walk-hint-desktop">Scroll, swipe or use the arrow keys to walk through the gallery</span>
          <span className="walk-hint-mobile">Scroll down to walk through the gallery</span>
          <span className="walk-hint-arrows" aria-hidden="true">› › ›</span>
        </p>
      )}
    </>
  )
}
