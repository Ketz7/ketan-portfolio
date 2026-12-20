'use client'

// A live, code-drawn artwork hung in the gallery's gold frame.
// Click it to open the panel with the piece's story and its source typing out.
import { useCallback, useState } from 'react'
import PaintingPanel from '@/components/Gallery/PaintingPanel'
import AsciiGL from '@/components/ascii/gl/AsciiGL'
import CodeTyper from '@/components/ascii/CodeTyper'
import { ARTWORKS } from '@/components/ascii/registry'

/**
 * @param {{ art: string, width: string, height: string, fontSize?: number, onClick?: () => void, placard?: boolean }} props
 */
export default function LivingPainting({ art, width, height, fontSize = 9, onClick, placard = true }) {
  const work = ARTWORKS[art]
  const [open, setOpen] = useState(false)
  const [stats, setStats] = useState({ fps: null, hud: '' })
  const onStats = useCallback((s) => setStats((o) => ({ fps: s.fps ?? o.fps, hud: s.hud ?? o.hud })), [])
  // only a button when clicking does something: a custom action, or a panel with the piece's source
  const hasPanel = !onClick && !!work.code
  const clickable = !!onClick || hasPanel
  const handleClick = onClick || (() => setOpen(true))
  const buttonProps = clickable
    ? {
        role: 'button',
        tabIndex: 0,
        'aria-label': `Open ${work.title}`,
        onClick: handleClick,
        onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClick() } },
      }
    : { role: 'img', 'aria-label': `${work.title}, ${work.medium}` }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div
        {...buttonProps}
        style={{
          padding: '14px',
          background: 'linear-gradient(135deg, #A07830 0%, #6B4F10 25%, #C09040 50%, #6B4F10 75%, #A07830 100%)',
          boxShadow: '0 0 40px rgba(196,135,42,0.3), 0 8px 32px rgba(0,0,0,0.8)',
          cursor: clickable ? 'pointer' : 'default',
          transition: 'box-shadow 0.5s ease',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 0 60px rgba(196,135,42,0.5), 0 8px 32px rgba(0,0,0,0.8)' }}
        onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 0 40px rgba(196,135,42,0.3), 0 8px 32px rgba(0,0,0,0.8)' }}
      >
        <div style={{ padding: '6px', background: 'linear-gradient(135deg, #4A3008, #8B6020, #4A3008)' }}>
          <div style={{ width, height, position: 'relative', boxShadow: 'inset 0 0 18px rgba(0,0,0,0.6)' }}>
            <AsciiGL scene={work.scene} fontSize={fontSize} className="w-full h-full" onStats={onStats} />
          </div>
        </div>
      </div>

      {placard && (
        <div style={{ marginTop: '12px', textAlign: 'center', padding: '8px 16px', background: 'rgba(12,12,20,0.8)', border: '1px solid rgba(139,105,20,0.3)', maxWidth: '320px' }}>
          <p style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{work.title}</p>
          <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{work.medium}</p>
        </div>
      )}

      {hasPanel && (
        <PaintingPanel isOpen={open} onClose={() => setOpen(false)} title={work.title}>
          <p style={{ fontSize: '15px', lineHeight: 1.75, marginBottom: '18px' }}>{work.about}</p>
          <p style={{ fontSize: '13px', color: 'var(--candle-warm)', fontStyle: 'italic', marginBottom: '24px' }}>{work.medium}</p>
          <div style={{ background: '#1e1f24', border: '1px solid rgba(139,105,20,0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderBottom: '1px solid rgba(0,0,0,0.4)', fontFamily: 'var(--font-space-mono), monospace', fontSize: '12px', color: 'var(--text-muted)' }}>
              <span style={{ color: 'var(--text-primary)' }}>{work.scene.name}</span>
              <span style={{ marginLeft: 'auto' }}>running{stats.fps ? ` · ${stats.fps} fps` : ''}</span>
            </div>
            <div style={{ padding: '12px 8px', minHeight: '16em' }}>
              <CodeTyper code={work.code} visibleLines={11} />
            </div>
          </div>
          {stats.hud && <p style={{ marginTop: '14px', fontFamily: 'var(--font-space-mono), monospace', fontSize: '11px', color: 'var(--text-muted)' }}>{stats.hud}</p>}
        </PaintingPanel>
      )}
    </div>
  )
}
