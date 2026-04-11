'use client'

import { useEffect, useRef } from 'react'

interface MermaidChartProps {
  chart: string
}

export default function MermaidChart({ chart }: MermaidChartProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false

    async function render() {
      const mermaid = (await import('mermaid')).default
      mermaid.initialize({
        startOnLoad: false,
        theme: 'dark',
        themeVariables: {
          primaryColor: '#242424',
          primaryTextColor: '#C8C8C8',
          primaryBorderColor: '#4ECDC4',
          lineColor: '#4ECDC4',
          secondaryColor: '#1a1a1a',
          tertiaryColor: '#1e1e1e',
        },
      })

      const id = `mermaid-${Math.random().toString(36).slice(2)}`
      try {
        const { svg } = await mermaid.render(id, chart)
        if (!cancelled && ref.current) {
          ref.current.innerHTML = svg
        }
      } catch {
        if (!cancelled && ref.current) {
          ref.current.innerHTML = `<pre style="color:#FF6B6B;font-size:0.75rem;padding:0.5rem">${chart}</pre>`
        }
      }
    }

    render()
    return () => { cancelled = true }
  }, [chart])

  return (
    <div
      ref={ref}
      style={{
        background: '#1e1e1e',
        border: '1px solid #2a2a2a',
        borderRadius: '6px',
        padding: '1rem',
        marginBottom: '1.25rem',
        overflowX: 'auto',
        minHeight: '80px',
      }}
    />
  )
}
