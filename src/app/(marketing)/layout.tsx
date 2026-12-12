import Image from 'next/image'
import Link from 'next/link'
import { NotebookPen } from 'lucide-react'

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-white text-gray-900">
      <nav aria-label="Site navigation" className="bg-[#0b1924] text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-2 min-[380px]:px-4 sm:px-6">
          <Link href="/" aria-label="TortugaIQ home" className="flex items-center gap-1.5 sm:gap-2">
            <Image src="/icon.svg" width={34} height={34} alt="" className="size-7 sm:size-9" />
            <span className="font-bold tracking-tight sm:text-xl">
              Tortuga<span className="text-[#65e5c3]">IQ</span>
            </span>
          </Link>
          <div className="flex gap-1.5 text-sm font-semibold sm:gap-3">
            <Link
              href="/blog"
              className="flex h-10 items-center gap-2 rounded-xl border border-[#36545d] px-2.5 hover:border-[#65e5c3] hover:bg-white/5 sm:px-4"
            >
              <NotebookPen aria-hidden="true" className="hidden size-4 text-[#65e5c3] min-[380px]:block" />
              Blog
            </Link>
            <a
              href="/pianolab"
              className="flex h-10 items-center gap-1.5 rounded-xl bg-[#65e5c3] px-2 text-[#0b2430] hover:brightness-110 sm:pr-4"
            >
              <Image src="/pianolab.svg" width={26} height={26} alt="" />
              PianoLab
            </a>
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
