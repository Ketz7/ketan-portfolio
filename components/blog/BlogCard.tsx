import Link from 'next/link'
import Image from 'next/image'
import type { PostMeta } from '@/lib/blog'

// An essay hung like a painting: the cover in a gold frame, the wall text beside it.
export default function BlogCard({ post, priority = false }: { post: PostMeta; priority?: boolean }) {
  const tags = post.tags.split(',').map((t) => t.trim())
  const date = new Date(post.date).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <article className="rr-entry">
      <Link href={`/blog/${post.slug}`} className="rr-entry-frame" tabIndex={-1} aria-hidden="true">
        <span className="rr-entry-cover">
          {post.cover_image && (
            <Image src={post.cover_image} alt="" fill priority={priority} sizes="(max-width: 767px) 90vw, 520px" style={{ objectFit: 'cover' }} />
          )}
        </span>
      </Link>
      <div className="rr-entry-text">
        <p className="rr-meta">
          <span>{tags.join(', ')}</span>
          <span>{post.readTime}, {date}</span>
        </p>
        <h2 className="rr-entry-title">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h2>
        <p className="rr-entry-sub">{post.subtitle}</p>
        <Link href={`/blog/${post.slug}`} className="gallery-btn rr-entry-cta">Read the essay</Link>
      </div>
    </article>
  )
}
