'use client'

import { useRef, useState, useEffect } from 'react'
import GrainOverlay from '@/components/ui/GrainOverlay'
import GalleryContainer from '@/components/Gallery/GalleryContainer'
import Minimap from '@/components/Gallery/Minimap'
import RoomDoors from '@/components/Gallery/RoomDoors'
import EntranceHall from '@/components/rooms/EntranceHall'
import PortraitRoom from '@/components/rooms/PortraitRoom'
import Archive from '@/components/rooms/Archive'
import Lookbook from '@/components/rooms/Lookbook'
import Study from '@/components/rooms/Study'
import Shore from '@/components/rooms/Shore'
import Correspondence from '@/components/rooms/Correspondence'

// label: the minimap; title: the doors ("Next: The Archive");
// tone: the minimap and doors follow the room they sit over (the runway and the airmail paper are bright)
const ROOMS = [
  { id: 'entrance', label: 'Entrance', title: 'The Entrance', tone: 'dark' },
  { id: 'portrait', label: 'Portrait', title: 'The Portrait', tone: 'dark' },
  { id: 'archive', label: 'Archive', title: 'The Archive', tone: 'dark' },
  { id: 'projects', label: 'Lookbook', title: 'The Lookbook', tone: 'light' },
  { id: 'study', label: 'Study', title: 'The Study', tone: 'dark' },
  { id: 'shore', label: 'Shore', title: 'The Shore', tone: 'dark' },
  { id: 'contact', label: 'Contact', title: 'Correspondence', tone: 'light' },
] as const

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeRoom, setActiveRoom] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const entries = new Map<string, number>()

    const observer = new IntersectionObserver(
      (observedEntries) => {
        // visible pixels, not ratio: on mobile a tall room can never reach a high ratio
        observedEntries.forEach((entry) => {
          const r = entry.intersectionRect
          entries.set(entry.target.id, r.width * r.height)
        })
        // Pick the room that fills most of the screen
        let best = { id: '', ratio: 0 }
        entries.forEach((ratio, id) => {
          if (ratio > best.ratio) best = { id, ratio }
        })
        if (best.id) {
          const index = ROOMS.findIndex((r) => r.id === best.id)
          if (index !== -1) setActiveRoom(index)
        }
      },
      // the viewport, not the container: on mobile the document scrolls and the container grows
      // to full height, so measured against it every room was "visible" and the minimap never moved
      { root: null, threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] }
    )

    ROOMS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  const navigateTo = (index: number) => {
    const el = document.getElementById(ROOMS[index].id)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'start' })
  }

  return (
    <main>
      <GrainOverlay />
      <GalleryContainer ref={containerRef}>
        <EntranceHall />
        <PortraitRoom />
        <Archive />
        <Lookbook />
        <Study />
        <Shore />
        <Correspondence />
      </GalleryContainer>
      <RoomDoors rooms={ROOMS} active={activeRoom} onNavigate={navigateTo} tone={ROOMS[activeRoom].tone} />
      <Minimap rooms={[...ROOMS]} activeRoom={activeRoom} onNavigate={navigateTo} tone={ROOMS[activeRoom].tone} />
    </main>
  )
}
