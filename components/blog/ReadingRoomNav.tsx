import Link from 'next/link'

// The Reading Room is an annex of the gallery: the way back in is always one click away.
export default function ReadingRoomNav({ onEssay = false }: { onEssay?: boolean }) {
  return (
    <nav className="rr-nav" aria-label="Reading room">
      <Link href="/" className="rr-nav-link">Back to the gallery</Link>
      <Link href="/blog" className="rr-nav-room" aria-current={onEssay ? undefined : 'page'}>The Reading Room</Link>
      {onEssay ? <Link href="/blog" className="rr-nav-link rr-nav-right">All essays</Link> : <span className="rr-nav-right" aria-hidden="true" />}
    </nav>
  )
}
