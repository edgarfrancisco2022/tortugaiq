'use client'
import Link from 'next/link'
import { useState } from 'react'
import takes from './takes.json'
import { usePiano } from './sound'
import s from './study.module.css'

const gold = '#ffda92',
  mint = '#65e5c3'
const seq = (n: number) => Array.from({ length: n }, (_, i) => i)
const fixed = (n: number) => n.toFixed(1)
const mean = (a: number[]) => a.reduce((v, x) => v + x, 0) / a.length
function gaps(t: number[]) {
  return t.slice(1).map((x, i) => x - t[i])
}
function stats(g: number[]) {
  const m = mean(g),
    ms = mean(g.map((v) => Math.abs(v - m)))
  return { m, ms, pct: (ms * 100) / m }
}
function Spacing({ values }: { values: number[] }) {
  const { m, ms, pct } = stats(values)
  return (
    <>
      <div className={s.spacing}>
        {values.map((x, i) => (
          <div key={i} style={{ width: (x * 25) / m + '%' }}>
            <b>{fixed(x)}</b>
            <small>
              {x - m >= 0.05 ? '+' : ''}
              {fixed(Math.abs(x - m) < 0.05 ? 0 : x - m)}
            </small>
          </div>
        ))}
      </div>
      <div className={s.row}>
        <small>
          Equal gap <b>{fixed(m)} ms</b>
        </small>
        <small>
          Mean deviation{' '}
          <b>
            {fixed(ms)} ms · {fixed(pct)}%
          </b>
        </small>
      </div>
    </>
  )
}
function Workshop() {
  const [offset, set] = useState(20),
    [duration, change] = useState(100)
  const a = [duration + offset, duration - offset, duration, duration]
  return (
    <figure>
      <h3>Move the second attack</h3>
      <p>
        Each segment is one gap in milliseconds. The signed number underneath
        shows how much longer or shorter it is than an equal gap.
      </p>
      <Spacing values={a} />
      <label>
        Second attack ·{' '}
        {offset === 0
          ? 'on time'
          : Math.abs(offset) + ' ms ' + (offset > 0 ? 'late' : 'early')}
        <input
          type="range"
          min="-40"
          max="40"
          value={offset}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <div className={s.row}>
        {[80, 100, 250, 1000].map((d) => (
          <button
            key={d}
            aria-pressed={d === duration}
            onClick={() => change(d)}
          >
            {d} ms
          </button>
        ))}
      </div>
      <p>
        Hold the shift at {Math.abs(offset)} ms and try another gap length. One
        delayed attack stretches the gap before it and shrinks the next one. The
        absolute differences add up to {Math.abs(offset) * 2} ms. Divide by four
        to get <b>{Math.abs(offset) / 2} ms</b>. Divide again by {duration} ms
        and multiply by 100 to get <b>{fixed(stats(a).pct)}%</b>.
      </p>
    </figure>
  )
}
export default function Chopin() {
  const [id, pick] = useState('W1'),
    [part, choose] = useState(0),
    [speed, rate] = useState(0.5),
    [even, quantize] = useState(false),
    [beat, focus] = useState(0),
    [unit, metric] = useState<'ms' | 'pct'>('pct')
  const [follow, setFollow] = useState(false)
  const player = usePiano()
  const [solo, setSolo] = useState(false)
  const [expanded, expand] = useState(false)
  const take = takes.find((t) => t.id === id)!,
    clip = take.clips[part],
    water = id.startsWith('W')
  const original = clip.times
  const localGrid = original.map((x, i) => {
    const j = i - (i % 4)
    return i === 16
      ? x
      : original[j] + ((original[j + 4] - original[j]) * (i % 4)) / 4
  })
  const times = even ? localGrid : original
  const end = times[16],
    notes = clip.notes.map(([i, delay, key, velocity, length]) => ({
      time: times[i] + delay,
      key,
      velocity,
      length,
      i,
    }))
  const top = Math.max(...notes.map((n) => n.key)),
    bottom = Math.min(...notes.map((n) => n.key))
  const pos = (t: number) => 3 + (93 * t) / end
  const playing = player.time !== -1
  function select(key: string) {
    player.stop()
    pick(key)
  }
  const chosen = times.slice(4 * beat, 4 * beat + 5)
  const cursor = player.time + (solo ? chosen[0] : 0)
  function listen(one: boolean) {
    if (playing) {
      player.stop()
      return
    }
    setSolo(one)
    if (!one) return player.play(notes, end, speed)
    const selection = notes
      .filter((n) => n.i >= beat * 4 && n.i <= beat * 4 + 4)
      .map((n) => ({ ...n, time: n.time - chosen[0] }))
    return player.play(selection, chosen[4] - chosen[0], speed)
  }
  return (
    <main className={s.page}>
      <article>
        <header>
          <Link href="/blog">← Blog</Link>　 /　 PIANOLAB　 ·　 01
        </header>
        <h1>
          How even is <em>even?</em>
        </h1>
        <p className={s.lead}>
          At twelve notes a second, Chopin can sound almost perfectly even. What
          changes if we make the spacing exact?
        </p>
        <figure id="listen">
          <div className={s.row}>
            <select
              aria-label="Étude"
              value={water ? 'W' : 'T'}
              onChange={(e) => select(e.target.value + '1')}
            >
              <option value="W">Op. 10 № 1 · Waterfall</option>
              <option value="T">Op. 10 № 4 · Torrent</option>
            </select>
            <select
              aria-label="Performance"
              value={id}
              onChange={(e) => select(e.target.value)}
            >
              {takes
                .filter((t) => t.id[0] === id[0])
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id} · {t.year} · {fixed(t.bpm)} BPM
                  </option>
                ))}
            </select>
            <select
              aria-label="Excerpt"
              value={part}
              onChange={(e) => {
                player.stop()
                choose(+e.target.value)
              }}
            >
              {['Opening', 'Middle', 'Closing'].map((v, i) => (
                <option key={v} value={i}>
                  {v} · beat {take.clips[i].start}
                </option>
              ))}
            </select>
          </div>
          <dl className={s.tempos} aria-live="polite">
            <div>
              <dt>Performance average</dt>
              <dd>{fixed(take.bpm)} BPM</dd>
            </div>
            <div>
              <dt>Original excerpt</dt>
              <dd>{fixed(240000 / end)} BPM</dd>
            </div>
            {speed !== 1 && (
              <div>
                <dt>Current playback</dt>
                <dd>{fixed((240000 * speed) / end)} BPM</dd>
              </div>
            )}
          </dl>
          <div className={s.row} role="group" aria-label="Visual grid">
            <small>Grid</small>
            <button aria-pressed={!follow} onClick={() => setFollow(false)}>
              Steady pulse
            </button>
            <button aria-pressed={follow} onClick={() => setFollow(true)}>
              Follow beats
            </button>
          </div>
          <div
            className={s.roll}
            role="img"
            aria-label={`Higher notes appear higher. Bar width shows key duration. Grid follows ${follow ? 'recorded beat starts' : 'a constant pulse across the excerpt'}.`}
          >
            {seq(17).map((i) => (
              <i
                key={i}
                style={{
                  left: pos(follow ? localGrid[i] : (end * i) / 16) + '%',
                  opacity: i % 4 ? 0.2 : 0.75,
                }}
              />
            ))}
            {notes.map((n, k) => (
              <span
                key={k}
                style={{
                  left: pos(n.time) + '%',
                  top: 5 + (87 * (top - n.key)) / (top - bottom) + '%',
                  width: (93 * n.length) / end + '%',
                  background:
                    player.time >= 0 &&
                    cursor >= n.time &&
                    cursor < n.time + n.length
                      ? 'white'
                      : n.i % 4
                        ? mint
                        : gold,
                }}
              />
            ))}
            {expanded && (
              <div
                style={{
                  position: 'absolute',
                  insetBlock: 0,
                  left: pos(chosen[0]) + '%',
                  width: pos(chosen[4]) - pos(chosen[0]) + '%',
                  background: '#ffda9217',
                }}
              />
            )}
            {player.time >= 0 && (
              <i
                style={{
                  left: pos(cursor) + '%',
                  background: 'white',
                  width: 2,
                }}
              />
            )}
          </div>
          <div className={s.row}>
            <button className={s.play} onClick={() => listen(false)}>
              {playing
                ? player.time === -2
                  ? '■ Cancel'
                  : '■ Stop'
                : '▶︎ Play'}
            </button>
            {['Performed', 'Equal gaps'].map((m, i) => (
              <button
                key={m}
                aria-pressed={even === !!i}
                onClick={() => {
                  player.stop()
                  quantize(!!i)
                }}
              >
                {m}
              </button>
            ))}
            <select
              aria-label="Playback speed"
              value={speed}
              onChange={(e) => {
                player.stop()
                rate(+e.target.value)
              }}
            >
              {[0.2, 0.3, 0.5, 0.75, 1, 1.25].map((v) => (
                <option key={v} value={v}>
                  {v}×
                </option>
              ))}
            </select>
          </div>
          {player.error && (
            <p role="alert">
              Couldn’t load the piano. Check your connection and try again.
            </p>
          )}
          <p>
            {follow
              ? 'The bold lines follow the pianist’s beat starts. Longer beats take up more space.'
              : 'Each excerpt gets its own grid. We divide the time the pianist took to play these four beats into four equal spaces. Gold notes can fall on either side of the lines.'}
          </p>
          <details>
            <summary>Why are the tempos different?</summary>
            <p>
              BPM means beats per minute. At 1×, {id} averaged {fixed(take.bpm)}{' '}
              BPM across the {take.beats} beats we measured throughout the
              piece. The pianist took {(end / 1000).toFixed(2)} seconds for
              these four beats, averaging {fixed(240000 / end)} BPM.
            </p>
            <p>
              At {speed}× you hear this excerpt at an average of{' '}
              {fixed((240000 * speed) / end)} BPM. The grid always spans four
              beats. Switching grids leaves the sound unchanged.
            </p>
          </details>
          <p>
            Gold bars mark notes on the beat. Higher bars mean higher pitches.
            Width shows key duration. “Performed” uses the recorded timing.
            “Equal gaps” evens out the notes within each beat while keeping the
            pianist’s changes of pace.
          </p>
          <details onToggle={(e) => expand(e.currentTarget.open)}>
            <summary>Inspect the four beats</summary>
            <p>Recorded beat lengths in order</p>
            <div className={s.row}>
              {seq(4).map((i) => (
                <small key={i}>
                  {i + 1} · {fixed(original[i * 4 + 4] - original[i * 4])} ms
                </small>
              ))}
            </div>
            <div className={s.row}>
              {seq(4).map((i) => (
                <button
                  key={i}
                  aria-pressed={i === beat}
                  onClick={() => {
                    player.stop()
                    focus(i)
                  }}
                >
                  Beat {i + 1}
                </button>
              ))}
            </div>
            <Spacing values={gaps(chosen)} />
            <button onClick={() => listen(true)}>
              {playing ? 'Stop playback' : 'Hear beat ' + (beat + 1) + ' alone'}
            </button>
            <p>
              Each bar shows how much time passes before the next note or
              chord begins. A wider bar means a longer wait.
            </p>
            <p>
              “Equal gaps” keeps the beginning and end of each beat where the
              pianist played them. Imagine a beat lasting 400 milliseconds.
              The first note stays in place, and the next three start 100, 200
              and 300 milliseconds after it. If the pianist slows down on the
              next beat, the four gaps get longer together.
            </p>
            <p>
              When a chord moves, all its notes move together. If the pianist
              struck the top note slightly before the others, you’ll still hear
              it first. We also keep how long the pianist held each key and how
              hard they struck it. Both versions use a sampled
              piano and omit the sustain pedal.
            </p>
          </details>
        </figure>
        <p>
          These are four-beat excerpts reconstructed from MIDI, a record of
          which keys went down, when they came up and how fast they were struck.
          Switch performances to hear the same music played by another
          competitor. W and T are labels for recordings.
        </p>
        <h2>01　Five starts, four spaces</h2>
        <p>
          Tap your foot along with the music. Each tap marks a <b>beat</b>. In
          the passages we chose, four short notes fit between one tap and the
          next. Musicians call each of these a sixteenth note because sixteen
          fit into a four-beat measure.
        </p>
        <figure>
          <svg
            viewBox="0 0 360 108"
            role="img"
            aria-label="Five attacks at 0, 90, 165, 245 and 340 ms enclose four intervals"
          >
            {[0, 90, 165, 245, 340].map((x, i) => (
              <g key={x} transform={`translate(${10 + x},0)`}>
                <path d="M0 33V78" stroke="#718796" />
                <circle cy="44" r="5" fill={i % 4 ? mint : gold} />
                <text
                  y="21"
                  textAnchor={i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}
                >
                  {['Tap', '2', '3', '4', 'Next tap'][i]}
                </text>
                {i < 4 && (
                  <g>
                    <path
                      d={`M3 67h${[90, 75, 80, 95][i] - 6}`}
                      stroke={mint}
                    />
                    <text
                      y="94"
                      x={[90, 75, 80, 95][i] / 2}
                      textAnchor="middle"
                    >
                      {[90, 75, 80, 95][i]} ms
                    </text>
                  </g>
                )}
              </g>
            ))}
          </svg>
          <small>
            One beat lasts 340 milliseconds. One millisecond (ms) is a
            thousandth of a second.
          </small>
        </figure>
        <p>
          An <b>attack</b> is the moment a note starts. Here an <b>interval</b>{' '}
          means the elapsed time between two attacks. We need the next tap to
          measure the fourth interval. The key can stay down across that tap
          without changing the gap.
        </p>
        <p>
          Equal spacing in this example would give four gaps of 85 ms. The
          distances from 85 are 5, 10, 5 and 10 ms. Their average is{' '}
          <b>7.5 ms</b>, or <b>8.8%</b> of the equal gap. We count distances in
          either direction so early and late deviations can’t cancel.
        </p>
        <Workshop />
        <h2>02　What counts as even?</h2>
        <p>
          Imagine starting every note 30 ms behind a metronome. You can be
          perfectly <b>even</b> while missing every click. Accuracy asks how
          close you came to a target. Precision asks how consistently you can
          repeat it. These recordings give us no external click or repeated
          trials at a prescribed speed. We can measure spacing directly.
        </p>
        <figure>
          {['Fixed click', 'Late together', 'Unequal gaps', 'Slowing down'].map(
            (label, i) => (
              <div className={s.strip} key={label}>
                <small>{label}</small>
                <div>
                  {seq(9).map((j) => (
                    <i key={j} style={{ left: 10 * j + '%' }} />
                  ))}
                  {seq(9).map((j) => (
                    <b
                      key={j}
                      style={{
                        left:
                          10 * j +
                          [0, 4, j % 2 ? -3 : 0, Math.max(0, j - 4) * 3][i] +
                          '%',
                        background: j % 4 ? mint : gold,
                      }}
                    />
                  ))}
                </div>
              </div>
            ),
          )}
          <p>
            In the last row the second beat is slower, yet each group of four is
            evenly divided. A single speed for the whole piece would count that
            slowdown against the pianist.
          </p>
        </figure>
        <p>
          We let each beat set its own pace. We matched written pitches to key
          presses throughout eight performances of Chopin’s Op. 10 No. 1 and
          nine of No. 4 from the International Piano-e-Competition. We kept
          beats with five ordered, matched starts and four written
          sixteenth-note gaps.
        </p>
        <figure>
          <h3>Where the numbers come from</h3>
          {['Waterfall', 'Torrent'].map((name, i) => (
            <div key={name} className={s.track}>
              <small>
                {name} · {i ? 9 : 8} recordings ·{' '}
                {i ? '2,552 / 2,655' : '2,352 / 2,480'} eligible beats matched
              </small>
              <div>
                <b
                  style={{ width: (i ? 2552 / 2655 : 2352 / 2480) * 100 + '%' }}
                />
              </div>
            </div>
          ))}
          <p>
            4,904 beats × 4 gaps = <b>19,616 intervals</b>. The dark ends show
            unmatched beats. Missing or ambiguous notes may make a difficult
            passage less likely to enter the sample.
          </p>
        </figure>
        <p>
          We average the four distances in each beat, then average those beat
          scores within a performance. Finally we sort the performance averages
          and take their middle value, the <b>median</b>. With eight values we
          average the middle two. Each recording gets one vote.
        </p>
        <h2>03　About thirteen milliseconds</h2>
        <div className={s.pair}>
          {['Waterfall', 'Torrent'].map((title, i) => (
            <div key={title}>
              <small>
                {title} · {8 + i} takes
              </small>
              <strong>{i ? '12.67' : '12.71'} ms</strong>
              <b>{i ? '14.40' : '14.48'}%</b>
            </div>
          ))}
        </div>
        <p>
          Both pieces gave nearly the same answer. Both also had a typical gap
          close to 89 ms. These are medians of performance averages. Individual
          beats vary considerably. In a typical recording, roughly one beat in
          ten reached about 24% deviation or more.
        </p>
        <details>
          <summary>How much does our choice of ruler matter?</summary>
          <p>
            Using a single pace across eligible gaps gave 17.63% and 15.24%. On
            complete four-beat groups, a shared pace gave 16.61% and 14.49%.
            Resetting at each beat on those same groups gave 14.31% and 13.82%.
          </p>
          <p>
            Allowing for a smooth change in speed estimated from neighboring
            beats gave 14.21% and 14.22%. On those beats the unadjusted figures
            were 14.34% and 14.40%. Following only continuous upper-staff
            passages gave 12.90% and 12.71%. That also changes which music we
            measure.
          </p>
        </details>
        <h2>04　Does speed cost control?</h2>
        <p>
          Tempo describes how fast the beat moves. At 180 beats per minute
          (BPM), one beat lasts a third of a second. Divide by four and each gap
          gets just 83 ms. A 10 ms difference takes up 12% of that gap, but only
          1% of a one-second gap.
        </p>
        <figure>
          <div className={s.row}>
            <h3>One mark per performance</h3>
            <button aria-pressed={unit === 'pct'} onClick={() => metric('pct')}>
              %
            </button>
            <button aria-pressed={unit === 'ms'} onClick={() => metric('ms')}>
              ms
            </button>
          </div>
          <p>
            Higher means less even. Farther right means faster. Select a mark or
            use the list to load its music.
          </p>
          <div className={s.plot}>
            {[10, 12, 14, 16, 18].map((v) => (
              <div key={v} style={{ bottom: (v - 10) * 11 + '%' }}>
                <small>
                  {v}
                  {unit === 'pct' ? '%' : ''}
                </small>
              </div>
            ))}
            {[160, 170, 180].map((v) => (
              <small key={v} style={{ left: (v - 155) * 3.2 + '%' }}>
                {v}
              </small>
            ))}
            {takes.map((t) => (
              <button
                key={t.id}
                aria-label={t.id + ' ' + fixed(t.bpm) + ' BPM'}
                title={t.id}
                aria-pressed={id === t.id}
                onClick={() => select(t.id)}
                style={{
                  left: (t.bpm - 155) * 3.2 + '%',
                  bottom: (t[unit] - 10) * 11 + '%',
                  background: t.id[0] === 'W' ? mint : gold,
                  borderRadius: t.id[0] === 'W' ? '50%' : 2,
                }}
              />
            ))}
          </div>
          <small>
            Average tempo (BPM)　 ·　 <b>● Waterfall</b>　 <em>■ Torrent</em>
          </small>
          <div className={s.row}>
            <select
              aria-label="Chart performance"
              value={id}
              onChange={(e) => select(e.target.value)}
            >
              {takes.map((t) => (
                <option key={t.id}>{t.id}</option>
              ))}
            </select>
            <small>
              {fixed(take.bpm)} BPM · {fixed(take.ms)} ms · {fixed(take.pct)}%
            </small>
            <a href="#listen">Hear {id} ↑</a>
          </div>
        </figure>
        <p>
          Look near 162 BPM. Even at similar speeds, the performances spread out
          vertically. Across recordings, faster takes tended to have slightly
          larger percentage deviations, especially in Torrent. In milliseconds
          the relationship was weak in both pieces. With eight or nine
          recordings per piece, we can’t identify a speed limit.
        </p>
        <details>
          <summary>What happens inside a performance?</summary>
          <p>
            Correlation runs from −1 (moving in opposite directions) to +1
            (moving together). Zero means no linear trend. Comparing whole
            takes, the correlations of tempo with unevenness were +0.13 and
            +0.39 in percent, −0.14 and +0.05 in ms. Tempo here is 15,000
            divided by the take’s mean eligible gap in ms.
          </p>
          <p>
            We also compared the same beats across all takes, subtracting each
            take’s and each score position’s average and adding back the overall
            mean. Faster local beats tended to be more even in Waterfall (−0.33
            in percent, −0.48 in ms). Torrent showed little relationship (+0.03,
            −0.13). Local speed and spacing share the same timestamps. Pianists
            also choose where to slow down. Testing cause would require repeated
            takes at assigned speeds.
          </p>
        </details>
        <h2>05　The shape inside a beat</h2>
        <p>
          Until now we’ve ignored the direction of each difference. Put the
          signs back. If the variations were entirely random, would the same
          spaces keep stretching across performances?
        </p>
        <figure>
          <h3>Longer above the line, shorter below</h3>
          {[
            [6.6, -6.8, -7.6, 7.8],
            [-2.9, 0.5, -5.6, 8.1],
          ].map((pattern, i) => (
            <div key={i}>
              <small>{i ? 'Torrent' : 'Waterfall'} · gaps 1 through 4</small>
              <div className={s.shape}>
                {pattern.map((v, j) => (
                  <div key={j}>
                    <b
                      style={{
                        height: Math.abs(v) * 4 + '%',
                        bottom: v > 0 ? '50%' : 50 + 4 * v + '%',
                        background: v > 0 ? gold : mint,
                      }}
                    />
                    <small
                      style={{
                        top: v > 0 ? 50 - 4 * v - 16 + '%' : 52 - 4 * v + '%',
                      }}
                    >
                      {v > 0 ? '+' : ''}
                      {v}%
                    </small>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <p>
            These are signed averages, giving each recording equal weight. The
            outer gaps expand in Waterfall. In both pieces the last gap tends to
            stretch before the next beat.
          </p>
        </figure>
        <p>
          We hid one performance and asked the others to predict which gaps
          would run long or short. Then we mixed up the musical locations,
          keeping the same place within the beat and four-beat group. This
          preserves a habit like stretching the last gap while losing
          information about the passage.
        </p>
        <figure>
          <h3>How often did the prediction land?</h3>
          {['Waterfall', 'Torrent'].map((name, i) => (
            <div key={i}>
              <p>{name}</p>
              {[i ? 61.8 : 71, i ? 54.3 : 62.7].map((v, j) => (
                <div key={j} className={s.track}>
                  <small>
                    {j ? 'Shuffled' : 'Same passage'} · {v}%
                  </small>
                  <div>
                    <b
                      style={{
                        width: v + '%',
                        background: j ? '#93aaba' : mint,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </figure>
        <p>
          The score location carries information. A hand changing direction, a
          shared fingering, deliberate emphasis or a systematic matching error
          could all contribute. We can’t hear intent in a timestamp.
        </p>
        <h2>06　Try it at the piano</h2>
        <p>
          Pick a short run and play it three times at a comfortable tempo.
          Listen slowly. Does the same gap stretch each time? Now raise the
          tempo a little and repeat. A pattern you can change on purpose tells
          you something a single score can’t.
        </p>
        <p>
          <b>Thirteen milliseconds describes these performances.</b> It’s
          neither a pass mark nor a tolerance for landing on a metronome click.
          Keep both units in view, and compare yourself playing the same music
          at the same speed.
        </p>
        <a href="/pianolab">Open PianoLab ↗</a>
        <details>
          <summary>Methods, sources &amp; credits</summary>
          <p>
            Exploratory analysis of 17 competition recordings. The dataset does
            not establish 17 unique players. A dynamic program matched score
            pitches and penalized implausible spacing. Each position uses the
            median time of matching pitches within 34 ms of its anchor. Chords
            count as one start. We excluded off-grid figures, missing matches
            and nonpositive gaps. The 20 and 48 ms windows yielded 14.45–14.48%
            and 13.55–14.70% respectively for the two pieces.
          </p>
          <p>
            The prediction uses the other takes’ median signed relative
            deviation at 199 and 223 shared beats respectively. We omit
            predictions or observations within 0.5% of equal. We report median
            hit rates over held-out recordings and the median of 1,000 shuffled
            runs. This is descriptive. Neighboring beats are related.
          </p>
          <p>
            Selected take {id} · {take.beats} beats · {take.file}
          </p>
          <p>
            Excerpts and timing data adapted from{' '}
            <a href="https://magenta.tensorflow.org/datasets/maestro">
              MAESTRO v3.0.0
            </a>
            , Hawthorne et al. and the International Piano-e-Competition, under{' '}
            <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
              CC BY-NC-SA 4.0
            </a>
            . The adaptations carry the same license. Score references from{' '}
            <a href="https://github.com/fosfrancesco/asap-dataset">ASAP</a>,
            Franceschini et al.
          </p>
          <p>
            <a href="https://sfzinstruments.github.io/pianos/salamander/">
              Salamander Grand Piano
            </a>{' '}
            by Alexander Holm via Tone.js, trimmed, brightened, normalized and
            converted to mono under{' '}
            <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>
            .
          </p>
        </details>
      </article>
    </main>
  )
}
