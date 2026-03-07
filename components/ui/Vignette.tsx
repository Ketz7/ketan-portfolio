export default function Vignette() {
  return (
    <div
      className="absolute inset-0 pointer-events-none z-10"
      style={{
        background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.85) 100%)',
      }}
      aria-hidden="true"
    />
  )
}
