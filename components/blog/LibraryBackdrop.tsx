'use client'

// The Reading Room's living painting, as a backdrop. Blog pages are server components, so the
// scene (a client-side object) is imported here, behind the client boundary.
import AsciiGL from '@/components/ascii/gl/AsciiGL'
import { libraryScene } from '@/components/ascii/paint/library'

export default function LibraryBackdrop() {
  return (
    <div className="library-art" aria-hidden="true">
      <AsciiGL scene={libraryScene} fontSize={10} className="w-full h-full" />
    </div>
  )
}
