'use client'

// Room II · The Portrait — who he is, at a glance. The facts an EU hiring team looks for first
// (where, what, how long, right to work) are on the wall, not behind a click.
import Room from '@/components/Gallery/Room'
import CandleGlow from '@/components/ui/CandleGlow'
import RoomLabel from '@/components/Gallery/RoomLabel'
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
  return (
    <Room id="portrait">
      <CandleGlow x="32%" y="48%" intensity={1.1} />
      <RoomLabel number="Room II" title="The Portrait" />

      <div className="room-row portrait-row">
        {/* the real photograph, colour-graded once at build time (see .work/enhance.mjs, kept out of git) */}
        <figure className="portrait-figure">
          <div className="portrait-frame">
            <div className="portrait-photo">
              <Image
                src="/portrait/ketan.webp"
                alt="Ketan Maurya, head and shoulders, looking at the camera"
                fill
                sizes="(max-width: 767px) 80vw, 380px"
                priority={false}
                style={{ objectFit: 'cover' }}
              />
            </div>
          </div>
          <figcaption className="portrait-placard">
            <span className="portrait-placard-title">Ketan Maurya</span>
            <span className="portrait-placard-sub">Photograph, Mumbai</span>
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
