export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="text-4xl font-bold tracking-tight">TortugaIQ</h1>
      <p className="mt-4 text-gray-600">
        I’m updating the site. You can still{' '}
        <a href="/pianolab" className="font-semibold text-teal-700 underline underline-offset-4">
          open PianoLab
        </a>{' '}
        to practice.
      </p>
    </main>
  )
}
