'use client'

import { useEffect } from 'react'

export default function BlogBodyFix() {
  useEffect(() => {
    const html = document.documentElement
    const body = document.body

    const prevHtmlOverflow = html.style.overflow
    const prevBodyOverflow = body.style.overflow
    const prevBodyHeight = body.style.height

    html.style.overflow = 'auto'
    body.style.overflow = 'auto'
    body.style.height = 'auto'

    return () => {
      html.style.overflow = prevHtmlOverflow
      body.style.overflow = prevBodyOverflow
      body.style.height = prevBodyHeight
    }
  }, [])

  return null
}
