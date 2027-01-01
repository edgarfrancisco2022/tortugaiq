import Image from 'next/image'
import Link from 'next/link'
const tools = [
  { name: 'PianoLab', href: '/pianolab', icon: '/pianolab.svg' },
  { name: 'DumbWatch', href: '/dumbwatch', icon: '/dumbwatch/icon.svg' },
]

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-white text-gray-900">
      <nav aria-label="Site navigation" className="bg-[#0b1924] text-white">
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center gap-y-2 px-4 py-3 sm:px-6">
          <Link href="/" aria-label="TortugaIQ home" className="flex items-center gap-1.5 sm:gap-2">
            <Image src="/icon.svg" width={34} height={34} alt="" className="size-7 sm:size-9" />
            <span className="font-bold tracking-tight sm:text-xl">
              Tortuga<span className="text-[#65e5c3]">IQ</span>
            </span>
          </Link>
          <Link href="/blog" className="ml-auto px-3 py-2 text-sm font-medium text-slate-200 hover:text-white sm:mr-3">
            Blog
          </Link>
          <div className="flex gap-2 text-sm font-semibold max-[500px]:w-full">
            {tools.map(({ name, href, icon }) => (
              <a
                key={href}
                href={href}
                className="flex h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 transition-colors hover:border-white/35 hover:bg-white/10 focus-visible:outline-offset-4 max-[500px]:flex-1"
              >
                <Image src={icon} width={22} height={22} alt="" />
                {name}
              </a>
            ))}
          </div>
        </div>
      </nav>
      {children}
      <footer className="border-t border-gray-100">
        <div className="mx-auto flex max-w-6xl justify-between px-6 py-5 text-sm text-gray-600">
          <span>© TortugaIQ</span>
          <Link href="/privacy" className="hover:underline">PianoLab privacy</Link>
        </div>
      </footer>
    </div>
  )
}
