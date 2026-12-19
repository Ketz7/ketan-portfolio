import type { Metadata } from 'next'
import ShoreView from '@/components/Gallery/ShoreView'

export const metadata: Metadata = {
  title: 'Stay a while — Ketan Maurya',
  description: 'A resting sea drawn in characters. The tide comes in as you breathe in.',
}

export default function StayPage() {
  return (
    <main style={{ position: 'fixed', inset: 0, background: 'var(--bg-floor)' }}>
      <ShoreView fullscreen />
    </main>
  )
}
