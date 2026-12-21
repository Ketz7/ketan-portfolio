'use client'

// Room I · The Entrance — Marine Drive on a monsoon night, full bleed, with the name in the sky.
import { useState, useEffect } from 'react'
import Link from 'next/link'
import Room from '@/components/Gallery/Room'
import AsciiGL from '@/components/ascii/gl/AsciiGL'
import { ARTWORKS } from '@/components/ascii/registry'
import MumbaiNow from '@/components/Gallery/MumbaiNow'

// results, not a tech list: the numbers are what make someone stay (all from the CV)
const SKILLS = [
  '300k credential requests a day',
  'infra cost down 80% on Snowflake',
  'RAG search, retrieval accuracy +45%',
]

export default function EntranceHall() {
  const [skillIndex, setSkillIndex] = useState(0)
  const [displayed, setDisplayed] = useState('')
  const [typing, setTyping] = useState(true)

  useEffect(() => {
    const target = SKILLS[skillIndex]
    if (typing) {
      if (displayed.length < target.length) {
        const t = setTimeout(() => setDisplayed(target.slice(0, displayed.length + 1)), 60)
        return () => clearTimeout(t)
      }
      const t = setTimeout(() => setTyping(false), 1800)
      return () => clearTimeout(t)
    }
    if (displayed.length > 0) {
      const t = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 30)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => {
      setSkillIndex((i) => (i + 1) % SKILLS.length)
      setTyping(true)
    }, 0)
    return () => clearTimeout(t)
  }, [displayed, typing, skillIndex])

  const enter = () => {
    document.getElementById('portrait')?.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'start' })
  }

  return (
    <Room id="entrance">
      <div className="hero-art" aria-hidden="true">
        <AsciiGL scene={ARTWORKS.marine.scene} fontSize={11} className="w-full h-full" />
      </div>

      <div className="hero-copy">
        <p className="hero-kicker">Welcome to the gallery of</p>
        <h1 className="hero-name">Ketan Maurya</h1>
        <p className="hero-role">Senior Software Engineer · Backend, Cloud &amp; GenAI</p>
        {/* decorative typing (a live region here would read out every keystroke); the facts, once, for screen readers */}
        <p className="hero-typer" aria-hidden="true">
          &gt; {displayed}<span className="hero-caret">_</span>
        </p>
        <p className="sr-only">Built a credential platform serving 300,000 requests a day, cut infrastructure cost by 80% on Snowflake, and raised RAG retrieval accuracy by 45%.</p>
        <div className="hero-actions">
          <button type="button" className="gallery-btn" onClick={enter}>[ Enter the Gallery ]</button>
          <Link href="/blog" className="gallery-btn">[ Read the Blog ]</Link>
        </div>
      </div>

      <MumbaiNow />

      <div className="hero-placard">
        <p className="hero-placard-title">{ARTWORKS.marine.title}</p>
        <p className="hero-placard-sub">Drawn live in characters. Hover for an umbrella, click to call the thunder.</p>
      </div>
    </Room>
  )
}
