export default function CandleGlow({
  x = '50%',
  y = '45%',
  intensity = 1,
}: {
  x?: string
  y?: string
  intensity?: number
}) {
  return (
    <div
      className="absolute pointer-events-none z-10"
      style={{
        left: x,
        top: y,
        transform: 'translate(-50%, -50%)',
        width: '600px',
        height: '600px',
        background: `radial-gradient(circle, rgba(196,135,42,${0.18 * intensity}) 0%, rgba(196,135,42,0) 70%)`,
        animation: 'candlePulse 3s ease-in-out infinite',
      }}
      aria-hidden="true"
    />
  )
}
