// components/ascii/CodeTyper.jsx
'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'

const REDUCED = '(prefers-reduced-motion: reduce)'
const subscribeReduced = (cb) => {
  const mq = window.matchMedia(REDUCED)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const useReducedMotion = () =>
  useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false)

const KEYWORDS = new Set(['def', 'class', 'return', 'for', 'in', 'if', 'else', 'import', 'from', 'while', 'with', 'as', 'yield', 'lambda', 'and', 'or', 'not', 'self'])
const TOKEN = /(#.*$)|("[^"]*"?|'[^']*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)|(\s+)|(.)/g

function highlight(line) {
  const out = []
  let m
  TOKEN.lastIndex = 0
  while ((m = TOKEN.exec(line))) {
    const [tok, comment, str, num, fn, ident] = m
    let color = '#d4d4d4'
    if (comment) color = '#6a9955'
    else if (str) color = '#ce9178'
    else if (num) color = '#b5cea8'
    else if (fn) color = KEYWORDS.has(fn) ? '#c586c0' : '#dcdcaa'
    else if (ident) color = KEYWORDS.has(ident) ? '#c586c0' : /^[A-Z_]{2,}$/.test(ident) ? '#4fc1ff' : '#9cdcfe'
    out.push(<span key={m.index} style={{ color }}>{tok}</span>)
  }
  return out
}

/** Types `code` out character by character, VS Code-style, then loops. */
export default function CodeTyper({ code, speed = 32, pause = 5000, visibleLines = 7 }) {
  const [typed, setN] = useState(0)
  const total = code.length
  const reduced = useReducedMotion()
  const n = reduced ? total : typed // reduced motion: show the whole source, no typing

  useEffect(() => {
    if (reduced) return
    let id
    if (n < total) {
      // a little human jitter, and a beat at the end of each line
      const ch = code[n]
      const delay = 1000 / speed * (ch === '\n' ? 6 : 0.6 + Math.random() * 0.9)
      id = setTimeout(() => setN(n + 1), delay)
    } else {
      id = setTimeout(() => setN(0), pause)
    }
    return () => clearTimeout(id)
  }, [n, total, code, speed, pause, reduced])

  const lines = code.slice(0, n).split('\n')
  const first = Math.max(0, lines.length - visibleLines)
  const shown = lines.slice(first)

  return (
    <pre
      style={{ fontFamily: 'var(--font-space-mono), ui-monospace, Menlo, Consolas, monospace', fontSize: '12.5px', lineHeight: 1.6, margin: 0, overflow: 'hidden' }}
      aria-label="Code that generates the artwork"
    >
      {shown.map((l, i) => {
        const isLast = i === shown.length - 1
        return (
          <div key={first + i} style={{ display: 'flex', background: isLast ? 'rgba(255,255,255,0.04)' : 'transparent' }}>
            <span style={{ width: '2.2em', flexShrink: 0, paddingRight: '0.9em', textAlign: 'right', color: '#5a5f6e', userSelect: 'none' }}>{first + i + 1}</span>
            <span style={{ whiteSpace: 'pre' }}>
              {highlight(l)}
              {isLast && <span style={{ display: 'inline-block', width: '7px', height: '1.05em', marginBottom: '-2px', background: '#aeafad', animation: 'caretBlink 1s steps(2) infinite' }} />}
            </span>
          </div>
        )
      })}
    </pre>
  )
}
