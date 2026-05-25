'use client'

import { createPortal } from 'react-dom'
import ReactMarkdown from 'react-markdown'
import { MD_PLUGINS, mdComponents } from '@/lib/md-config'
import { normalizeMarkdownForPreview } from '@/lib/markdown-normalize'
import { replaceToc } from '@/lib/markdown-toc'

const EQ = () => <span style={{ fontFamily: 'Courier New, Courier, monospace' }}>==</span>

const HELP_SECTIONS = [
  {
    title: 'Basics',
    items: [
      { label: 'Heading', example: '# H1\n## H2\n### H3' },
      { label: 'Bold', example: '**bold text**' },
      { label: 'Italic', example: '*italicized text*' },
      {
        label: 'Highlight',
        example: '==very important words==',
        renderExample: () => <><EQ />very important words<EQ /></>,
      },
      { label: 'Blockquote', example: '> blockquote' },
      { label: 'Ordered List', example: '1. First item\n2. Second item\n3. Third item' },
      { label: 'Unordered List', example: '- First item\n- Second item\n- Third item' },
      { label: 'Task List', example: '- [x] Done\n- [ ] Not done' },
      { label: 'Horizontal Rule', example: '---' },
      { label: 'Link', example: '[title](https://example.com)' },
      { label: 'Footnote', example: 'See note[^1]\n\n[^1]: The footnote text.' },
      { label: 'Strikethrough', example: '~~old explanation~~ new' },
      { label: 'Table', example: '| A | B |\n|---|---|\n| 1 | 2 |' },
    ],
  },
  {
    title: 'Code',
    items: [
      { label: 'Inline Code', example: '`inline code`' },
      {
        label: 'TypeScript',
        example: '```ts\ntype Concept = {\n  title: string\n  mvk: string\n}\n```',
      },
      {
        label: 'Python',
        example: '```python\ndef ev(vals):\n    return sum(vals)/len(vals)\n```',
      },
      {
        label: 'SQL',
        example: '```sql\nSELECT * FROM concepts\nWHERE subject = \'Probability\';\n```',
      },
      {
        label: 'Bash',
        example: '```bash\nnpm run dev\n```',
      },
      {
        label: 'JSON',
        example: '```json\n{\n  "state": "LEARNING"\n}\n```',
      },
    ],
  },
  {
    title: 'Code Options',
    items: [
      {
        label: 'File title',
        example: '```ts title="concept.ts"\ntype Concept = { title: string }\n```',
      },
      {
        label: 'Line numbers',
        example: '```ts showLineNumbers\nconst x = 1\nconst y = 2\nconst z = 3\n```',
      },
      {
        label: 'Word wrap (long lines)',
        example: '```bash wrap\nnpm install remark-directive react-syntax-highlighter\n```',
      },
      {
        label: 'Combined',
        example: '```ts title="service.ts" showLineNumbers\nexport function create(id: string) {\n  return { id }\n}\n```',
      },
    ],
  },
  {
    title: 'Math',
    items: [
      {
        label: 'Inline Math (recommended)',
        example: 'The probability is $P(A)$.',
      },
      {
        label: 'Block Math (recommended)',
        example: '$$\nP(A) = \\sum_{\\omega \\in A} P(\\omega)\n$$',
      },
      {
        label: 'Inline Math (AI / LaTeX style)',
        example: 'The probability is \\(P(A)\\).',
      },
      {
        label: 'Block Math (AI / LaTeX style)',
        example: '\\[\nE[X] = \\sum_x x \\, p_X(x)\n\\]',
      },
    ],
  },
  {
    title: 'Callouts',
    items: [
      {
        label: 'Intuition',
        example: ':::intuition\nA probability law is a budget of 1 distributed among outcomes.\n:::',
      },
      {
        label: 'Example',
        example: ':::example\nFor a fair die, each outcome has probability $1/6$.\n:::',
      },
      {
        label: 'Warning',
        example: ':::warning\nDo not confuse probability density with probability.\n:::',
      },
      {
        label: 'Tip',
        example: ':::tip\nUse tables when comparing related concepts.\n:::',
      },
      {
        label: 'Note',
        example: ':::note\nThis applies only to discrete distributions.\n:::',
      },
      {
        label: 'Danger',
        example: ':::danger\nThis definition is not universally agreed upon.\n:::',
      },
    ],
  },
  {
    title: 'Table of Contents',
    items: [
      {
        label: 'Auto-generate from headings',
        example: '[toc]\n\n## Definition\n\n## Intuition\n\n## Example',
      },
    ],
  },
  {
    title: 'Diagrams',
    items: [
      {
        label: 'Flowchart',
        example: '```mermaid\nflowchart LR\n  A[Start] --> B{Choice}\n  B -- Yes --> C[Done]\n  B -- No --> D[Skip]\n```',
      },
      {
        label: 'Sequence',
        example: '```mermaid\nsequenceDiagram\n  Alice->>Bob: Hello\n  Bob-->>Alice: Hi!\n```',
      },
    ],
  },
]

export default function MarkdownHelpPanel({ onClose }: { onClose: () => void }) {
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />

      <div className="relative w-full sm:w-80 h-full bg-white border-l border-gray-200 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 flex-shrink-0">
          <span className="text-sm font-semibold text-gray-900">Markdown Help</span>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-0.5 rounded"
            aria-label="Close"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="px-4 pt-3 pb-1 flex-shrink-0 space-y-1.5">
          <p className="text-xs text-gray-400 italic">
            Use <code className="text-[11px] bg-gray-100 px-1 py-0.5 rounded font-mono not-italic">$...$</code> for inline math and <code className="text-[11px] bg-gray-100 px-1 py-0.5 rounded font-mono not-italic">$$...$$</code> for block math. TortugaIQ also accepts <code className="text-[11px] bg-gray-100 px-1 py-0.5 rounded font-mono not-italic">\(...\)</code> and <code className="text-[11px] bg-gray-100 px-1 py-0.5 rounded font-mono not-italic">\[...\]</code> when pasted from AI tools.
          </p>
          <p className="text-xs text-gray-400 italic">
            Switch between <span className="not-italic font-medium text-gray-500">Write / Preview / Split</span> modes using the icon buttons in the editor toolbar. Split mode shows the editor and rendered output side by side.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-none px-4 pb-4">
          {HELP_SECTIONS.map((section) => (
            <div key={section.title} className="mt-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                {section.title}
              </p>
              <div className="flex flex-col gap-3">
                {section.items.map((item) => (
                  <div key={item.label}>
                    <p className="text-xs font-medium text-gray-700 mb-1">{item.label}</p>
                    <pre className="bg-gray-50 border border-gray-100 rounded-t-md text-xs font-mono p-2 whitespace-pre-wrap break-all leading-relaxed text-gray-600 m-0">
                      {'renderExample' in item && item.renderExample
                        ? item.renderExample()
                        : item.example}
                    </pre>
                    <div className="
                      border border-t-0 border-gray-100 rounded-b-md px-3 py-2 overflow-hidden
                      prose prose-sm prose-neutral max-w-none tq-markdown
                      [&>*:first-child]:mt-0 [&>*:last-child]:mb-0
                      [&_p]:my-0.5
                      [&_h1]:mt-0 [&_h1]:mb-0.5
                      [&_h2]:mt-0 [&_h2]:mb-0.5
                      [&_h3]:mt-0 [&_h3]:mb-0.5
                      [&_ul]:my-0.5 [&_ol]:my-0.5 [&_li]:my-0
                      [&_blockquote]:my-0.5
                      [&_pre]:my-0
                      [&_hr]:my-1
                      [&_.katex-display]:my-0
                      [&_img]:max-h-14 [&_img]:w-auto
                      [&_.mermaid]:max-h-32 [&_.mermaid_svg]:w-auto
                      [&_.tq-callout]:my-1
                    ">
                      <ReactMarkdown
                        remarkPlugins={MD_PLUGINS.remark}
                        rehypePlugins={MD_PLUGINS.rehype}
                        components={{
                          ...mdComponents,
                          a: ({ href, children }) => (
                            <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
                          ),
                        }}
                      >
                        {replaceToc(normalizeMarkdownForPreview(item.example))}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 py-3 border-t border-gray-100 flex-shrink-0">
          <a
            href="https://www.markdownguide.org/cheat-sheet/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            Open full Markdown guide →
          </a>
        </div>
      </div>
    </div>,
    document.body
  )
}
