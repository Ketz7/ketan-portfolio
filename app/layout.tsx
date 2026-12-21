import type { Metadata } from 'next'
import { Anton, Cinzel, Inter, Newsreader, Space_Mono } from 'next/font/google'
import './globals.css'

const cinzel = Cinzel({
  variable: '--font-cinzel',
  subsets: ['latin'],
  weight: ['400', '600', '700'],
})

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

const spaceMono = Space_Mono({
  variable: '--font-space-mono',
  subsets: ['latin'],
  weight: ['400', '700'],
})

// the letter in the last room is set in a book serif, with a real italic
const newsreader = Newsreader({
  variable: '--font-newsreader',
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
})

// Room IV, the Lookbook: an ultra-condensed display face, used as architecture
const anton = Anton({
  variable: '--font-anton',
  subsets: ['latin'],
  weight: '400',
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
