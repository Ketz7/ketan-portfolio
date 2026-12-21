'use client'

// A candle in the margin that burns down as you read: its wax shortens with your progress
// through the essay, and when you reach the end the flame goes out in a curl of smoke.
// Decorative only (the gold line at the top carries the same information accessibly).
import { useEffect, useState } from 'react'

const MAX_WAX = 10 // rows of wax at the start of the essay
const FLAMES = [
  ['   )   ', '  ( )  ', '  )(   '],
  ['   (   ', '  ) (  ', '   )(  '],
  ['  (    ', '  )()  ', '  ()   '],
]
const SMOKE = [' ~    ', '  ~   ', ' ~ ~  ']

export default function ReadingCandle() {
  const [progress, setProgress] = useState(0)
  const [frame, setFrame] = useState(0)
  const [lit, setLit] = useState(false) // only once the reader is past the cover and into the text

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = document.scrollingElement || document.documentElement
      const max = el.scrollHeight - el.clientHeight
      setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 0)
      setLit(el.scrollTop > window.innerHeight * 0.6)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const flicker = reduced ? 0 : window.setInterval(() => setFrame((f) => (f + 1) % FLAMES.length), 160)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.clearInterval(flicker)
    }
  }, [])

  const out = progress > 0.985
  const wax = Math.max(1, Math.round(MAX_WAX * (1 - progress)))

  return (
    <div className={lit ? 'candle is-lit' : 'candle'} aria-hidden="true">
      <pre className="candle-art">
        {(out ? SMOKE : FLAMES[frame]).map((line, i) => (
          <span key={`f${i}`} className={out ? 'candle-smoke' : 'candle-flame'}>{line}{'\n'}</span>
        ))}
        <span className="candle-wick">{'   |   \n'}</span>
        <span className="candle-wax">{' .-^-. \n'}</span>
        {Array.from({ length: wax }, (_, i) => (
          <span key={`w${i}`} className="candle-wax">{i === 2 ? ' |  :| \n' : ' |   | \n'}</span>
        ))}
        <span className="candle-holder">{'_|___|_\n(_____)'}</span>
      </pre>
    </div>
  )
}
