'use client'

// Room V · The Study — the toolbox as a type-specimen poster. Every specimen is set large;
// point at one (or tab to it) and the caption tells you where it earned its place.
// Proof lines only state what the CV states.
import { useEffect, useState } from 'react'
import Room from '@/components/Gallery/Room'
import RoomLabel from '@/components/Gallery/RoomLabel'

type Skill = { name: string; proof: string }
type Group = { label: string; face: 'serif' | 'mono'; skills: Skill[] }

const RAG = 'RAG semantic search over thousands of financial documents at FactSet: retrieval accuracy up 45%.'
const GROUPS: Group[] = [
  {
    label: 'Languages',
    face: 'serif',
    skills: [
      { name: 'Python', proof: 'Every role since 2020. Most recently a FastAPI + Redis platform at FactSet handling 300k+ credential requests a day.' },
      { name: 'TypeScript', proof: 'This website, for one: every room you have walked through.' },
      { name: 'SQL', proof: 'Moved 4,000+ client account feeds to Snowflake at FactSet: queries 60% faster.' },
      { name: 'Bash', proof: 'The glue in 20+ data pipelines moved to GitHub Actions at FactSet.' },
    ],
  },
  {
    label: 'Frameworks',
    face: 'mono',
    skills: [
      { name: 'FastAPI', proof: 'The 300k requests/day credential platform at FactSet, and REST APIs at Radius.' },
      { name: 'Flask', proof: 'REST APIs at Radius serving tens of thousands of real-estate agents.' },
      { name: 'pandas', proof: 'ETL pipelines and analytics tooling across asset-class datasets at FactSet.' },
      { name: 'NumPy', proof: 'ETL pipelines and analytics tooling across asset-class datasets at FactSet.' },
      { name: 'PySpark', proof: 'Data pipelines and analytics tooling at FactSet.' },
    ],
  },
  {
    label: 'Cloud & infra',
    face: 'serif',
    skills: [
      { name: 'AWS', proof: 'Secrets Manager behind the credential platform, Lambda and S3 behind the PDF pipeline. Certified Developer, 2024.' },
      { name: 'Terraform', proof: 'HashiCorp Terraform Associate, 2023.' },
      { name: 'Docker', proof: 'Containerised deployments that cut costs at Radius.' },
      { name: 'GitHub Actions', proof: '20+ pipelines modernised with quality gates: deploy time down 50%, reliability up 25%.' },
      { name: 'CircleCI', proof: 'CI/CD for production services.' },
    ],
  },
  {
    label: 'Data',
    face: 'mono',
    skills: [
      { name: 'Snowflake', proof: '4,000+ client account feeds migrated: infrastructure cost down 80%.' },
      { name: 'PostgreSQL', proof: 'The store under the RAG research assistant, with pgvector.' },
      { name: 'MySQL', proof: 'Relational backbone for API backends.' },
      { name: 'Redis', proof: 'The fast path of the 300k requests/day credential platform.' },
      { name: 'pgvector', proof: RAG },
    ],
  },
  {
    label: 'AI & GenAI',
    face: 'serif',
    skills: [
      { name: 'LangChain', proof: RAG },
      { name: 'OpenAI', proof: RAG },
      { name: 'RAG', proof: RAG },
      { name: 'LLM evaluation', proof: 'Measuring retrieval quality: that is how the 45% improvement was proven.' },
      { name: 'Vector search', proof: RAG },
    ],
  },
]

const SEALS = [
  { title: 'AWS Certified', sub: 'Developer · Associate', year: '2024', tilt: -8 },
  { title: 'Terraform', sub: 'HashiCorp · Associate (003)', year: '2023', tilt: 6 },
]

const IDLE = 'Point at any specimen to see where it earned its place.'
const TOUR = GROUPS.flatMap((g) => g.skills)
const TOUR_STEP_MS = 3200

export default function Study() {
  const [active, setActive] = useState<Skill | null>(null)
  // the room guides itself until the visitor takes over (and never for reduced motion)
  const [touring, setTouring] = useState(true)

  useEffect(() => {
    if (!touring || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let i = 0
    const id = setInterval(() => { setActive(TOUR[i % TOUR.length]); i++ }, TOUR_STEP_MS)
    return () => clearInterval(id)
  }, [touring])

  const take = (s: Skill) => { setTouring(false); setActive(s) }
  const release = () => { setActive(null); setTouring(true) }

  return (
    <Room id="study">
      <RoomLabel number="Room V" title="The Study" />

      <div className="room-row study-row">
        <div className="specimen">
          <h2 className="specimen-title">The toolbox</h2>
          <div className={active ? 'specimen-wall is-focused' : 'specimen-wall'} onMouseLeave={release}>
            {GROUPS.map((g) => (
              <div key={g.label} className="specimen-row">
                <p className="specimen-label">{g.label}</p>
                <ul className={`specimen-list specimen-list--${g.face}`}>
                  {g.skills.map((s) => (
                    <li key={s.name}>
                      <button
                        type="button"
                        className={active?.name === s.name ? 'specimen-item is-active' : 'specimen-item'}
                        onMouseEnter={() => take(s)}
                        onFocus={() => take(s)}
                        onBlur={release}
                        aria-describedby="specimen-proof"
                      >
                        {s.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {/* live only while the visitor drives: the self-guided tour must not chatter at screen readers */}
          <p id="specimen-proof" className="specimen-proof" aria-live={touring ? 'off' : 'polite'}>
            {active ? <><strong>{active.name}.</strong> {active.proof}</> : IDLE}
          </p>
        </div>

        <aside className="seals" aria-label="Certifications and education">
          {SEALS.map((s) => (
            <div key={s.title} className="seal" style={{ transform: `rotate(${s.tilt}deg)` }}>
              <span className="seal-title">{s.title}</span>
              <span className="seal-sub">{s.sub}</span>
              <span className="seal-year">{s.year}</span>
            </div>
          ))}
          <div className="diploma">
            <p className="diploma-label">Education</p>
            <p className="diploma-title">BEng (Hons) Electrical &amp; Electronics</p>
            <p className="diploma-sub">Northumbria University, Newcastle, UK</p>
          </div>
        </aside>
      </div>
    </Room>
  )
}
