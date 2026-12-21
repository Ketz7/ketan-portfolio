'use client'

// Room II · The Portrait — who he is, at a glance. The facts an EU hiring team looks for first
// (where, what, how long, right to work) are on the wall, not behind a click.
// The signature: conservators X-ray old paintings to find the underdrawing. This photograph
// has one too, in characters. Hover (or drag) a lens across it; the button reveals all of it.
import { useCallback, useRef, useState } from 'react'
import Room from '@/components/Gallery/Room'
import CandleGlow from '@/components/ui/CandleGlow'
import RoomLabel from '@/components/Gallery/RoomLabel'
import AsciiGL from '@/components/ascii/gl/AsciiGL'
import { MASTERPIECES } from '@/components/ascii/registry'
import Image from 'next/image'

const FACTS = [
  { term: 'Based in', value: 'Mumbai, India (IST, UTC+5:30)' },
  { term: 'Experience', value: '5+ years · backend, cloud, data and GenAI' },
  { term: 'Currently', value: 'Senior Software Engineer, FactSet' },
  { term: 'Education', value: 'BEng (Hons), Northumbria University, UK' },
  { term: 'Looking for', value: 'Roles with EU teams, relocating or remote' },
  { term: 'Right to work', value: 'Visa sponsorship required' },
]

export default function PortraitRoom() {
  const photoRef = useRef<HTMLDivElement>(null)
  const [woken, setWoken] = useState(false) // the ASCII layer mounts on first interest
  const [lens, setLens] = useState(false)
  const [revealed, setRevealed] = useState(false)

  const aim = useCallback((e: React.PointerEvent) => {
    const el = photoRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }, [])

  const onEnter = (e: React.PointerEvent) => {
    setWoken(true)
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') { aim(e); setLens(true) }
  }

  const state = revealed ? 'portrait-photo--revealed' : lens ? 'portrait-photo--lens' : ''

  return (
    <Room id="portrait">
      <CandleGlow x="32%" y="48%" intensity={1.1} />
      <RoomLabel number="Room II" title="The Portrait" />

      <div className="room-row portrait-row">
        <figure className="portrait-figure">
          <div className="portrait-frame">
            <div
              ref={photoRef}
              className={`portrait-photo ${state}`}
              onPointerEnter={onEnter}
              onPointerMove={(e) => { if (lens) aim(e) }}
              onPointerLeave={() => setLens(false)}
              onPointerUp={(e) => { if (e.pointerType === 'touch') { setWoken(true); setRevealed((v) => !v) } }}
            >
              <div className="portrait-under" aria-hidden="true">
                {woken && <AsciiGL scene={MASTERPIECES.self} fontSize={7} className="w-full h-full" />}
              </div>
              {/* the real photograph, colour-graded once at build time (see .work/enhance.mjs, kept out of git) */}
              <div className="portrait-surface">
                <Image
                  src="/portrait/ketan.webp"
                  alt="Ketan Maurya, head and shoulders, looking at the camera"
                  fill
                  sizes="(max-width: 767px) 80vw, 380px"
                  style={{ objectFit: 'cover' }}
                />
              </div>
            </div>
          </div>
          <figcaption className="portrait-placard">
            <span className="portrait-placard-title">Ketan Maurya</span>
            <span className="portrait-placard-sub">Photograph over an underdrawing in characters</span>
            <button
              type="button"
              className="portrait-reveal"
              aria-pressed={revealed}
              onClick={() => { setWoken(true); setRevealed((v) => !v) }}
            >
              {revealed ? 'Back to the photograph' : 'See the underdrawing'}
            </button>
          </figcaption>
        </figure>

        <div className="portrait-wall">
          <h2 className="portrait-title">I build the systems that quietly carry the weight.</h2>
          <p className="portrait-copy">
            Credential platforms handling 300,000 requests a day, pipelines that cut infrastructure costs by 80%,
            and RAG search that actually works in production, not just in demos. I care about craft, calm
            engineering and things that last.
          </p>
          <dl className="portrait-facts">
            {FACTS.map((f) => (
              <div key={f.term} className="portrait-fact">
                <dt>{f.term}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Room>
  )
}
