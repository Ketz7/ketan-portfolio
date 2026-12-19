import { getAllPosts } from '@/lib/blog'
import BlogNav from '@/components/blog/BlogNav'
import BlogCard from '@/components/blog/BlogCard'

export const metadata = {
  title: 'Writing — Ketan Maurya',
  description: 'Thoughts on backend engineering, distributed systems, and Python.',
}

export default async function BlogPage() {
  const posts = await getAllPosts()

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0a0a',
      color: '#E8E4DC',
    }}>
      <BlogNav />

      <main style={{
        maxWidth: '720px',
        margin: '0 auto',
        padding: 'clamp(2rem, 5vw, 4rem) clamp(1rem, 4vw, 2rem)',
      }}>
        {/* Heading */}
        <div style={{ marginBottom: '48px' }}>
          <p style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: '11px',
            color: '#4ECDC4',
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            marginBottom: '12px',
          }}>
            Writing
          </p>
          <h1 style={{
            fontFamily: 'var(--font-cinzel), serif',
            fontSize: 'clamp(28px, 5vw, 44px)',
            fontWeight: 700,
            color: '#E8E4DC',
            letterSpacing: '0.06em',
            lineHeight: 1.15,
          }}>
            From the Engineer&apos;s Desk
          </h1>
          <div style={{
            width: '48px',
            height: '1px',
            background: '#8B6914',
            marginTop: '20px',
            opacity: 0.6,
          }} />
        </div>

        {/* Post list */}
        <div>
          {posts.map(post => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </main>
    </div>
  )
}
