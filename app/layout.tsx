import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'

// Self-hosted (latin subset) so builds never depend on Google Fonts; refresh the files with
// `node scripts/fetch-fonts.mjs`. Variable families are one file covering the weight range.
const cinzel = localFont({
  variable: '--font-cinzel',
  src: [{ path: './fonts/cinzel-400-700.woff2', weight: '400 700', style: 'normal' }],
  fallback: ['Georgia', 'serif'],
})

const inter = localFont({
  variable: '--font-inter',
  src: [{ path: './fonts/inter-400-600.woff2', weight: '400 600', style: 'normal' }],
  fallback: ['system-ui', 'sans-serif'],
})

const spaceMono = localFont({
  variable: '--font-space-mono',
  src: [
    { path: './fonts/space-mono-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/space-mono-700.woff2', weight: '700', style: 'normal' },
  ],
  fallback: ['ui-monospace', 'Menlo', 'Consolas', 'monospace'],
  adjustFontFallback: false,
})

// the letter in the last room is set in a book serif, with a real italic
const newsreader = localFont({
  variable: '--font-newsreader',
  src: [
    { path: './fonts/newsreader-400-500.woff2', weight: '400 500', style: 'normal' },
    { path: './fonts/newsreader-400-500-italic.woff2', weight: '400 500', style: 'italic' },
  ],
  fallback: ['Georgia', 'serif'],
  adjustFontFallback: 'Times New Roman',
})

// Room IV, the Lookbook: an ultra-condensed display face, used as architecture
const anton = localFont({
  variable: '--font-anton',
  src: [{ path: './fonts/anton-400.woff2', weight: '400', style: 'normal' }],
  fallback: ['Impact', 'sans-serif'],
})

const DESCRIPTION =
  'Senior Software Engineer: backend, cloud and GenAI. A credential platform serving 300k requests a day, an 80% infra cost cut on Snowflake, RAG search +45%. Open to roles in the EU.'

export const metadata: Metadata = {
  // absolute URLs for the social preview card (LinkedIn, Slack, email)
  metadataBase: new URL('https://www.ketanmaurya.com'),
  title: 'Ketan Maurya — Senior Software Engineer',
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'Ketan Maurya',
    title: 'Ketan Maurya — Senior Software Engineer',
    description: DESCRIPTION,
    url: '/',
  },
  twitter: { card: 'summary_large_image', title: 'Ketan Maurya — Senior Software Engineer', description: DESCRIPTION },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${cinzel.variable} ${inter.variable} ${spaceMono.variable} ${newsreader.variable} ${anton.variable}`}>
        {children}
      </body>
    </html>
  )
}
