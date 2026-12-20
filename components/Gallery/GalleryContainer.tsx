'use client'

// The gallery's sideways corridor. Three ways to walk it on desktop:
//   arrow keys (never while typing), trackpad swipes (native), and the mouse wheel, which is
//   vertical by nature: each wheel gesture moves exactly one room, with a short lock so a
//   trackpad's momentum can't skip three rooms at once.
import { forwardRef, useEffect } from 'react'

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || t.closest('input, textarea, select, [contenteditable="true"]') !== null)

const WHEEL_THRESHOLD = 40 // px of vertical intent before a room turn
const WHEEL_LOCK_MS = 750 // swallow the rest of one gesture (and trackpad momentum)

const GalleryContainer = forwardRef<HTMLDivElement, { children: React.ReactNode }>(
  function GalleryContainer({ children }, ref) {
    useEffect(() => {
      const el = typeof ref === 'function' ? null : ref?.current
      if (!el) return
      const sideways = () => getComputedStyle(el).flexDirection === 'row' // mobile stacks vertically

      const onKey = (e: KeyboardEvent) => {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || isTyping(e.target)) return
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
        if (!sideways()) return
        e.preventDefault()
        el.scrollBy({ left: e.key === 'ArrowRight' ? window.innerWidth : -window.innerWidth, behavior: 'smooth' })
      }

      let acc = 0
      let lockedUntil = 0
      const onWheel = (e: WheelEvent) => {
        if (!sideways() || e.ctrlKey || isTyping(e.target)) return
        if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return // horizontal swipes scroll natively
        e.preventDefault()
        const now = performance.now()
        if (now < lockedUntil) return
        acc += e.deltaY
        if (Math.abs(acc) < WHEEL_THRESHOLD) return
        el.scrollBy({ left: Math.sign(acc) * window.innerWidth, behavior: 'smooth' })
        acc = 0
        lockedUntil = now + WHEEL_LOCK_MS
      }

      window.addEventListener('keydown', onKey)
      el.addEventListener('wheel', onWheel, { passive: false })
      return () => {
        window.removeEventListener('keydown', onKey)
        el.removeEventListener('wheel', onWheel)
      }
    }, [ref])

    return (
      <div
        id="gallery-container"
        ref={ref}
        className="gallery-scroll"
        style={{
          display: 'flex',
          flexDirection: 'row',
          width: '100vw',
          height: '100dvh',
          overflowX: 'scroll',
          overflowY: 'hidden',
          scrollSnapType: 'x mandatory',
          scrollBehavior: 'smooth',
        }}
      >
        {children}
      </div>
    )
  }
)

export default GalleryContainer
