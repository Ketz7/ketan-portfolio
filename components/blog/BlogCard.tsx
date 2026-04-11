'use client'

import Link from 'next/link'
import Image from 'next/image'
import type { PostMeta } from '@/lib/blog'

interface BlogCardProps {
  post: PostMeta
}

export default function BlogCard({ post }: BlogCardProps) {
  const tags = post.tags.split(',').map(t => t.trim())

  return (
    <Link
      href={`/blog/${post.slug}`}
      style={{ textDecoration: 'none', display: 'block' }}
    >
      <article style={{
        display: 'flex',
        gap: '20px',
        alignItems: 'flex-start',
        padding: '20px 0',
        borderBottom: '1px solid #1a1a1a',
        cursor: 'pointer',
        transition: 'opacity 0.2s ease',
      }}
        onMouseEnter={e => (e.currentTarget.style.opacity = '0.75')}
        onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
      >
        {/* Thumbnail */}
        <div style={{
          flexShrink: 0,
          width: '160px',
          height: '90px',
          borderRadius: '4px',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #1a1a1a 0%, #242424 100%)',
          border: '1px solid #2a2a2a',
          position: 'relative',
        }}>
          {post.cover_image ? (
            <Image
              src={post.cover_image}
              alt={post.title}
              fill
              style={{ objectFit: 'cover' }}
              sizes="160px"
            />
          ) : (
            <div style={{
              width: '100%',
              height: '100%',
              background: 'linear-gradient(135deg, #1a3a3a 0%, #0a2a2a 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <span style={{ color: '#4ECDC4', fontSize: '24px', opacity: 0.4 }}>{'{ }'}</span>
            </div>
          )}
        </div>

        {/* Text */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Tags + read time */}
          <div style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: '10px',
            color: '#FF6B6B',
            letterSpacing: '0.05em',
            marginBottom: '6px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            alignItems: 'center',
          }}>
            {tags.map(tag => (
              <span key={tag}>{tag}</span>
            ))}
            <span style={{ color: '#4a4a4a' }}>·</span>
            <span style={{ color: '#5a5a5a' }}>{post.readTime}</span>
          </div>

          {/* Title */}
          <h2 style={{
            fontFamily: 'var(--font-cinzel), serif',
            fontSize: 'clamp(13px, 1.5vw, 17px)',
            fontWeight: 700,
            color: '#E8E4DC',
            lineHeight: 1.35,
            marginBottom: '6px',
          }}>
            {post.title}
          </h2>

          {/* Subtitle */}
          <p style={{
            fontFamily: 'Georgia, serif',
            fontSize: '13px',
            color: '#7A7470',
            lineHeight: 1.5,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}>
            {post.subtitle}
          </p>
        </div>
      </article>
    </Link>
  )
}
