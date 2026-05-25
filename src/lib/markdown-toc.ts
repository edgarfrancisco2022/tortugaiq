// Heading extraction and [toc] generation utilities.
// All functions are render-time only — they never mutate stored markdown.

export type MarkdownHeading = {
  depth: number
  text: string
  slug: string
}

/**
 * Converts heading text to a URL-safe anchor slug.
 * Must stay in sync with the slug generation inside remarkHeadingIds in md-config.tsx.
 */
export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Extracts h1–h3 headings from raw markdown, skipping fenced code blocks.
 * Inline markdown (bold, italic, code, links) is stripped from heading text.
 * Duplicate slugs get -2, -3 suffixes — matching the remarkHeadingIds remark plugin.
 */
export function extractHeadings(markdown: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = []
  const slugCounts: Record<string, number> = {}
  let inFence = false

  for (const line of markdown.split('\n')) {
    if (/^(`{3,}|~{3,})/.test(line)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue

    const match = /^(#{1,3})\s+(.+)/.exec(line)
    if (!match) continue

    const depth = match[1].length
    const rawText = match[2]
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_]/g, '')
      .trim()

    let slug = slugifyHeading(rawText)
    if (slugCounts[slug]) {
      slugCounts[slug]++
      slug = `${slug}-${slugCounts[slug]}`
    } else {
      slugCounts[slug] = 1
    }

    headings.push({ depth, text: rawText, slug })
  }

  return headings
}

/**
 * Replaces [toc] with a generated markdown table of contents.
 * Returns the input unchanged if [toc] is absent.
 * Silently removes [toc] if fewer than 2 headings are found.
 * Does NOT replace [toc] inside fenced code blocks or inline code spans.
 */
export function replaceToc(markdown: string): string {
  if (!markdown.includes('[toc]')) return markdown

  const headings = extractHeadings(markdown)
  const minDepth = headings.length ? Math.min(...headings.map((h) => h.depth)) : 1
  const toc =
    headings.length < 2
      ? ''
      : `**Table of Contents**\n\n${headings.map((h) => `${'  '.repeat(h.depth - minDepth)}- [${h.text}](#${h.slug})`).join('\n')}`

  return replaceOutsideFences(markdown, /\[toc\]/gi, toc)
}

// Replaces all pattern matches in `input` with `replacement`, skipping content
// inside fenced code blocks and inline code spans on each line.
function replaceOutsideFences(input: string, pattern: RegExp, replacement: string): string {
  const lines = input.split('\n')
  const out: string[] = []
  let inFence = false

  for (const line of lines) {
    if (/^(`{3,}|~{3,})/.test(line.trimStart())) {
      inFence = !inFence
      out.push(line)
      continue
    }
    if (inFence) {
      out.push(line)
      continue
    }
    out.push(replaceOutsideInlineCode(line, pattern, replacement))
  }
  return out.join('\n')
}

// Replaces all pattern matches on a single line, skipping inline code spans.
function replaceOutsideInlineCode(line: string, pattern: RegExp, replacement: string): string {
  if (!line.includes('[toc]')) return line
  const parts: string[] = []
  let i = 0
  while (i < line.length) {
    if (line[i] !== '`') {
      const start = i
      while (i < line.length && line[i] !== '`') i++
      parts.push(line.slice(start, i).replace(pattern, replacement))
    } else {
      const start = i
      let count = 0
      while (i < line.length && line[i] === '`') { count++; i++ }
      const closeTarget = '`'.repeat(count)
      const closeIdx = line.indexOf(closeTarget, i)
      if (closeIdx !== -1) {
        parts.push(line.slice(start, closeIdx + count))
        i = closeIdx + count
      } else {
        parts.push(line.slice(start, i).replace(pattern, replacement))
      }
    }
  }
  return parts.join('')
}
