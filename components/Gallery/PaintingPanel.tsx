'use client'

// A side panel for the full text behind a wall label. Built on the native <dialog>:
// showModal() gives the focus trap, Escape, inert background and focus return for free,
// and it renders in the top layer, so no room's stacking context can draw over it.
// The slide-in is CSS (see .panel in globals.css), with a reduced-motion fallback.
import { useEffect, useRef } from 'react'

interface PaintingPanelProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}

export default function PaintingPanel({ isOpen, onClose, title, children }: PaintingPanelProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (isOpen && !d.open) d.showModal()
    else if (!isOpen && d.open) d.close()
  }, [isOpen])

  return (
    <dialog
      ref={ref}
      className="panel"
      aria-label={title}
      onClose={onClose} // Escape, or close() from above
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }} // a click on the backdrop
    >
      <div className="panel-inner">
        <button type="button" className="panel-close" onClick={onClose}>Close</button>
        <h2 className="panel-title">{title}</h2>
        <div className="panel-body">{children}</div>
      </div>
    </dialog>
  )
}
