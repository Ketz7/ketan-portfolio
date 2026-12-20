'use client'

// Room IV · The Lookbook — the gallery's one act of rebellion: you step out of the museum into a
// runway show. Each system is a "look": a garment woven from its own stack, with a care label of
// real facts. The fashion framing is the joke; the numbers are from the CV.
import { useState } from 'react'
import Room from '@/components/Gallery/Room'
import RoomLabel from '@/components/Gallery/RoomLabel'
import Garment from '@/components/lookbook/Garment'
import type { Cut } from '@/components/lookbook/garments'

interface Look {
  name: string
  cut: Cut
  garment: string
  system: string
  fabric: string[]
  metric: string
  label: { term: string; value: string }[]
}

const LOOKS: Look[] = [
  {
    name: 'The Retriever',
    cut: 'trench',
    garment: 'Belted trench',
    system: 'the RAG research assistant',
    fabric: ['Python', 'LangChain', 'OpenAI', 'pgvector', 'FastAPI', 'AWS'],
    metric: '+45% accuracy',
    label: [
      { term: 'Fabric', value: 'Python, LangChain, OpenAI, pgvector, FastAPI, AWS' },
      { term: 'Fit', value: 'Retrieval accuracy up 45% over thousands of financial documents' },
      { term: 'Care', value: 'Measure retrieval before every release' },
      { term: 'Made at', value: 'FactSet, worn daily by analysts' },
    ],
  },
  {
    name: 'The Parser',
    cut: 'hoodie',
    garment: 'Oversized hoodie',
    system: 'the PDF intelligence pipeline',
    fabric: ['Python', 'LangChain', 'AWS Lambda', 'S3', 'JSON'],
    metric: 'PDF → JSON',
    label: [
      { term: 'Fabric', value: 'Python, LangChain, AWS Lambda, S3' },
      { term: 'Fit', value: 'Unstructured financial filings in, structured JSON out, at scale' },
      { term: 'Care', value: 'Handles every PDF format you throw at it' },
      { term: 'Made at', value: 'FactSet, in production' },
    ],
  },
  {
    name: 'The Gatekeeper',
    cut: 'puffer',
    garment: 'Quilted puffer',
    system: 'the credential platform',
    fabric: ['FastAPI', 'Redis', 'AWS Secrets Manager', 'Python'],
    metric: '300k req/day',
    label: [
      { term: 'Fabric', value: 'FastAPI, Redis, AWS Secrets Manager' },
      { term: 'Fit', value: '300,000+ credential requests a day' },
      { term: 'Care', value: 'Fewer security incidents, lower latency' },
      { term: 'Made at', value: 'FactSet' },
    ],
  },
  {
    name: 'The Migration',
    cut: 'blazer',
    garment: 'Tailored blazer',
    system: 'the Snowflake migration',
    fabric: ['Snowflake', 'SQL', 'Python', 'GitHub Actions'],
    metric: '−80% cost',
    label: [
      { term: 'Fabric', value: 'Snowflake, SQL, Python' },
      { term: 'Fit', value: '4,000+ client account feeds moved; infrastructure cost down 80%' },
      { term: 'Care', value: 'Queries 60% faster after the move' },
      { term: 'Made at', value: 'FactSet' },
    ],
  },
]

const pad = (n: number) => String(n).padStart(2, '0')

export default function Lookbook() {
  const [i, setI] = useState(0)
  const look = LOOKS[i]
  const go = (n: number) => setI((n + LOOKS.length) % LOOKS.length)

  return (
    <Room id="projects" tone="runway">
      <div className="runway" aria-hidden="true" />
      <RoomLabel number="Room IV" title="The Lookbook" tone="paper" />

      <section className="lookbook" aria-labelledby="look-name">
        <p className="look-season">Collection 2026 · Systems</p>
        <p className="look-count" aria-live="polite">Look {pad(i + 1)} of {pad(LOOKS.length)}</p>

        {/* the signature: the look number, huge, bleeding off the bottom-left */}
        <p key={`n${i}`} className="look-number" aria-hidden="true">{pad(i + 1)}</p>

        <div key={`t${i}`} className="look-title look-cut">
          <h2 id="look-name" className="look-name">{look.name}</h2>
          <p className="look-system">{look.garment}, cut from {look.system}</p>
        </div>

        <div className="look-stage">
          <Garment
            cut={look.cut}
            fabric={look.fabric}
            metric={look.metric}
            label={`${look.name}: a ${look.garment.toLowerCase()} woven from ${look.fabric.join(', ')}`}
          />
        </div>

        <aside key={`l${i}`} className="care-label look-cut" aria-label={`Care label for ${look.name}`}>
          <p className="care-brand">KETAN MAURYA</p>
          <dl>
            {look.label.map((row) => (
              <div key={row.term} className="care-row">
                <dt>{row.term}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
          <p className="care-wash" aria-hidden="true">◯ △ ▢ ⌁</p>
        </aside>

        <p className="look-sticker">Now open to EU roles</p>

        <nav className="look-nav" aria-label="Looks">
          {LOOKS.map((l, k) => (
            <button
              key={l.name}
              type="button"
              className="look-pick"
              aria-pressed={k === i}
              aria-label={`Look ${k + 1}: ${l.name}`}
              onClick={() => go(k)}
            >
              {pad(k + 1)}
            </button>
          ))}
          <button type="button" className="look-next" onClick={() => go(i + 1)}>Next look</button>
        </nav>
      </section>
    </Room>
  )
}
