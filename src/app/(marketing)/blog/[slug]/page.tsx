import Link from 'next/link'
import { notFound } from 'next/navigation'
import BlogMarkdown from '@/components/ui/BlogMarkdown'
import { getPost, getAllPosts, formatPostDate } from '@/lib/blog'

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) return {}
  if (slug === 'how-even-is-chopin') {
    const title = `${post.title} — PianoLab`
    const image = {
      url: 'https://www.tortugaiq.com/pianolab-chopin.png',
      width: 1200,
      height: 630,
      alt: 'PianoLab MIDI grid showing four beats of Chopin’s Étude Op. 10 No. 1',
    }
    return {
      title: { absolute: title },
      description: post.description,
      openGraph: {
        type: 'article',
        siteName: 'PianoLab',
        url: `https://www.tortugaiq.com/blog/${slug}`,
        title,
        description: post.description,
        images: [image],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description: post.description,
        images: [image],
      },
    }
  }
  return { title: `${post.title} — TortugaIQ`, description: post.description }
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = getPost(slug)

  if (!post) notFound()

  if (post.Component) return <post.Component />
  return (
    <main className="max-w-3xl mx-auto px-6 py-16 flex-1 w-full">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 transition-colors mb-12"
        aria-label="Back to all blog posts"
      >
        ← Blog
      </Link>

      <article>
        <header className="mb-10">
          <time
            dateTime={post.date}
            className="text-sm text-gray-400 block mb-3"
          >
            {formatPostDate(post.date)}
          </time>
          <h1 className="text-3xl font-bold text-gray-900 leading-tight">
            {post.title}
          </h1>
        </header>

        <BlogMarkdown content={post.content} />
      </article>
    </main>
  )
}
