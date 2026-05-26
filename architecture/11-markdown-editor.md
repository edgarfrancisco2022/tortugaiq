# 11 — Markdown Editor Architecture

## Purpose

TortugaIQ's Markdown editor is the core writing surface for preserving concepts, MVKs, notes, references, examples, diagrams, formulas, and technical explanations.

The editor is not just a text field. It supports a full technical Markdown layer so users can save the intuition that made a concept click and recover that understanding later without rebuilding it from scratch.

---

## Design Principle

**Centralized rendering.** All Markdown rendering behavior is defined in two shared files:

| File | Responsibility |
|---|---|
| `src/lib/md-config.tsx` | Plugin configuration + React component overrides for `<pre>` and `<code>` |
| `src/lib/markdown-normalize.ts` | Preprocessing — normalizes AI-generated math delimiters at render time |

No Markdown plugin config or component overrides should be defined inside individual editor components. If a new plugin or rendering behavior is needed, it goes in `md-config.tsx`.

---

## Rendering Pipeline

```
Raw Markdown stored in database
  │
  ▼
normalizeMarkdownForPreview()       ← src/lib/markdown-normalize.ts
  │  Converts \(...\) → $...$
  │  Converts \[...\] → $$...$$
  │  Skips fenced code blocks
  │
  ▼
ReactMarkdown
  │
  ├── Remark plugins (src/lib/md-config.tsx → MD_PLUGINS.remark)
  │     remarkGfm          — tables, task lists, strikethrough, autolinks, footnotes
  │     remarkMath         — $...$ and $$...$$ math syntax
  │     remarkDirective    — :::type ... ::: callout syntax
  │     remarkMark         — ==highlight== syntax
  │     remarkCallouts     — maps containerDirective nodes to tq-callout divs
  │
  ├── Rehype plugins (src/lib/md-config.tsx → MD_PLUGINS.rehype)
  │     rehypeKatex        — renders math AST nodes to KaTeX HTML
  │
  └── Custom React components (src/lib/md-config.tsx → mdComponents)
        pre    — transparent passthrough; code component owns block rendering
        code   — dispatches to MermaidDiagram, MarkdownPre+CodeBlock, or <code>
```

---

## Supported Capabilities

| Capability | Syntax | Implementation |
|---|---|---|
| Standard Markdown | `# heading`, `**bold**`, `*italic*`, `> quote`, `---` | react-markdown built-in |
| GFM Tables | `\| A \| B \|` | remark-gfm |
| GFM Task Lists | `- [x] done` | remark-gfm |
| GFM Strikethrough | `~~old~~` | remark-gfm |
| GFM Autolinks | `https://example.com` | remark-gfm |
| GFM Footnotes | `[^1]` / `[^1]: text` | remark-gfm |
| Inline Math | `$P(A)$` | remark-math + rehype-katex |
| Block Math | `$$...$$` | remark-math + rehype-katex |
| AI/LaTeX inline math | `\(P(A)\)` | markdown-normalize.ts |
| AI/LaTeX block math | `\[...\]` | markdown-normalize.ts |
| Highlight | `==text==` | remarkMark (custom plugin) |
| Mermaid diagrams | ` ```mermaid ` | mdComponents.code + MermaidDiagram |
| Syntax-highlighted code | ` ```ts `, ` ```python `, etc. | mdComponents.code + MarkdownPre + CodeBlock |
| Copy button on code | automatic on all fenced blocks | MarkdownPre |
| Callouts | `:::intuition`, `:::warning`, etc. | remarkDirective + remarkCallouts + CSS |

---

## Plugin Reference

### `MD_PLUGINS` (src/lib/md-config.tsx)

```typescript
export const MD_PLUGINS = {
  remark: [remarkGfm, remarkMath, remarkDirective, remarkMark, remarkCallouts],
  rehype: [rehypeKatex],
}
```

Every `ReactMarkdown` instance in the app should use this exact plugin set:

```tsx
<ReactMarkdown
  remarkPlugins={MD_PLUGINS.remark}
  rehypePlugins={MD_PLUGINS.rehype}
  components={mdComponents}
>
  {normalizeMarkdownForPreview(content)}
</ReactMarkdown>
```

### `mdComponents` (src/lib/md-config.tsx)

**`pre` component** — transparent passthrough. Returns `<>{children}</>` so the `code` component has full control over block rendering. This prevents a `<pre><pre>` nesting issue that arises when `react-syntax-highlighter`'s `<pre>` output is wrapped inside another `<pre>`.

**`code` component** — dispatches based on `className`:

| Case | Condition | Output |
|---|---|---|
| Mermaid | `className.includes('language-mermaid')` | `<MermaidDiagram>` |
| Fenced code block | `className` matches `language-*` | `<MarkdownPre>` + `<CodeBlock>` |
| Inline code | no `className` | plain `<code>` |

---

## Markdown Surfaces

| Surface | Component | Used In |
|---|---|---|
| Full editor | `MarkdownEditor.tsx` | ConceptView (MVK, Notes, References), FocusMode |
| Compact editor | `InlineEditor.tsx` | MvkDrawer |
| Help reference | `MarkdownHelpPanel.tsx` | Opened from any editor toolbar |

All three surfaces use `MD_PLUGINS`, `mdComponents`, and `normalizeMarkdownForPreview`.

---

## Normalization Layer

File: `src/lib/markdown-normalize.ts`

### What it does

Converts AI-generated and LaTeX-style math delimiters to the dollar-sign style expected by `remark-math`:

- `\(P(A)\)` → `$P(A)$`
- `\[P(A) = ...\]` → `$$\nP(A) = ...\n$$`

This lets users paste notes from AI tools (which commonly emit `\(...\)` and `\[...\]`) without having to reformat them.

### What it does NOT do

- Mutate the raw content stored in the database — normalization is render-time only
- Modify content inside fenced code blocks — fence boundaries are detected and skipped

### Product rule

> TortugaIQ recommends `$...$` for inline math and `$$...$$` for block math, but also accepts `\(...\)` and `\[...\]` when pasted from AI-generated notes.

---

## Code Block Components

### `CodeBlock.tsx` (src/components/ui/CodeBlock.tsx)

Renders syntax-highlighted code using `react-syntax-highlighter` with the Prism engine and `oneLight` theme.

Lazy-loaded via `next/dynamic` in `md-config.tsx` (`ssr: false`) to keep the initial bundle small.

Supported languages include: `ts`, `tsx`, `js`, `jsx`, `python`, `java`, `sql`, `bash`, `json`, `yaml`, `dockerfile`, `markdown`, and all other Prism-supported languages.

### `MarkdownPre.tsx` (src/components/ui/MarkdownPre.tsx)

Container for every fenced code block. Receives `language` and `code` as props (the raw code string from the `code` component, not extracted from a React tree). Renders:

1. A header bar with the language label and a **Copy** button
2. `<CodeBlock>` for the syntax-highlighted code

The copy button writes the raw code string directly to the clipboard.

---

## Callout Syntax

Callouts are written as container directives (via `remark-directive`):

```markdown
:::intuition
A probability law is a budget of 1 distributed among all possible outcomes.
:::

:::warning
Do not confuse probability density with probability.
:::
```

Supported types and their visual style:

| Type | Label | Border / Background |
|---|---|---|
| `note` | NOTE | Blue |
| `tip` | TIP | Green |
| `warning` | WARNING | Yellow |
| `danger` | DANGER | Red |
| `intuition` | INTUITION | Purple |
| `example` | EXAMPLE | Cyan |

CSS lives in `src/app/globals.css` under the `.tq-callout` and `.tq-callout-{type}` rules.

---

## CSS Architecture

Markdown previews use two class systems that work together:

| Class | Purpose |
|---|---|
| `prose prose-sm prose-neutral max-w-none` | Base typography (headings, paragraphs, lists, blockquotes, tables, inline code) via `@tailwindcss/typography` |
| `tq-markdown` | Additional layer: callout styles, KaTeX display overflow, code block container styles |

Both classes must be present on every markdown preview wrapper. Example from `MarkdownEditor.tsx`:

```tsx
<div className="p-4 prose prose-sm prose-neutral max-w-none overflow-x-auto tq-markdown">
  <ReactMarkdown ...>{normalizeMarkdownForPreview(content)}</ReactMarkdown>
</div>
```

Code block containers (`MarkdownPre`) use `not-prose` to opt out of typography styles.

---

## Editor Modes (Update 2)

`MarkdownEditor` supports three view modes, toggled by icon buttons in the toolbar:

| Mode | Icon | Description |
|---|---|---|
| Write | PenLine | Markdown textarea only — fast keyboard input |
| Preview | Eye | Rendered output only — read math, diagrams, callouts |
| Split | Columns2 | Textarea on the left, rendered preview on the right |

`InlineEditor` (MVK drawer) supports only Write and Preview — split view does not fit a compact drawer.

Icons come from `lucide-react`, which is already installed.

---

## Copy Markdown Button (Update 4)

Both editors expose a **Copy** icon button that writes the raw markdown source to the clipboard.

### Behavior

| Editor | Where it appears | What it copies |
|---|---|---|
| `MarkdownEditor` | View mode toolbar (next to Edit) | Saved `content` |
| `MarkdownEditor` | Edit mode toolbar (between fullscreen and Markdown Help) | Current `draft` |
| `InlineEditor` | Edit mode toolbar only | Current `draft` |

The button uses a `Copy` icon (14px in `MarkdownEditor`, 13px in `InlineEditor`) from `lucide-react`. On click, it switches to a `Check` icon in `text-emerald-500` for 1500ms, then reverts — confirming the copy without a toast or modal.

### Implementation

**State:** `copied: boolean` — local to each editor component; `useState(false)`.

**Handler (`MarkdownEditor`):** `handleCopy(text: string)` — `async` function; calls `navigator.clipboard.writeText(text)`, sets `copied = true`, schedules `setCopied(false)` via `setTimeout(..., 1500)`. Accepts `text` as a parameter so the same function serves both view mode (passes `content`) and edit mode (passes `draft`).

**Handler (`InlineEditor`):** `handleCopy()` — same pattern; always copies `draft` (edit-mode only).

**Icon toggle:** `{copied ? <Check .../> : <Copy .../>}` — no extra wrapper; the button element stays mounted throughout.

---

## Fullscreen Mode (Update 3)

`MarkdownEditor` supports a fullscreen writing mode that expands the editor to cover the entire viewport, including the Sidebar and StudySessionBar.

### Behavior

- A `Maximize2` icon button appears in the editor toolbar (between "Markdown Help" and the Cancel/Save group), visible only while editing.
- Clicking it switches the editor to a `fixed inset-0 z-50` overlay, covering all other UI (`z-50` beats the StudySessionBar at `z-30`).
- The toolbar remains pinned at the top (`shrink-0`). The content area expands to fill the remaining viewport height.
- Pressing `Escape` or clicking the `Minimize2` button exits fullscreen and returns to the inline editor.
- Saving or cancelling also exits fullscreen.

### Implementation

**State:** `isFullscreen: boolean` — internal to `MarkdownEditor`. No new props.

**Escape key:** A `useEffect` attaches a capture-phase `keydown` listener while `isFullscreen` is true. Uses the capture phase (`addEventListener(..., true)`) to intercept `Escape` before ConceptView's document-level handlers fire. Calls `e.stopPropagation()`.

**Outer wrapper class:**
- Normal: `bg-white border border-gray-200 rounded-xl overflow-hidden`
- Fullscreen: `fixed inset-0 z-50 bg-white flex flex-col`

**Content area heights in fullscreen:**

| Mode | Normal | Fullscreen |
|---|---|---|
| Split container | `sm:h-[22rem]` | `flex-1 min-h-0` |
| Split halves | `h-[22rem] sm:h-full` | `h-1/2 sm:h-full` |
| Code (textarea) | `rows={14}` | `flex-1 min-h-0` (CSS overrides rows) |
| Preview | `min-h-[80px]` | `flex-1 overflow-y-auto` |

**`InlineEditor` is unaffected** — fullscreen is only on the full `MarkdownEditor`.

### Scroll Synchronization

When switching between modes, the incoming pane opens at the same relative scroll position as the outgoing pane. In Split mode, scrolling either pane synchronizes the other in real time.

**Implementation:**
- `scrollRatioRef` — stores the current scroll position as a ratio (0.0–1.0) of `scrollTop / (scrollHeight - clientHeight)`
- `isSyncingRef` — set to `true` while a programmatic scroll is in flight; prevents sync feedback loops; cleared in the next `requestAnimationFrame`
- `handleTextareaScroll` / `handlePreviewScroll` — update `scrollRatioRef`; in Split mode, additionally apply it to the other pane
- `useEffect` on `viewMode` — applies the stored ratio to the newly visible pane via `setTimeout(..., 0)` (one event-loop tick ensures the DOM has its final `scrollHeight` before the scroll is set)

**Edge cases:**
- Content shorter than viewport: `scrollHeight - clientHeight ≤ 0`; ratio helper returns 0 and `applyScrollRatio` is a no-op
- Lazy-loaded content (Mermaid, CodeBlock): the one-tick delay handles most cases; position may be slightly off for very tall lazy blocks — acceptable trade-off
- Entering edit mode: `scrollRatioRef` is reset to 0 in `startEdit()` so each session begins at the top

---

## Table of Contents (Update 2)

Write `[toc]` anywhere in a note to insert an auto-generated table of contents:

```markdown
[toc]

## Definition

## Intuition

## Example
```

`[toc]` is replaced at render time (never stored) with a markdown list of links to h1–h3 headings. If fewer than 2 headings are found, `[toc]` is silently removed.

### Implementation files

**`src/lib/markdown-toc.ts`** exports:
- `slugifyHeading(text)` — converts heading text to a URL-safe anchor slug
- `extractHeadings(markdown)` — extracts h1–h3 headings from raw markdown; skips fenced code blocks; handles duplicate slugs with `-2`, `-3` suffixes
- `replaceToc(markdown)` — replaces `[toc]` with the generated TOC list; returns input unchanged if `[toc]` is absent

**`remarkHeadingIds`** (in `md-config.tsx`) — a remark plugin that adds `id` attributes to h1–h3 heading nodes in the MDAST before React renders them. Uses the same `slugifyHeading` function and the same duplicate-counting logic as `extractHeadings`, so TOC links always resolve to the correct headings.

**Critical invariant:** `slugifyHeading` and the duplicate-counting logic must stay in sync between `markdown-toc.ts` (`extractHeadings`) and `md-config.tsx` (`remarkHeadingIds`). If one changes, the other must change too.

`replaceToc` is applied everywhere markdown is rendered:
```ts
{replaceToc(normalizeMarkdownForPreview(value))}
```

---

## Code Block Metadata (Update 2)

Fenced code blocks accept optional metadata in the info string:

````markdown
```ts title="concept.ts" showLineNumbers wrap
type Concept = { title: string; mvk: string }
```
````

Supported attributes:

| Attribute | Effect |
|---|---|
| `title="filename.ts"` | Shows filename in the header instead of the language label |
| `showLineNumbers` or `lineNumbers` | Enables line numbers (via `react-syntax-highlighter`) |
| `wrap` | Wraps long lines instead of horizontal scrolling |

### Implementation

**`remarkCodeMeta`** (in `md-config.tsx`) — a remark plugin that reads `node.meta` from fenced code MDAST nodes and attaches it to `node.data.hProperties.dataMeta`. Uses a simple recursive AST walk; no `unist-util-visit` import needed.

**`parseCodeMeta(meta)`** (in `md-config.tsx`) — parses the meta string into `{ title?, showLineNumbers, wrap }`.

**`code` component** (in `mdComponents`) — reads `node?.properties?.dataMeta`, calls `parseCodeMeta`, and forwards the result to `MarkdownPre`.

**`MarkdownPre.tsx`** — accepts `title?`, `showLineNumbers?`, `wrap?`. Shows `title` in the header when provided (falls back to language label). Passes `showLineNumbers` and `wrapLongLines` to `CodeBlock`.

**`CodeBlock.tsx`** — accepts `showLineNumbers?` and `wrapLongLines?`, forwarded directly to `react-syntax-highlighter`.

---

## Deferred Features

| Feature | Reason |
|---|---|
| Superscript / subscript (`^` / `~`) | Risk of conflicting with `~~strikethrough~~` and `^` in LaTeX math; LaTeX already handles `$21^{st}$` and `$H_2O$` |
| Book Mode | Not a markdown rendering feature — requires concept selection, ordering, and connective writing; design separately |

---

## Acceptance Criteria (Complete — Updates 1 + 2)

- `$...$` inline math renders
- `$$...$$` block math renders
- `\(...\)` inline math renders (normalized to `$...$`)
- `\[...\]` block math renders (normalized to `$$...$$`)
- Multi-line `\[...\]` blocks normalize correctly
- Mermaid diagrams render
- GFM tables render with polished styling
- GFM task lists render
- GFM strikethrough renders
- GFM footnotes render
- Code blocks are syntax-highlighted
- Code blocks have a language label and copy button
- All six callout types render with correct colors
- `==highlight==` renders
- Block math does not overflow the layout
- No nested `<pre><pre>` in the rendered HTML
- Write / Preview / Split modes toggle correctly
- Switching modes preserves scroll position
- Split mode bi-directionally syncs scroll
- `[toc]` renders a linked table of contents
- TOC links scroll to the correct headings
- `title="filename"` shows filename in code block header
- `showLineNumbers` / `lineNumbers` shows line numbers
- `wrap` wraps long lines; default behavior is horizontal scroll
- All markdown behavior is centralized in `md-config.tsx`, `markdown-normalize.ts`, and `markdown-toc.ts`
- Copy button in `MarkdownEditor` view mode copies saved content to clipboard
- Copy button in `MarkdownEditor` edit mode copies current draft to clipboard
- Copy button in `InlineEditor` edit mode copies current draft to clipboard
- Copy icon flashes a `Check` (emerald) for 1500ms then reverts — no toast or modal
