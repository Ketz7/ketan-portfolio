'use client'

import Room from '@/components/Gallery/Room'
import CandleGlow from '@/components/ui/CandleGlow'
import RoomLabel from '@/components/Gallery/RoomLabel'

const SKILL_GROUPS = [
  { label: 'Languages', skills: ['Python', 'TypeScript', 'SQL', 'Bash'] },
  { label: 'Frameworks', skills: ['FastAPI', 'Flask', 'pandas', 'NumPy', 'PySpark'] },
  { label: 'Cloud & Infra', skills: ['AWS', 'Terraform', 'Docker', 'GitHub Actions', 'CircleCI'] },
  { label: 'Data', skills: ['Snowflake', 'PostgreSQL', 'MySQL', 'Redis', 'pgvector'] },
  { label: 'AI / GenAI', skills: ['LangChain', 'OpenAI', 'RAG', 'LLM Evaluation', 'Vector Search'] },
]

const CERTS = [
  { name: 'AWS Certified Developer', sub: 'Associate · 2024', dot: '#FF9900' },
  { name: 'Terraform Associate', sub: '003 · 2023', dot: '#7B42BC' },
]

export default function Study() {
  return (
    <Room id="study">
      <CandleGlow x="50%" y="45%" intensity={0.9} />
      <RoomLabel number="Room V" title="The Study" />

      {/* Monet Water Lilies — decorative background */}
      <img
        src="/paintings/water-lilies.webp"
        alt=""
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          height: '70%',
          width: '30%',
          objectFit: 'cover',
          filter: 'brightness(0.25) sepia(0.3) blur(2px)',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          gap: 'clamp(32px, 5vw, 80px)',
          padding: '72px 48px 100px',
          flexWrap: 'wrap',
        }}
      >
        {/* Skill specimen frames */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h2 style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: '16px', color: 'var(--text-primary)', letterSpacing: '0.1em', marginBottom: '6px' }}>Specimens</h2>
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.label}
              style={{
                padding: '12px 16px',
                border: '1px solid rgba(139,105,20,0.35)',
                background: 'rgba(12,12,20,0.6)',
                minWidth: 'clamp(220px, 20vw, 280px)',
              }}
            >
              <p style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: '9px', color: 'var(--candle-warm)', letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '8px' }}>
                {group.label}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                {group.skills.map((s) => (
                  <span key={s} style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '11px', color: 'var(--text-primary)', padding: '2px 7px', background: 'rgba(139,105,20,0.1)', border: '1px solid rgba(139,105,20,0.2)' }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Certs + Education */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: '16px', color: 'var(--text-primary)', letterSpacing: '0.1em', marginBottom: '6px' }}>Certifications</h2>
          {CERTS.map((cert) => (
            <div key={cert.name} style={{ padding: '20px 24px', border: '1px solid rgba(139,105,20,0.5)', background: 'rgba(12,12,20,0.8)', position: 'relative', minWidth: 'clamp(200px, 18vw, 260px)' }}>
              <div style={{ position: 'absolute', top: '-10px', right: '18px', width: '18px', height: '18px', borderRadius: '50%', backgroundColor: cert.dot, boxShadow: `0 0 10px ${cert.dot}80` }} aria-hidden="true" />
              <p style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: '13px', color: 'var(--text-primary)', letterSpacing: '0.04em', marginBottom: '4px' }}>{cert.name}</p>
              <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '11px', color: 'var(--text-muted)' }}>{cert.sub}</p>
            </div>
          ))}
          <div style={{ padding: '18px 22px', border: '1px solid rgba(74,111,165,0.35)', background: 'rgba(12,12,20,0.6)', minWidth: 'clamp(200px, 18vw, 260px)' }}>
            <p style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: '9px', color: 'var(--moon-cold)', letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: '6px' }}>Education</p>
            <p style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: '13px', color: 'var(--text-primary)', marginBottom: '3px' }}>BEng (Hons) Electrical &amp; Electronics</p>
            <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '11px', color: 'var(--text-muted)' }}>Northumbria University, Newcastle, UK</p>
          </div>
        </div>
      </div>
    </Room>
  )
}
