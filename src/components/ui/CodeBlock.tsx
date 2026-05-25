'use client'

import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface Props {
  language: string
  children: string
  showLineNumbers?: boolean
  wrapLongLines?: boolean
}

export default function CodeBlock({ language, children, showLineNumbers, wrapLongLines }: Props) {
  return (
    <SyntaxHighlighter
      language={language}
      style={oneLight}
      showLineNumbers={showLineNumbers}
      wrapLongLines={wrapLongLines}
      customStyle={{
        margin: 0,
        padding: '1rem',
        fontSize: '0.875rem',
        lineHeight: '1.6',
        background: 'transparent',
        borderRadius: 0,
      }}
      codeTagProps={{ style: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } }}
    >
      {children}
    </SyntaxHighlighter>
  )
}
