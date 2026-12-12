import Link from 'next/link'
import { getAllPosts, formatPostDate } from '@/lib/blog'

export const metadata = { title: 'Blog — TortugaIQ' }

export default function BlogPage() {
  const posts = getAllPosts()

  return (
    <main className="max-w-3xl mx-auto px-6 py-16 flex-1 w-full">
      <h1 className="text-3xl font-bold text-gray-900 mb-10">Blog</h1>

      {posts.length === 0 ? (
        <p className="text-gray-600 text-sm">No posts yet.</p>
      ) : (
        <ol className="space-y-10" aria-label="Blog posts">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`} className="group block">
                <time dateTime={post.date} className="text-sm text-gray-400 block mb-2">
                  {formatPostDate(post.date)}
                </time>
                <span className="text-xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors leading-snug">
                  {post.title}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </main>
  )
}
