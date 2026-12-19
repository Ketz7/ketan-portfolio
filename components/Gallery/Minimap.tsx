'use client'

interface MinimapProps {
  rooms: { id: string; label: string }[]
  activeRoom: number
  onNavigate: (index: number) => void
}

export default function Minimap({ rooms, activeRoom, onNavigate }: MinimapProps) {
  return (
    <nav
      aria-label="Gallery rooms"
      className="minimap"
      style={{
        position: 'fixed',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 60,
        display: 'flex',
        gap: '20px',
        alignItems: 'center',
        padding: '10px 20px',
        background: 'var(--ink-scrim)',
        border: '1px solid rgba(139,105,20,0.3)',
      }}
    >
      {rooms.map((room, i) => (
        <button
          key={room.id}
          onClick={() => onNavigate(i)}
          aria-label={`Go to ${room.label}`}
          aria-current={i === activeRoom ? 'page' : undefined}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px',
          }}
        >
          <div
            style={{
              width: i === activeRoom ? '28px' : '8px',
              height: '8px',
              backgroundColor: i === activeRoom ? 'var(--highlight)' : 'var(--text-muted)',
              transition: 'all 0.3s ease',
              borderRadius: '2px',
            }}
          />
          <span
            className="minimap-label"
            style={{
              fontFamily: 'var(--font-cinzel), serif',
              fontSize: '11px',
              fontWeight: 600,
              color: i === activeRoom ? 'var(--gold-text)' : 'var(--text-muted)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              opacity: i === activeRoom ? 1 : 0,
              transition: 'opacity 0.3s ease',
              whiteSpace: 'nowrap',
            }}
          >
            {room.label}
          </span>
        </button>
      ))}
    </nav>
  )
}
