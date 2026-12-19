export default function RoomLabel({ number, title }: { number: string; title: string }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: '28px',
        left: '50%',
        transform: 'translateX(-50%)',
        textAlign: 'center',
        zIndex: 30,
        pointerEvents: 'none',
      }}
    >
      <p
        style={{
          fontFamily: 'var(--font-cinzel), serif',
          fontSize: '12px',
          fontWeight: 600,
          color: 'var(--text-muted)',
          letterSpacing: '0.3em',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
          textShadow: '0 1px 10px var(--ink-scrim)',
        }}
      >
        {number} · {title}
      </p>
    </div>
  )
}
