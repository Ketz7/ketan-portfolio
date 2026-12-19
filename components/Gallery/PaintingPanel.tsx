'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'

// true on the client, false during SSR, without a setState-in-effect round trip
const noop = () => () => {}
const useIsClient = () => useSyncExternalStore(noop, () => true, () => false)

interface PaintingPanelProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}

export default function PaintingPanel({ isOpen, onClose, title, children }: PaintingPanelProps) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [onClose])
  const isClient = useIsClient()
  if (!isClient) return null

  // portalled to <body>: inside a room it was trapped in that room's stacking context,
  // so the minimap drew on top of it
  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.55)',
              zIndex: 100,
              cursor: 'pointer',
            }}
            aria-hidden="true"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              bottom: 0,
              width: 'min(560px, 100vw)',
              backgroundColor: '#0F0F1A',
              borderLeft: '1px solid rgba(139,105,20,0.4)',
              zIndex: 101,
              overflowY: 'auto',
              padding: '48px 40px',
            }}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              style={{
                position: 'absolute',
                top: '20px',
                right: '24px',
                background: 'none',
                border: '1px solid rgba(139,105,20,0.4)',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '6px 12px',
                fontFamily: 'var(--font-space-mono), monospace',
                fontSize: '12px',
                letterSpacing: '0.1em',
              }}
              aria-label="Close panel"
            >
              [ ESC ]
            </button>

            {/* Title */}
            <h2
              style={{
                fontFamily: 'var(--font-cinzel), serif',
                fontSize: '20px',
                color: 'var(--highlight)',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                marginBottom: '32px',
                paddingBottom: '16px',
                borderBottom: '1px solid rgba(139,105,20,0.3)',
              }}
            >
              {title}
            </h2>

            {/* Content */}
            <div style={{ fontFamily: 'var(--font-inter), sans-serif', color: 'var(--text-primary)', lineHeight: 1.7 }}>
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  )
}
