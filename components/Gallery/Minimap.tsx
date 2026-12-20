'use client'

// The gallery's map. It takes the tone of the room it sits over: dark in the candlelit rooms,
// light on the runway and the airmail paper, so it never sits there as a heavy slab.
interface MinimapProps {
  rooms: { id: string; label: string }[]
  activeRoom: number
  onNavigate: (index: number) => void
  tone?: 'dark' | 'light'
}

export default function Minimap({ rooms, activeRoom, onNavigate, tone = 'dark' }: MinimapProps) {
  return (
    <nav aria-label="Gallery rooms" className={tone === 'light' ? 'minimap minimap--light' : 'minimap'}>
      {rooms.map((room, i) => (
        <button
          key={room.id}
          type="button"
          className="minimap-stop"
          onClick={() => onNavigate(i)}
          aria-label={`Go to ${room.label}`}
          aria-current={i === activeRoom ? 'page' : undefined}
        >
          <span className="minimap-dot" aria-hidden="true" />
          <span className="minimap-label">{room.label}</span>
        </button>
      ))}
    </nav>
  )
}
