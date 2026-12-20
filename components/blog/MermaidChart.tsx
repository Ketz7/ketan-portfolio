'use client'

import { useEffect, useRef } from 'react'

interface MermaidChartProps {
  chart: string
}

// Mermaid can't read CSS variables, so the gallery tokens are resolved at render time.
const token = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback

export default function MermaidChart({ chart }: MermaidChartProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false

    async function render() {
      const mermaid = (await import('mermaid')).default
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict', // mermaid sanitises labels and strips interactivity
        theme: 'dark',
        themeVariables: {
          primaryColor: token('--code-bg', '#14141E'),
          primaryTextColor: token('--text-primary', '#E8E4DC'),
          primaryBorderColor: token('--highlight', '#D4A843'),
          lineColor: token('--highlight', '#D4A843'),
          secondaryColor: token('--bg-room', '#0C0C14'),
          tertiaryColor: token('--bg-floor', '#080810'),
          fontFamily: 'var(--font-space-mono), monospace',
        },
      })

      const id = `mermaid-${Math.random().toString(36).slice(2)}`
      try {
        const { svg } = await mermaid.render(id, chart)
        if (!cancelled && ref.current) {
          // parse as XML (no HTML parsing, no script execution) and adopt only the <svg> element
          const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
          const root = doc.documentElement
          if (root.nodeName.toLowerCase() === 'svg') ref.current.replaceChildren(document.importNode(root, true))
        }
      } catch {
        // show the source as plain text, never as HTML
        if (!cancelled && ref.current) {
          const pre = document.createElement('pre')
          pre.className = 'essay-diagram-error'
          pre.textContent = chart
          ref.current.replaceChildren(pre)
        }
      }
    }

    render()
    return () => { cancelled = true }
  }, [chart])

  return <div ref={ref} className="essay-diagram" />
}
