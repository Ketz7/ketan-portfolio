'use client'

// Room III · The Archive — the career as an exhibition along a timeline, oldest to now.
// Every exhibit is the same size; the headline number and the key points are on the wall,
// the full entry is one optional click away.
import { useState } from 'react'
import Room from '@/components/Gallery/Room'
import PaintingPanel from '@/components/Gallery/PaintingPanel'
import RoomLabel from '@/components/Gallery/RoomLabel'
import AsciiGL from '@/components/ascii/gl/AsciiGL'
import { MASTERPIECES } from '@/components/ascii/registry'

const JOBS = [
  {
    id: 'radius',
    years: '2020–21',
    role: 'Integrations Engineer',
    org: 'Radius',
    where: 'Proptech · India',
    persona: 'The Builder, after Van Gogh’s Starry Night',
    art: 'starry' as const,
    metric: '10,000s',
    metricLabel: 'of real-estate agents served by APIs I built and scaled',
    bullets: [
      'Built and scaled REST APIs (FastAPI, Flask, Laravel) serving tens of thousands of real-estate agents nationally.',
      'Led analytics adoption across 100+ internal users; reduced costs via system re-architecture and containerised deployments.',
    ],
  },
  {
    id: 'blkbox',
    years: '2022',
    role: 'Software Engineer',
    org: 'Blkbox.ai',
    where: 'AI advertising · USA · remote contract',
    persona: 'The Strategist, after Monet’s Water Lilies',
    art: 'lilies' as const,
    metric: '$2M+',
    metricLabel: 'a month in ad spend run through the ML allocation I optimised',
    bullets: [
      'Optimised ML-based allocation algorithms managing $2M+/month ad spend; improved campaign ROI through smarter budget distribution.',
      'Built production ML serving infrastructure with monitoring, alerting, and full CI/CD automation.',
    ],
  },
  {
    id: 'factset',
    years: '2022–now',
    role: 'Senior Software Engineer',
    org: 'FactSet',
    where: 'Financial data · S&P 500',
    persona: 'The Analyst, after Vermeer’s Geographer',
    art: 'geographer' as const,
    metric: '300k',
    metricLabel: 'credential requests a day on the platform I built',
    bullets: [
      'Built FastAPI + Redis + AWS Secrets Manager platform handling 300k+ credential requests/day — reduced security incidents and latency.',
      'Developed RAG-based semantic search over thousands of financial documents; improved retrieval accuracy by 45%, reducing analyst research time significantly.',
      'Migrated 4,000+ client account feeds to Snowflake; cut infrastructure costs by 80% and improved query performance by 60%.',
      'Modernised 20+ data pipelines to GitHub Actions with automated quality gates — deploy time down 50%, production reliability up 25%.',
      'Delivered ETL pipelines and analytics tooling across multiple asset class datasets in close collaboration with business stakeholders.',
      'Mentored 5 junior engineers; introduced code review standards, testing requirements, and documentation practices adopted team-wide.',
    ],
  },
]

const ON_WALL = 2 // bullets shown on the wall; the rest live in the full entry

export default function Archive() {
  const [openJob, setOpenJob] = useState<string | null>(null)
  const active = JOBS.find((j) => j.id === openJob)

  return (
    <Room id="archive">
      <RoomLabel number="Room III" title="The Archive" />

      <div className="room-row archive-row">
        <ol className="archive-line">
          {JOBS.map((job, i) => (
            <li key={job.id} className="exhibit">
              <p className="exhibit-years">
                <span className={i === JOBS.length - 1 ? 'exhibit-node exhibit-node--now' : 'exhibit-node'} aria-hidden="true" />
                {job.years}
              </p>
              <div className="exhibit-art" role="img" aria-label={job.persona}>
                <AsciiGL scene={MASTERPIECES[job.art]} fontSize={6} className="w-full h-full" />
              </div>
              <p className="exhibit-persona">{job.persona}</p>
              <h3 className="exhibit-role">{job.role}</h3>
              <p className="exhibit-org">{job.org} · {job.where}</p>
              <p className="exhibit-metric">
                <span className="exhibit-metric-num">{job.metric}</span>
                <span className="exhibit-metric-label">{job.metricLabel}</span>
              </p>
              <ul className="exhibit-points">
                {job.bullets.slice(0, ON_WALL).map((b) => <li key={b}>{b}</li>)}
              </ul>
              {job.bullets.length > ON_WALL && (
                <button type="button" className="exhibit-more" onClick={() => setOpenJob(job.id)}>
                  Read the full entry ({job.bullets.length} points)
                </button>
              )}
            </li>
          ))}
        </ol>
      </div>

      {active && (
        <PaintingPanel isOpen={openJob !== null} onClose={() => setOpenJob(null)} title={`${active.org} — ${active.role}`}>
          <p style={{ color: 'var(--gold-text)', fontSize: '14px', marginBottom: '16px' }}>{active.years} · {active.where}</p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {active.bullets.map((b) => (
              <li key={b} style={{ paddingLeft: '16px', borderLeft: '2px solid var(--gold-line)', fontSize: '15px', lineHeight: 1.7, color: 'var(--text-primary)' }}>{b}</li>
            ))}
          </ul>
        </PaintingPanel>
      )}
    </Room>
  )
}
