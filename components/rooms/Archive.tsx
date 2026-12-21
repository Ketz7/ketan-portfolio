'use client'

// Room III · The Archive — one painting on the wall at a time, like a museum hang.
// The timeline across the top re-hangs the wall: each job is an old master redrawn in
// characters, shown large and in its true proportions, beside a museum wall label.
// Only the hung painting renders (one WebGL canvas for the whole room).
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
    title: 'The Builder',
    after: 'after Van Gogh, The Starry Night',
    art: 'starry' as const,
    aspect: 1.26,
    medium: 'FastAPI, Flask, Laravel, containers',
    metric: '10,000s',
    metricLabel: 'of real-estate agents served by APIs I built and scaled',
    bullets: [
      'Built and scaled REST APIs (FastAPI, Flask, Laravel) serving tens of thousands of real-estate agents nationally.',
      'Led analytics adoption across 100+ internal users; reduced costs via system re-architecture and containerised deployments.',
    ],
    wall: [1], // bullet 0 is already the headline number
  },
  {
    id: 'blkbox',
    years: '2022',
    role: 'Software Engineer',
    org: 'Blkbox.ai',
    where: 'AI advertising · USA · remote contract',
    title: 'The Strategist',
    after: 'after Monet, Water Lilies',
    art: 'lilies' as const,
    aspect: 1.04,
    medium: 'ML allocation, model serving, CI/CD',
    metric: '$2M+',
    metricLabel: 'a month in ad spend run through the ML allocation I optimised',
    bullets: [
      'Optimised ML-based allocation algorithms managing $2M+/month ad spend; improved campaign ROI through smarter budget distribution.',
      'Built production ML serving infrastructure with monitoring, alerting, and full CI/CD automation.',
    ],
    wall: [1],
  },
  {
    id: 'factset',
    years: '2022–now',
    role: 'Senior Software Engineer',
    org: 'FactSet',
    where: 'Financial data · S&P 500',
    title: 'The Analyst',
    after: 'after Vermeer, The Geographer',
    art: 'geographer' as const,
    aspect: 0.89,
    medium: 'FastAPI, Redis, AWS, Snowflake, RAG',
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
    wall: [1, 2],
  },
]

export default function Archive() {
  const [hung, setHung] = useState(JOBS.length - 1) // open on the current job
  const [panelOpen, setPanelOpen] = useState(false)
  const job = JOBS[hung]

  return (
    <Room id="archive">
      <RoomLabel number="Room III" title="The Archive" />

      <div className="room-row archive-row">
        <div className="archive-hang">
          <ol className="archive-years" aria-label="Career timeline">
            {JOBS.map((j, i) => (
              <li key={j.id}>
                <button
                  type="button"
                  className="archive-year"
                  aria-pressed={i === hung}
                  onClick={() => setHung(i)}
                >
                  <span className={i === JOBS.length - 1 ? 'archive-node archive-node--now' : 'archive-node'} aria-hidden="true" />
                  <span className="archive-year-num">{j.years}</span>
                  <span className="archive-year-org">{j.org}</span>
                </button>
              </li>
            ))}
          </ol>

          <div className="archive-wall" aria-live="polite">
            <figure
              key={job.id}
              className="archive-frame"
              style={{ '--art-aspect': job.aspect } as React.CSSProperties}
            >
              <div className="archive-canvas" role="img" aria-label={`${job.title}, ${job.after}, redrawn in characters`}>
                <AsciiGL scene={MASTERPIECES[job.art]} fontSize={8} className="w-full h-full" />
              </div>
            </figure>

            <section key={`label-${job.id}`} className="wall-label" aria-label={`${job.role} at ${job.org}`}>
              <p className="wall-label-org">{job.org} · {job.where}</p>
              <h3 className="wall-label-role">{job.role}</h3>
              <p className="wall-label-title">
                <em>{job.title}</em>, {job.after}
              </p>
              <dl className="wall-label-facts">
                <dt>Dates</dt><dd>{job.years}</dd>
                <dt>Medium</dt><dd>{job.medium}</dd>
              </dl>
              <p className="wall-label-metric">
                <span className="wall-label-num">{job.metric}</span>
                <span className="wall-label-num-label">{job.metricLabel}</span>
              </p>
              <ul className="wall-label-points">
                {job.wall.map((b) => <li key={b}>{job.bullets[b]}</li>)}
              </ul>
              <button type="button" className="exhibit-more" onClick={() => setPanelOpen(true)}>
                Read the full entry ({job.bullets.length} points)
              </button>
            </section>
          </div>
        </div>
      </div>

      <PaintingPanel isOpen={panelOpen} onClose={() => setPanelOpen(false)} title={`${job.org} — ${job.role}`}>
        <p className="entry-meta">{job.years} · {job.where}</p>
        <ul className="entry-points">
          {job.bullets.map((b) => <li key={b}>{b}</li>)}
        </ul>
      </PaintingPanel>
    </Room>
  )
}
