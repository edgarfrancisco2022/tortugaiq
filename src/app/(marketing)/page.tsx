export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="text-4xl font-bold tracking-tight">TortugaIQ</h1>
      <p className="mt-3 text-gray-600">We’re updating the site.</p>
      <div className="mt-7 grid gap-3 text-gray-600">
        <p>
          Practice piano timing with{' '}
          <a href="/pianolab" className="font-semibold text-teal-700 underline underline-offset-4">PianoLab</a>.
        </p>
        <p>
          Track focus time with{' '}
          <a href="/dumbwatch" className="font-semibold text-teal-700 underline underline-offset-4">DumbWatch</a>.
        </p>
      </div>
    </main>
  )
}
