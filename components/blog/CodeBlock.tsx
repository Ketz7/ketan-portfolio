'use client'

import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/cjs/styles/prism'

interface CodeBlockProps {
  className?: string
  children?: React.ReactNode
}

export default function CodeBlock({ className, children }: CodeBlockProps) {
  const language = className?.replace('language-', '') ?? 'text'
  const code = String(children).replace(/\n$/, '')

  return (
    <div style={{
      borderLeft: '3px solid #4ECDC4',
      borderRadius: '0 6px 6px 0',
      marginBottom: '1.25rem',
      overflow: 'hidden',
    }}>
      <SyntaxHighlighter
        language={language}
        style={vscDarkPlus}
        customStyle={{
          margin: 0,
          background: '#1a1a1a',
          padding: '1rem',
          fontSize: '0.8rem',
          lineHeight: '1.7',
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
}
