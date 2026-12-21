import type { Metadata } from 'next'
import { getAllPosts } from '@/lib/blog'
import BlogCard from '@/components/blog/BlogCard'
import ReadingRoomNav from '@/components/blog/ReadingRoomNav'
import LibraryBackdrop from '@/components/blog/LibraryBackdrop'

export const metadata: Metadata = {
  title: 'The Reading Room — Ketan Maurya',
  description: 'Essays on the systems I have built and what they taught me.',
}

export default async function BlogPage() {
  const posts = await getAllPosts()

  return (
    <div className="rr">
      <ReadingRoomNav />
      {/* the reading room itself, alive: shelves, lamplight, rain on the window, a sleeping cat */}
      <header className="rr-hero">
        <LibraryBackdrop />
        <div className="rr-hero-copy">
          <p className="rr-kicker">Annex to the gallery</p>
          <h1 className="rr-index-title">From the engineer&apos;s desk</h1>
          <p className="rr-index-lede">
            Essays on the systems I have built, and what they taught me. Written slowly, for people who build things that have to work at 2 AM.
          </p>
        </div>
        <p className="rr-hero-caption">The Reading Room, after hours. Hover to hold up a lantern.</p>
      </header>

      <main className="rr-index">
        <div className="rr-entries">
          {posts.map((post, i) => <BlogCard key={post.slug} post={post} priority={i === 0} />)}
        </div>

        <p className="rr-index-note">
          {posts.length === 1 ? 'One essay on the wall so far. The next one is being written.' : `${posts.length} essays on the wall.`}
        </p>
      </main>
    </div>
  )
}
