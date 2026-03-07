'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'

interface PaintingProps {
  src: string
  alt: string
  title: string
  subtitle?: string
  width?: number
  height?: number
  onClick?: () => void
}

export default function Painting({
  src,
  alt,
  title,
  subtitle,
  width = 380,
  height = 480,
  onClick,
}: PaintingProps) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      style={{ position: 'relative', display: 'inline-block', cursor: onClick ? 'pointer' : 'default' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter') onClick() } : undefined}
      aria-label={onClick ? `Open ${title}` : undefined}
    >
      {/* Candle glow behind frame */}
      <motion.div
        animate={{ opacity: hovered ? 1 : 0.4, scale: hovered ? 1.1 : 1 }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          inset: '-40px',
          background: 'radial-gradient(circle, rgba(196,135,42,0.25) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
        aria-hidden="true"
      />

      {/* Outer frame */}
      <div
        style={{
          position: 'relative',
          padding: '14px',
          background: 'linear-gradient(135deg, #A07830 0%, #6B4F10 25%, #C09040 50%, #6B4F10 75%, #A07830 100%)',
          boxShadow: hovered
            ? '0 0 40px rgba(196,135,42,0.4), inset 0 0 20px rgba(0,0,0,0.5)'
            : '0 8px 32px rgba(0,0,0,0.8), inset 0 0 20px rgba(0,0,0,0.5)',
          transition: 'box-shadow 0.6s ease',
          zIndex: 1,
        }}
      >
        {/* Inner frame bevel */}
        <div
          style={{
            padding: '6px',
            background: 'linear-gradient(135deg, #4A3008, #8B6020, #4A3008)',
          }}
        >
          {/* Painting image */}
          <div style={{ position: 'relative', width, height, overflow: 'hidden' }}>
            <Image
              src={src}
              alt={alt}
              fill
              style={{
                objectFit: 'cover',
                filter: hovered
                  ? 'brightness(0.85) sepia(0.15) contrast(1.1)'
                  : 'brightness(0.72) sepia(0.25) contrast(1.1)',
                transition: 'filter 0.6s ease',
              }}
              sizes={`${width}px`}
            />
          </div>
        </div>
      </div>

      {/* Museum placard */}
      <div
        style={{
          marginTop: '12px',
          textAlign: 'center',
          padding: '8px 16px',
          background: 'rgba(12,12,20,0.8)',
          border: '1px solid rgba(139,105,20,0.3)',
        }}
      >
        <p
          style={{
            fontFamily: 'var(--font-cinzel), serif',
            fontSize: '12px',
            color: 'var(--text-primary)',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          {title}
        </p>
        {subtitle && (
          <p style={{ fontFamily: 'var(--font-inter), sans-serif', fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}
