import BlogBodyFix from '@/components/blog/BlogBodyFix'

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BlogBodyFix />
      {children}
    </>
  )
}
