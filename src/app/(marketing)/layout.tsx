import Image from 'next/image'
import Link from 'next/link'
import Logo from '@/components/ui/Logo'

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-white text-gray-900">
      <nav aria-label="Site navigation" className="border-b border-gray-100">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="TortugaIQ home">
            <Logo />
          </Link>
          <a
            href="/pianolab"
            className="flex items-center gap-2 rounded-xl bg-slate-950 py-2 pl-2 pr-4 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Image src="/pianolab.svg" width={26} height={26} alt="" />
            PianoLab
          </a>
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
