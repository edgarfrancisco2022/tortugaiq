export function normalizeMarkdownForPreview(markdown: string): string {
  return normalizeLatexMathDelimiters(markdown)
}

// Converts AI/LaTeX-style math delimiters to the dollar-sign style expected by
// remark-math, without touching content inside fenced code blocks or inline code spans.
//
// \[...\]  →  $$...$$  (block math, may span multiple lines)
// \(...\)  →  $...$    (inline math, single line)
//
// The raw markdown stored in the DB is never mutated — this runs at render time only.
function normalizeLatexMathDelimiters(input: string): string {
  const lines = input.split('\n')

  // First pass: record which lines are inside a fenced code block
  const fenced: boolean[] = []
  let inFence = false
  for (const line of lines) {
    const t = line.trimStart()
    if (t.startsWith('```') || t.startsWith('~~~')) inFence = !inFence
    fenced.push(inFence)
  }

  // Second pass: normalize delimiters, skipping fenced lines and inline code spans
  const out: string[] = []
  let i = 0
  while (i < lines.length) {
    if (fenced[i]) {
      out.push(lines[i])
      i++
      continue
    }

    const codeRanges = findInlineCodeRanges(lines[i])
    const openIdx = lines[i].indexOf('\\[')
    if (openIdx !== -1 && !posInRanges(openIdx, codeRanges)) {
      // Search forward for the closing \] — may span multiple non-fenced lines
      let closeFound = false
      for (let j = i; j < lines.length; j++) {
        if (j > i && fenced[j]) break
        const searchIn = j === i ? lines[j].slice(openIdx + 2) : lines[j]
        if (searchIn.includes('\\]')) {
          const parts: string[] = []
          for (let k = i; k <= j; k++) parts.push(lines[k])
          const joined = parts.join('\n')
          out.push(joined.replace(/\\\[([\s\S]*?)\\\]/g, (_, c: string) => `$$\n${c.trim()}\n$$`))
          i = j + 1
          closeFound = true
          break
        }
      }
      if (!closeFound) {
        // No matching \] found — leave the line unchanged
        out.push(lines[i])
        i++
      }
    } else {
      // Normalize inline \(...\) only outside inline code spans
      out.push(replaceOutsideCodeSpans(lines[i], codeRanges, /\\\((.*?)\\\)/g, (_, c: string) => `$${c.trim()}$`))
      i++
    }
  }

  return out.join('\n')
}

// Returns the [start, end) ranges of all inline code spans on a single line.
// Handles multi-backtick code spans (e.g. `` `code` `` or ``` ``code`` ```).
function findInlineCodeRanges(line: string): Array<[number, number]> {
  const ranges: Array<[number, number]> = []
  let i = 0
  while (i < line.length) {
    if (line[i] !== '`') { i++; continue }
    const start = i
    let count = 0
    while (i < line.length && line[i] === '`') { count++; i++ }
    const closeTarget = '`'.repeat(count)
    const closeIdx = line.indexOf(closeTarget, i)
    if (closeIdx !== -1) {
      ranges.push([start, closeIdx + count])
      i = closeIdx + count
    }
  }
  return ranges
}

function posInRanges(pos: number, ranges: Array<[number, number]>): boolean {
  return ranges.some(([s, e]) => pos >= s && pos < e)
}

// Applies a regex replacement only to the portions of a line that are outside inline code spans.
function replaceOutsideCodeSpans(
  line: string,
  codeRanges: Array<[number, number]>,
  pattern: RegExp,
  replacer: (match: string, ...args: string[]) => string,
): string {
  if (codeRanges.length === 0) return line.replace(pattern, replacer)
  const parts: string[] = []
  let last = 0
  for (const [start, end] of codeRanges) {
    parts.push(line.slice(last, start).replace(pattern, replacer))
    parts.push(line.slice(start, end))
    last = end
  }
  parts.push(line.slice(last).replace(pattern, replacer))
  return parts.join('')
}
