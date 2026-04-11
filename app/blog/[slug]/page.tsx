import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Image from 'next/image'
import { getAllPosts, getPostBySlug } from '@/lib/blog'
import BlogNav from '@/components/blog/BlogNav'
import CodeBlock from '@/components/blog/CodeBlock'
import MermaidChart from '@/components/blog/MermaidChart'
import type { Metadata } from 'next'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const posts = await getAllPosts()
  return posts.map(post => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug).catch(() => null)
  if (!post) return {}
  return {
    title: `${post.title} | Ketan Maurya`,
    description: post.subtitle,
    openGraph: {
      title: post.title,
      description: post.subtitle,
      images: post.cover_image ? [{ url: post.cover_image }] : [],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.subtitle,
      images: post.cover_image ? [post.cover_image] : [],
    },
  }
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params
  let post
  try {
    post = await getPostBySlug(slug)
  } catch {
    notFound()
  }

  const tags = post.tags.split(',').map((t: string) => t.trim())

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0a0a',
      color: '#E8E4DC',
    }}>
      <BlogNav showBack />

      {/* Cover image */}
      {post.cover_image && (
        <div style={{
          width: '100%',
          maxHeight: '420px',
          overflow: 'hidden',
          position: 'relative',
          borderBottom: '1px solid #1a1a1a',
        }}>
          <div style={{ position: 'relative', height: '420px' }}>
            <Image
              src={post.cover_image}
              alt={post.title}
              fill
              style={{ objectFit: 'cover', filter: 'brightness(0.7)' }}
              priority
              sizes="100vw"
            />
          </div>
        </div>
      )}

      <main style={{
        maxWidth: '720px',
        margin: '0 auto',
        padding: 'clamp(2rem, 5vw, 3.5rem) clamp(1rem, 4vw, 2rem)',
      }}>
        {/* Post header */}
        <header style={{ marginBottom: '40px' }}>
          {/* Tags + read time */}
          <div style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: '10px',
            color: '#FF6B6B',
            letterSpacing: '0.05em',
            marginBottom: '16px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            alignItems: 'center',
          }}>
            {tags.map((tag: string) => (
              <span key={tag}>{tag}</span>
            ))}
            <span style={{ color: '#3a3a3a' }}>·</span>
            <span style={{ color: '#5a5a5a' }}>{post.readTime}</span>
            <span style={{ color: '#3a3a3a' }}>·</span>
            <span style={{ color: '#5a5a5a' }}>
              {new Date(post.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>

          <h1 style={{
            fontFamily: 'var(--font-cinzel), serif',
            fontSize: 'clamp(22px, 4vw, 36px)',
            fontWeight: 700,
            color: '#E8E4DC',
            lineHeight: 1.25,
            letterSpacing: '0.03em',
            marginBottom: '16px',
          }}>
            {post.title}
          </h1>

          <p style={{
            fontFamily: 'Georgia, serif',
            fontSize: 'clamp(15px, 1.8vw, 18px)',
            color: '#8a8480',
            lineHeight: 1.6,
            fontStyle: 'italic',
          }}>
            {post.subtitle}
          </p>

          <div style={{
            width: '48px',
            height: '1px',
            background: '#4ECDC4',
            marginTop: '28px',
            opacity: 0.5,
          }} />
        </header>

        {/* Post body */}
        <div style={{ lineHeight: 1.8 }}>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              // Code blocks and inline code
              code({ className, children, ...props }) {
                const isBlock = Boolean(className)
                if (!isBlock) {
                  return (
                    <code style={{
                      fontFamily: 'var(--font-space-mono), monospace',
                      fontSize: '0.82em',
                      background: '#1e1e1e',
                      color: '#4ECDC4',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      border: '1px solid #2a2a2a',
                    }} {...props}>
                      {children}
                    </code>
                  )
                }
                // Mermaid diagrams
                const lang = className?.replace('language-', '') ?? ''
                if (lang === 'mermaid') {
                  return <MermaidChart chart={String(children).trim()} />
                }
                return <CodeBlock className={className}>{children}</CodeBlock>
              },

              // Headings
              h1({ children }) {
                return <h1 style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: 'clamp(20px, 3vw, 28px)', fontWeight: 700, color: '#E8E4DC', letterSpacing: '0.04em', margin: '2.5rem 0 1rem', lineHeight: 1.3 }}>{children}</h1>
              },
              h2({ children }) {
                return <h2 style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: 'clamp(16px, 2.2vw, 22px)', fontWeight: 600, color: '#D4A843', letterSpacing: '0.04em', margin: '2.5rem 0 1rem', lineHeight: 1.35, borderBottom: '1px solid #1a1a1a', paddingBottom: '8px' }}>{children}</h2>
              },
              h3({ children }) {
                return <h3 style={{ fontFamily: 'var(--font-cinzel), serif', fontSize: 'clamp(13px, 1.8vw, 17px)', fontWeight: 600, color: '#C8C8C8', letterSpacing: '0.06em', textTransform: 'uppercase', margin: '2rem 0 0.75rem', lineHeight: 1.4 }}>{children}</h3>
              },

              // Paragraphs
              p({ children }) {
                return <p style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(15px, 1.7vw, 17px)', color: '#C8C8C8', lineHeight: 1.85, marginBottom: '1.25rem' }}>{children}</p>
              },

              // Blockquotes
              blockquote({ children }) {
                return (
                  <blockquote style={{
                    borderLeft: '3px solid #4ECDC4',
                    paddingLeft: '1.25rem',
                    margin: '1.5rem 0',
                    background: '#111',
                    padding: '1rem 1.25rem',
                    borderRadius: '0 4px 4px 0',
                  }}>
                    {children}
                  </blockquote>
                )
              },

              // Lists
              ul({ children }) {
                return <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>{children}</ul>
              },
              ol({ children }) {
                return <ol style={{ paddingLeft: '1.5rem', marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>{children}</ol>
              },
              li({ children }) {
                return <li style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(15px, 1.7vw, 17px)', color: '#C8C8C8', lineHeight: 1.75 }}>{children}</li>
              },

              // Links
              a({ href, children }) {
                return <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: '#4ECDC4', textDecoration: 'none', borderBottom: '1px solid rgba(78,205,196,0.3)', transition: 'border-color 0.2s' }}>{children}</a>
              },

              // Horizontal rules
              hr() {
                return <hr style={{ border: 'none', borderTop: '1px solid #1e1e1e', margin: '2.5rem 0' }} />
              },

              // Tables
              table({ children }) {
                return (
                  <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-space-mono), monospace', fontSize: '13px' }}>
                      {children}
                    </table>
                  </div>
                )
              },
              th({ children }) {
                return <th style={{ background: '#1a1a1a', color: '#D4A843', padding: '8px 12px', textAlign: 'left', borderBottom: '2px solid #2a2a2a', fontWeight: 600, letterSpacing: '0.05em' }}>{children}</th>
              },
              td({ children }) {
                return <td style={{ color: '#C8C8C8', padding: '8px 12px', borderBottom: '1px solid #1a1a1a', verticalAlign: 'top' }}>{children}</td>
              },

              // Strong / em
              strong({ children }) {
                return <strong style={{ color: '#E8E4DC', fontWeight: 700 }}>{children}</strong>
              },
              em({ children }) {
                return <em style={{ color: '#a8a4a0', fontStyle: 'italic' }}>{children}</em>
              },

              // Images — circular avatar for author portrait, else normal
              img({ src, alt }) {
                const isAvatar = alt === 'Ketan Maurya'
                if (isAvatar) {
                  return (
                    <span style={{ display: 'block', textAlign: 'center', margin: '2rem 0 0.75rem' }}>
                      <img
                        src={src}
                        alt={alt}
                        style={{
                          width: '72px',
                          height: '72px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          border: '2px solid #4ECDC4',
                          display: 'inline-block',
                        }}
                      />
                    </span>
                  )
                }
                return (
                  <span style={{ display: 'block', margin: '1.5rem 0' }}>
                    <img
                      src={src}
                      alt={alt ?? ''}
                      style={{
                        width: '100%',
                        borderRadius: '6px',
                        border: '1px solid #2a2a2a',
                        display: 'block',
                      }}
                    />
                  </span>
                )
              },

              // Pre (wraps code blocks — let code handle it above)
              pre({ children }) {
                return <>{children}</>
              },
            }}
          >
            {post.content}
          </ReactMarkdown>
        </div>
      </main>
    </div>
  )
}
