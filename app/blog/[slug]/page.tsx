import { notFound } from 'next/navigation'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Image from 'next/image'
import { getAllPosts, getPostBySlug } from '@/lib/blog'
import ReadingRoomNav from '@/components/blog/ReadingRoomNav'
import ReadingProgress from '@/components/blog/ReadingProgress'
import ReadingCandle from '@/components/blog/ReadingCandle'
import LibraryBackdrop from '@/components/blog/LibraryBackdrop'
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

const isExternal = (href?: string) => Boolean(href && /^https?:\/\//.test(href))

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params
  let post
  try {
    post = await getPostBySlug(slug)
  } catch {
    notFound()
  }

  const tags = post.tags.split(',').map((t: string) => t.trim())
  const date = new Date(post.date).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div className="rr">
      <ReadingProgress />
      <ReadingRoomNav onEssay />
      <ReadingCandle />

      {/* the cover hangs on the reading room's wall, the room alive behind it */}
      <section className="essay-wall">
        <LibraryBackdrop />
        {post.cover_image && (
          <figure className="essay-cover">
            <span className="essay-cover-photo">
              <Image src={post.cover_image} alt="" fill priority sizes="(max-width: 767px) 92vw, 760px" style={{ objectFit: 'cover' }} />
            </span>
          </figure>
        )}
      </section>

      <article className="essay">

        <header className="essay-head">
          <p className="rr-meta">
            <span>{tags.join(', ')}</span>
            <span>{post.readTime}, {date}</span>
          </p>
          <h1 className="essay-title">{post.title}</h1>
          <p className="essay-sub">{post.subtitle}</p>
        </header>

        <div className="essay-body">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              code({ className, children, ...props }) {
                if (!className) return <code className="essay-code" {...props}>{children}</code>
                const lang = className.replace('language-', '')
                if (lang === 'mermaid') return <MermaidChart chart={String(children).trim()} />
                return <CodeBlock className={className}>{children}</CodeBlock>
              },
              a({ href, children }) {
                return isExternal(href)
                  ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
                  : <a href={href}>{children}</a>
              },
              table({ children }) {
                return <div className="essay-table"><table>{children}</table></div>
              },
              // the author's portrait in the sign-off; any other image sits in a thin frame
              img({ src, alt }) {
                const isAvatar = alt === 'Ketan Maurya'
                return (
                  <span className={isAvatar ? 'essay-avatar' : 'essay-figure'}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={isAvatar ? '/portrait/ketan.webp' : String(src ?? '')} alt={alt ?? ''} />
                  </span>
                )
              },
              pre({ children }) {
                return <>{children}</>
              },
            }}
          >
            {post.content}
          </ReactMarkdown>
        </div>

        <aside className="essay-end" aria-label="After the essay">
          <p className="essay-end-title">Thanks for reading.</p>
          <p className="essay-end-copy">
            If this is the kind of problem your team works on, I would like to hear about it. I am open to roles in the EU, on site or remote.
          </p>
          <div className="essay-end-actions">
            <Link href="/#contact" className="gallery-btn">Write to me</Link>
            <Link href="/" className="rr-nav-link">Back to the gallery</Link>
          </div>
        </aside>
      </article>
    </div>
  )
}
