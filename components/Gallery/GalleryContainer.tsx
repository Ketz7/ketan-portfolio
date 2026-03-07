'use client'

import { forwardRef, useEffect, useCallback } from 'react'

const GalleryContainer = forwardRef<HTMLDivElement, { children: React.ReactNode }>(
  function GalleryContainer({ children }, ref) {
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
      const el = typeof ref === 'function' ? null : ref?.current
      if (!el) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        el.scrollBy({ left: window.innerWidth, behavior: 'smooth' })
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        el.scrollBy({ left: -window.innerWidth, behavior: 'smooth' })
      }
    }, [ref])

    useEffect(() => {
      window.addEventListener('keydown', handleKeyDown)
      return () => window.removeEventListener('keydown', handleKeyDown)
    }, [handleKeyDown])

    return (
      <div
        id="gallery-container"
        ref={ref}
        className="gallery-scroll"
        style={{
          display: 'flex',
          flexDirection: 'row',
          width: '100vw',
          height: '100dvh',
          overflowX: 'scroll',
          overflowY: 'hidden',
          scrollSnapType: 'x mandatory',
          scrollBehavior: 'smooth',
        }}
      >
        {children}
      </div>
    )
  }
)

export default GalleryContainer
