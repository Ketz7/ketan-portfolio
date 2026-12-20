'use client'

// The light Prism build with only the languages essays use: the full build ships every grammar
// Prism knows and made opening an essay feel like a dead click. Unregistered languages still
// render, just without colouring.
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter'
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python'
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash'
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json'
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript'
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript'
import yaml from 'react-syntax-highlighter/dist/esm/languages/prism/yaml'
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql'
import vscDarkPlus from 'react-syntax-highlighter/dist/esm/styles/prism/vsc-dark-plus'

SyntaxHighlighter.registerLanguage('python', python)
SyntaxHighlighter.registerLanguage('bash', bash)
SyntaxHighlighter.registerLanguage('json', json)
SyntaxHighlighter.registerLanguage('typescript', typescript)
SyntaxHighlighter.registerLanguage('javascript', javascript)
SyntaxHighlighter.registerLanguage('yaml', yaml)
SyntaxHighlighter.registerLanguage('sql', sql)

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
