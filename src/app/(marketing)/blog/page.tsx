import Link from 'next/link'
import { getAllPosts, formatPostDate } from '@/lib/blog'
export const metadata = { title: 'Blog — TortugaIQ' }
export default function BlogPage() {
  const posts = getAllPosts()
  return (
    <main className="flex-1 bg-[#0b1924] text-white px-5 py-16">
      <div className="max-w-4xl mx-auto">
        <h1 className="font-serif text-6xl mb-12">Blog</h1>
        {!posts.length && <p>No posts yet.</p>}
        {posts.map((p) => (
          <Link
            key={p.slug}
            href={'/blog/' + p.slug}
            className="flex gap-6 justify-between items-center border-y border-slate-700 py-10 hover:text-[#65e5c3]"
          >
            <div>
              <div className="text-sm text-[#65e5c3]">
                {p.Component ? 'Interactive essay · ' : ''}
                {formatPostDate(p.date)}
              </div>
              <h2 className="font-serif text-4xl my-3">{p.title} ↗</h2>
              <p className="text-slate-300 max-w-md">{p.description}</p>
            </div>
            {p.slug === 'how-even-is-chopin' && (
              <svg
                aria-hidden
                className="hidden sm:block w-60"
                viewBox="0 0 240 140"
              >
                {Array.from({ length: 16 }, (_, i) => (
                  <g key={i}>
                    <path d={`M${i * 15} 0v140`} stroke="#284050" />
                    <rect
                      x={15 * i}
                      y={120 - 7 * i + 10 * (i % 4 === 0 ? 1 : 0)}
                      width={i % 4 === 0 ? 15 : 11}
                      height="6"
                      rx="2"
                      fill={i % 4 === 0 ? '#ffdb92' : '#65e5c3'}
                    />
                  </g>
                ))}
              </svg>
            )}
          </Link>
        ))}
      </div>
    </main>
  )
}
