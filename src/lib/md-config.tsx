'use client'

import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkDirective from 'remark-directive'
import rehypeKatex from 'rehype-katex'
import type { Components } from 'react-markdown'
import dynamic from 'next/dynamic'
import { slugifyHeading } from '@/lib/markdown-toc'

// next/dynamic with ssr:false ensures these never run during SSR.
const MermaidDiagram = dynamic(
  () => import('@/components/ui/MermaidDiagram'),
  { ssr: false }
)
const MarkdownPre = dynamic(
  () => import('@/components/ui/MarkdownPre'),
  { ssr: false }
)

// Canonical definition — replaces local copies in MarkdownEditor, InlineEditor, MarkdownHelpPanel
export function remarkMark() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (tree: any) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function processNode(node: any) {
      if (!node.children) return
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const newChildren: any[] = []
      for (const child of node.children) {
        if (child.type === 'text' && child.value.includes('==')) {
          const parts = child.value.split(/(==[^=\n]+?==)/)
          for (const part of parts) {
            if (part.startsWith('==') && part.endsWith('==') && part.length > 4) {
              newChildren.push({
                type: 'mark',
                data: { hName: 'mark' },
                children: [{ type: 'text', value: part.slice(2, -2) }],
              })
            } else if (part) {
              newChildren.push({ type: 'text', value: part })
            }
          }
        } else {
          processNode(child)
          newChildren.push(child)
        }
      }
      node.children = newChildren
    }
    processNode(tree)
  }
}

// Converts :::type ... ::: directive blocks into styled callout divs.
// Supported types: note | tip | warning | danger | intuition | example
export function remarkCallouts() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (tree: any) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function visit(node: any) {
      if (!node || typeof node !== 'object') return
      if (
        node.type === 'containerDirective' &&
        ['note', 'tip', 'warning', 'danger', 'intuition', 'example'].includes(node.name)
      ) {
        node.data = {
          hName: 'div',
          hProperties: {
            className: ['tq-callout', `tq-callout-${node.name}`],
            'data-callout': node.name,
          },
        }
      }
      if (Array.isArray(node.children)) node.children.forEach(visit)
    }
    visit(tree)
  }
}

// Attaches the fenced code block meta string (e.g. title="x" showLineNumbers) to
// HAST properties so the code component in mdComponents can read and parse it.
// Uses a recursive walk — no unist-util-visit import needed.
export function remarkCodeMeta() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (tree: any) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function walk(node: any) {
      if (node.type === 'code' && node.meta) {
        node.data = node.data ?? {}
        node.data.hProperties = node.data.hProperties ?? {}
        node.data.hProperties.dataMeta = node.meta
      }
      node.children?.forEach(walk)
    }
    walk(tree)
  }
}

// Adds id attributes to h1–h3 headings so [toc] links resolve correctly.
// Slug generation must stay in sync with extractHeadings in markdown-toc.ts.
export function remarkHeadingIds() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (tree: any) => {
    const slugCounts: Record<string, number> = {}

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function getText(node: any): string {
      if (node.type === 'text' || node.type === 'inlineCode') return node.value ?? ''
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (Array.isArray(node.children)) return (node.children as any[]).map(getText).join('')
      return ''
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function walk(node: any) {
      if (node.type === 'heading' && node.depth <= 3) {
        const rawText = getText(node)
        let slug = slugifyHeading(rawText)
        if (slugCounts[slug]) {
          slugCounts[slug]++
          slug = `${slug}-${slugCounts[slug]}`
        } else {
          slugCounts[slug] = 1
        }
        node.data = node.data ?? {}
        node.data.hProperties = node.data.hProperties ?? {}
        node.data.hProperties.id = slug
      }
      node.children?.forEach(walk)
    }
    walk(tree)
  }
}

type CodeMeta = { title?: string; showLineNumbers: boolean; wrap: boolean }

function parseCodeMeta(meta = ''): CodeMeta {
  const titleMatch =
    meta.match(/title=["']([^"']+)["']/) ?? meta.match(/title=(\S+)/)
  return {
    title: titleMatch?.[1],
    showLineNumbers: /\b(showLineNumbers|lineNumbers)\b/.test(meta),
    wrap: /\bwrap\b/.test(meta),
  }
}

export const MD_PLUGINS = {
  remark: [remarkGfm, remarkMath, remarkDirective, remarkMark, remarkCallouts, remarkCodeMeta, remarkHeadingIds],
  rehype: [rehypeKatex],
}

// Shared ReactMarkdown components.
//
// Architecture note — code block rendering:
//   The `pre` component is a transparent passthrough (<>{children}</>).
//   The `code` component owns all rendering decisions for both block and inline code:
//     - language-mermaid  → MermaidDiagram (rendered outside the pre wrapper)
//     - language-*        → MarkdownPre (header + copy) + CodeBlock (syntax highlight)
//     - no className      → plain <code> (inline code)
//
//   This avoids invalid nested <pre><pre> HTML that would arise from wrapping
//   react-syntax-highlighter's <pre> output with another <pre>.
export const mdComponents: Components = {
  pre({ children }) {
    // Transparent passthrough — all block code rendering is handled by the code component.
    return <>{children}</>
  },

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  code({ className, children, ...rest }: any) {
    const meta = parseCodeMeta((rest.node?.properties?.dataMeta as string) ?? '')

    // Mermaid diagram
    if (className?.includes('language-mermaid')) {
      return <MermaidDiagram chart={String(children).trimEnd()} />
    }
    // Fenced code block with a recognised language
    const match = /language-(\w+)/.exec(className ?? '')
    if (match) {
      return (
        <MarkdownPre
          language={match[1]}
          code={String(children).trimEnd()}
          title={meta.title}
          showLineNumbers={meta.showLineNumbers}
          wrap={meta.wrap}
        />
      )
    }
    // No-language fenced code block — react-markdown signals block code with a trailing \n
    if (String(children).endsWith('\n')) {
      return (
        <MarkdownPre
          language=""
          code={String(children).trimEnd()}
          title={meta.title}
          showLineNumbers={meta.showLineNumbers}
          wrap={meta.wrap}
        />
      )
    }
    // Inline code (no className)
    return <code className={className}>{children}</code>
  },
}
