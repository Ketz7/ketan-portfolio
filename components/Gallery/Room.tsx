'use client'

import Vignette from '@/components/ui/Vignette'

interface RoomProps {
  children: React.ReactNode
  id: string
}

export default function Room({ children, id }: RoomProps) {
  return (
    <div
      id={id}
      style={{
        position: 'relative',
        minWidth: '100vw',
        height: '100dvh',
        scrollSnapAlign: 'start',
        overflow: 'hidden',
        backgroundColor: 'var(--bg-room)',
        backgroundImage: `
          repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(139,105,20,0.04) 39px, rgba(139,105,20,0.04) 40px),
          repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(139,105,20,0.04) 39px, rgba(139,105,20,0.04) 40px)
        `,
        backgroundSize: '40px 40px',
      }}
    >
      {/* Floor gradient */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '18%',
          background: 'linear-gradient(to top, var(--bg-floor), transparent)',
          zIndex: 1,
        }}
        aria-hidden="true"
      />
      {/* Ceiling gradient */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '12%',
          background: 'linear-gradient(to bottom, #050508, transparent)',
          zIndex: 1,
        }}
        aria-hidden="true"
      />

      <Vignette />

      <div style={{ position: 'relative', zIndex: 20, width: '100%', height: '100%' }}>
        {children}
      </div>
    </div>
  )
}
