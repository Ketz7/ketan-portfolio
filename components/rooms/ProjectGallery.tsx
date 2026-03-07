'use client'

import { useState } from 'react'
import Room from '@/components/Gallery/Room'
import PaintingPanel from '@/components/Gallery/PaintingPanel'
import CandleGlow from '@/components/ui/CandleGlow'
import RoomLabel from '@/components/Gallery/RoomLabel'

const PROJECTS = [
  {
    id: 'rag',
    label: 'RAG Research Assistant',
    subLabel: 'Python · LangChain · OpenAI · pgvector',
    accent: '#1a1530',
    panelTitle: 'RAG Financial Research Assistant',
    description: 'Semantic search and summarisation over thousands of financial documents. Built for internal use at FactSet — analysts use it daily to surface relevant filings and research reports faster than manual search.',
    metric: '45% improvement in retrieval accuracy',
    stack: ['Python', 'FastAPI', 'LangChain', 'OpenAI', 'pgvector', 'AWS'],
  },
  {
    id: 'pdf',
    label: 'PDF Intelligence Pipeline',
    subLabel: 'Python · LangChain · AWS Lambda',
    accent: '#0f1a10',
    panelTitle: 'PDF Intelligence Pipeline',
    description: 'Document parsing and structured extraction pipeline for processing unstructured financial filings at scale. Handles variable PDF formats, extracts key data points, and outputs structured JSON for downstream systems.',
    metric: 'Production at FactSet',
    stack: ['Python', 'LangChain', 'AWS Lambda', 'S3'],
  },
]

function ProjectFrame({ project, onClick }: { project: typeof PROJECTS[0]; onClick: () => void }) {
  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}
      onClick={onClick} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') onClick() }}
      aria-label={`Open ${project.panelTitle}`}
    >
      <div style={{
        padding: '14px',
        background: 'linear-gradient(135deg, #A07830 0%, #6B4F10 25%, #C09040 50%, #6B4F10 75%, #A07830 100%)',
        boxShadow: '0 0 30px rgba(196,135,42,0.2), 0 8px 32px rgba(0,0,0,0.8)',
        transition: 'box-shadow 0.4s ease',
      }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 0 60px rgba(196,135,42,0.5), 0 8px 32px rgba(0,0,0,0.8)' }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 0 30px rgba(196,135,42,0.2), 0 8px 32px rgba(0,0,0,0.8)' }}
      >
        <div style={{ padding: '6px', background: 'linear-gradient(135deg, #4A3008, #8B6020, #4A3008)' }}>
          <div style={{ width: 'clamp(240px, 22vw, 340px)', height: 'clamp(300px, 27vw, 420px)', overflow: 'hidden', position: 'relative' }}>
            <img
              src={project.id === 'rag' ? '/paintings/starry-night.webp' : '/paintings/night-cafe.webp'}
              alt={project.label}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                filter: 'brightness(0.7) sepia(0.2) contrast(1.15)',
                display: 'block',
              }}
            />
          </div>
        </div>
      </div>
      <div style={{ marginTop: '12px', textAlign: 'center', padding: '8px 16px', background: 'rgba(12,12,20,0.8)', border: '1px solid rgba(139,105,20,0.3)', maxWidth: '280px' }}>
        <p style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: '11px', color: 'var(--text-primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{project.label}</p>
        <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>{project.subLabel}</p>
      </div>
    </div>
  )
}

export default function ProjectGallery() {
  const [open, setOpen] = useState<string | null>(null)
  const active = PROJECTS.find((p) => p.id === open)

  return (
    <Room id="projects">
      <CandleGlow x="32%" y="44%" intensity={1.0} />
      <CandleGlow x="68%" y="44%" intensity={1.0} />
      <RoomLabel number="Room IV" title="The Gallery" />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          gap: 'clamp(40px, 6vw, 80px)',
          padding: '60px 48px 80px',
        }}
      >
        {PROJECTS.map((p) => (
          <ProjectFrame key={p.id} project={p} onClick={() => setOpen(p.id)} />
        ))}
      </div>

      {active && (
        <PaintingPanel isOpen={!!open} onClose={() => setOpen(null)} title={active.panelTitle}>
          <p style={{ fontSize: '15px', lineHeight: 1.75, marginBottom: '20px' }}>{active.description}</p>
          <p style={{ fontSize: '14px', color: 'var(--candle-warm)', marginBottom: '24px', fontStyle: 'italic' }}>{active.metric}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {active.stack.map((t) => (
              <span key={t} style={{ padding: '4px 10px', border: '1px solid rgba(139,105,20,0.4)', fontFamily: 'var(--font-space-mono), monospace', fontSize: '11px', color: 'var(--text-muted)' }}>{t}</span>
            ))}
          </div>
        </PaintingPanel>
      )}
    </Room>
  )
}
