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
          fontSize: '10px',
          color: 'var(--text-muted)',
          letterSpacing: '0.4em',
          textTransform: 'uppercase',
        }}
      >
        {number} · {title}
      </p>
    </div>
  )
}
