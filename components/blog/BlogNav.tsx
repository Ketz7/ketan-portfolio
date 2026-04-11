import Link from 'next/link'

interface BlogNavProps {
  showBack?: boolean
}

export default function BlogNav({ showBack = false }: BlogNavProps) {
  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'rgba(10,10,10,0.92)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #1e1e1e',
      padding: '0 clamp(1rem, 5vw, 3rem)',
      height: '52px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}>
      {/* Logo */}
      <Link href="/" style={{
        fontFamily: 'var(--font-cinzel), serif',
        fontSize: '13px',
        letterSpacing: '0.25em',
        color: '#D4A843',
        textDecoration: 'none',
        textTransform: 'uppercase',
      }}>
        KM
      </Link>

      {/* Nav links */}
      <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
        {showBack ? (
          <Link href="/blog" style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: '11px',
            color: '#7A7470',
            textDecoration: 'none',
            letterSpacing: '0.1em',
          }}>
            ← Blog
          </Link>
        ) : (
          <>
            <Link href="/" style={{
              fontFamily: 'var(--font-space-mono), monospace',
              fontSize: '11px',
              color: '#7A7470',
              textDecoration: 'none',
              letterSpacing: '0.1em',
            }}>
              Home
            </Link>
            <span style={{ color: '#2a2a2a', fontSize: '11px' }}>|</span>
            <span style={{
              fontFamily: 'var(--font-space-mono), monospace',
              fontSize: '11px',
              color: '#4ECDC4',
              letterSpacing: '0.1em',
            }}>
              Blog
            </span>
          </>
        )}
      </div>
    </nav>
  )
}
