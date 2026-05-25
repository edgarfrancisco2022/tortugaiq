'use client'

import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import CodeBlock from './CodeBlock'

interface Props {
  language: string
  code: string
  title?: string
  showLineNumbers?: boolean
  wrap?: boolean
}

// Wrapper rendered by the code component in md-config for every fenced code block.
// Receives the raw code string directly (no React-node tree traversal needed).
// When title is provided it replaces the language label in the header.
export default function MarkdownPre({ language, code, title, showLineNumbers, wrap }: Props) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-gray-200 bg-gray-50 not-prose">
      <div className="flex items-center justify-between px-4 py-1.5 border-b border-gray-200 bg-gray-100/80">
        {(title || language) && (
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-widest select-none">
            {title ?? language}
          </span>
        )}
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-200 transition-colors"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-500" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copy
            </>
          )}
        </button>
      </div>
      <CodeBlock language={language} showLineNumbers={showLineNumbers} wrapLongLines={wrap}>
        {code}
      </CodeBlock>
    </div>
  )
}
