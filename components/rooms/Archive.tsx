'use client'

import { useState } from 'react'
import Room from '@/components/Gallery/Room'
import PaintingPanel from '@/components/Gallery/PaintingPanel'
import CandleGlow from '@/components/ui/CandleGlow'
import RoomLabel from '@/components/Gallery/RoomLabel'
import AsciiGL from '@/components/ascii/gl/AsciiGL'
import { MASTERPIECES } from '@/components/ascii/registry'

const JOBS = [
  {
    id: 'factset',
    frameLabel: 'The Analyst',
    frameSubLabel: 'FactSet Research Systems, 2022–present',
    panelTitle: 'FactSet — Senior Software Engineer',
    large: true,
    art: 'geographer' as const,
    note: 'S&P 500 · 11,000+ employees globally',
    bullets: [
      'Built FastAPI + Redis + AWS Secrets Manager platform handling 300k+ credential requests/day — reduced security incidents and latency.',
      'Developed RAG-based semantic search over thousands of financial documents; improved retrieval accuracy by 45%, reducing analyst research time significantly.',
      'Migrated 4,000+ client account feeds to Snowflake; cut infrastructure costs by 80% and improved query performance by 60%.',
      'Modernised 20+ data pipelines to GitHub Actions with automated quality gates — deploy time down 50%, production reliability up 25%.',
      'Delivered ETL pipelines and analytics tooling across multiple asset class datasets in close collaboration with business stakeholders.',
      'Mentored 5 junior engineers; introduced code review standards, testing requirements, and documentation practices adopted team-wide.',
    ],
  },
  {
    id: 'blkbox',
    frameLabel: 'The Strategist',
    frameSubLabel: 'Blkbox.ai, Remote Contract 2022',
    panelTitle: 'Blkbox.ai — Software Engineer',
    large: false,
    art: 'lilies' as const,
    note: 'AI advertising startup · USA · Remote contract',
    bullets: [
      'Optimised ML-based allocation algorithms managing $2M+/month ad spend; improved campaign ROI through smarter budget distribution.',
      'Built production ML serving infrastructure with monitoring, alerting, and full CI/CD automation.',
    ],
  },
  {
    id: 'radius',
    frameLabel: 'The Builder',
    frameSubLabel: 'Radius, India 2020–2021',
    panelTitle: 'Radius — Integrations Engineer',
    large: false,
    art: 'starry' as const,
    note: 'Indian proptech platform',
    bullets: [
      'Built and scaled REST APIs (FastAPI, Flask, Laravel) serving tens of thousands of real-estate agents nationally.',
      'Led analytics adoption across 100+ internal users; reduced costs via system re-architecture and containerised deployments.',
    ],
  },
]

function JobFrame({ job, onClick }: { job: typeof JOBS[0]; onClick: () => void }) {
  const w = job.large ? 'clamp(200px, 20vw, 300px)' : 'clamp(140px, 14vw, 220px)'
  const h = job.large ? 'clamp(260px, 26vw, 390px)' : 'clamp(180px, 18vw, 290px)'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}
      onClick={onClick} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') onClick() }}
      aria-label={`Open ${job.panelTitle}`}>
      <div style={{
        padding: '12px',
        background: 'linear-gradient(135deg, #A07830 0%, #6B4F10 25%, #C09040 50%, #6B4F10 75%, #A07830 100%)',
        boxShadow: '0 0 30px rgba(196,135,42,0.2), 0 8px 32px rgba(0,0,0,0.8)',
        transition: 'box-shadow 0.4s ease',
      }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 0 50px rgba(196,135,42,0.45), 0 8px 32px rgba(0,0,0,0.8)' }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 0 30px rgba(196,135,42,0.2), 0 8px 32px rgba(0,0,0,0.8)' }}
      >
        <div style={{ padding: '5px', background: 'linear-gradient(135deg, #4A3008, #8B6020, #4A3008)' }}>
          <div style={{ width: w, height: h, overflow: 'hidden', position: 'relative' }}>
            <AsciiGL scene={MASTERPIECES[job.art]} fontSize={job.large ? 7 : 6} className="w-full h-full" />
          </div>
        </div>
      </div>
      <div style={{ marginTop: '10px', textAlign: 'center', padding: '7px 14px', background: 'rgba(12,12,20,0.8)', border: '1px solid rgba(139,105,20,0.3)', maxWidth: '220px' }}>
        <p style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{job.frameLabel}</p>
        <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{job.frameSubLabel}</p>
      </div>
    </div>
  )
}

export default function Archive() {
  const [openJob, setOpenJob] = useState<string | null>(null)
  const active = JOBS.find((j) => j.id === openJob)

  return (
    <Room id="archive">
      <CandleGlow x="50%" y="46%" intensity={0.9} />
      <RoomLabel number="Room III" title="The Archive" />

      <div
        className="room-row"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          gap: 'clamp(24px, 4vw, 56px)',
          padding: '60px 48px 80px',
        }}
      >
        {JOBS.map((job) => (
          <JobFrame key={job.id} job={job} onClick={() => setOpenJob(job.id)} />
        ))}
      </div>

      {active && (
        <PaintingPanel isOpen={!!openJob} onClose={() => setOpenJob(null)} title={active.panelTitle}>
          <p style={{ color: 'var(--candle-warm)', fontSize: '12px', letterSpacing: '0.1em', fontFamily: 'var(--font-cinzel), serif', textTransform: 'uppercase', marginBottom: '16px' }}>
            {active.note}
          </p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {active.bullets.map((b, i) => (
              <li key={i} style={{ paddingLeft: '16px', borderLeft: '2px solid rgba(196,135,42,0.4)', fontSize: '14px', lineHeight: 1.7, color: 'var(--text-primary)' }}>{b}</li>
            ))}
          </ul>
        </PaintingPanel>
      )}
    </Room>
  )
}
