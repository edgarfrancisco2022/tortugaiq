export const metadata = {
  title: 'PianoLab privacy policy | TortugaIQ',
  description: 'How PianoLab handles MIDI devices, recordings and imported files.',
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-12 leading-7 text-gray-700">
      <h1 className="mb-4 text-3xl font-bold tracking-tight text-gray-950">PianoLab privacy policy</h1>
      <p>
        PianoLab works without an account. It processes your performances and imported MIDI files
        in your browser and does not upload them to TortugaIQ.
      </p>
      <h2 className="mb-2 mt-7 text-lg font-semibold text-gray-950">Your keyboard</h2>
      <p>
        With your permission, PianoLab uses MIDI to identify connected devices, record notes,
        timing, velocity and pedal events, and play takes through your keyboard. It does not
        use your microphone. You can revoke MIDI access in your browser’s site settings.
      </p>
      <h2 className="mb-2 mt-7 text-lg font-semibold text-gray-950">Your takes</h2>
      <p>
        PianoLab automatically saves recordings and imported takes in this browser’s local
        storage. Anyone using the same browser profile can access them. Delete individual takes
        in PianoLab or clear this site’s data in your browser to remove them all. Files you
        imported from or exported to your device stay on your device.
      </p>
      <h2 className="mb-2 mt-7 text-lg font-semibold text-gray-950">Site hosting</h2>
      <p>
        When you load PianoLab, our hosting provider may log technical details such as your
        IP address and the pages requested to operate and secure the site.
      </p>
      <p className="mt-7">
        Questions? Email{' '}
        <a className="break-all text-teal-700 underline" href="mailto:edgarfrancisco2022@gmail.com">
          edgarfrancisco2022@gmail.com
        </a>.
      </p>
    </main>
  )
}
