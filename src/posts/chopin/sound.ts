import { useRef, useEffect, useState } from 'react'
export type Note = {
  time: number
  key: number
  velocity: number
  length: number
}
export function usePiano() {
  const ctx = useRef<AudioContext | null>(null),
    buffer = useRef<AudioBuffer | null>(null),
    token = useRef(0),
    bus = useRef<GainNode | null>(null)
  const [time, set] = useState(-1),
    [error, fail] = useState(false)
  function stop() {
    token.current++
    bus.current?.disconnect()
    set(-1)
  }
  useEffect(
    () => () => {
      token.current++
      void ctx.current?.close()
      ctx.current = null
    },
    [],
  )
  async function play(notes: Note[], end: number, speed: number) {
    if (time !== -1) {
      stop()
      return
    }
    const id = ++token.current
    set(-2)
    fail(false)
    try {
      const c = (ctx.current ??= new AudioContext())
      await c.resume()
      const piano = (buffer.current ??= await c.decodeAudioData(
        await (await fetch('/bright-piano.mp3')).arrayBuffer(),
      ))
      if (id !== token.current) return
      const gain = (bus.current = c.createGain())
      gain.connect(c.destination)
      const start =
        c.currentTime +
        0.09 -
        Math.min(0, ...notes.map((n) => n.time)) / (1000 * speed)
      let until = start + end / (1000 * speed)
      for (const n of notes) {
        const at = start + n.time / (1000 * speed),
          release = at + Math.min(3, n.length / (1000 * speed))
        const src = c.createBufferSource(),
          vol = c.createGain(),
          slot = Math.round((n.key - 21) / 3)
        src.buffer = piano
        src.playbackRate.value = 2 ** ((n.key - 21 - slot * 3) / 12)
        vol.gain.setValueAtTime(0.45 * (n.velocity / 127) ** 1.35, at)
        vol.gain.setTargetAtTime(0.00001, release, 0.045)
        src.connect(vol).connect(gain)
        src.start(at, slot * 7)
        src.stop(release + 0.23)
        until = Math.max(until, release + 0.23)
      }
      function frame() {
        if (id !== token.current) return
        if (c.currentTime >= until) {
          stop()
          return
        }
        set(Math.max(0, Math.min(end, (c.currentTime - start) * speed * 1000)))
        requestAnimationFrame(frame)
      }
      frame()
    } catch {
      if (id === token.current) {
        stop()
        fail(true)
      }
    }
  }
  return { play, stop, time, error }
}
