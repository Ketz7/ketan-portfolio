'use client'

import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/cjs/styles/prism'

interface CodeBlockProps {
  className?: string
  children?: React.ReactNode
}

// Code sits on the gallery's own dark, with a gold rule: the same accent as everything else.
export default function CodeBlock({ className, children }: CodeBlockProps) {
  const language = className?.replace('language-', '') ?? 'text'
  const code = String(children).replace(/\n$/, '')

  return (
    <div className="essay-pre">
      <SyntaxHighlighter
        language={language}
        style={vscDarkPlus}
        customStyle={{ margin: 0, background: 'var(--code-bg)', padding: '1rem 1.1rem', fontSize: '0.82rem', lineHeight: '1.7' }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
}
