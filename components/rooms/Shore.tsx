'use client'

// Room VI · The Shore — a resting sea to stay a while by.
import Room from '@/components/Gallery/Room'
import RoomLabel from '@/components/Gallery/RoomLabel'
import ShoreView from '@/components/Gallery/ShoreView'

export default function Shore() {
  return (
    <Room id="shore">
      <ShoreView />
      <RoomLabel number="Room VI" title="The Shore" />
    </Room>
  )
}
