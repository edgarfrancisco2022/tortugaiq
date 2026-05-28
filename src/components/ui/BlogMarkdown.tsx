'use client'

import ReactMarkdown from 'react-markdown'
import { MD_PLUGINS, mdComponents } from '@/lib/md-config'
import { normalizeMarkdownForPreview } from '@/lib/markdown-normalize'
import { replaceToc } from '@/lib/markdown-toc'

export default function BlogMarkdown({ content }: { content: string }) {
  return (
    <div className="prose prose-neutral prose-p:leading-relaxed prose-p:text-gray-700 prose-headings:text-gray-900 max-w-none tq-markdown">
      <ReactMarkdown
        remarkPlugins={MD_PLUGINS.remark}
        rehypePlugins={MD_PLUGINS.rehype}
        components={mdComponents}
      >
        {replaceToc(normalizeMarkdownForPreview(content))}
      </ReactMarkdown>
    </div>
  )
}
