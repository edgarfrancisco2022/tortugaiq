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
function intervals(t: number[]) {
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
          Even interval <b>{fixed(m)} ms</b>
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
function BeatDiagram({ times, label }: { times: number[]; label: string }) {
  const [interval, selectInterval] = useState(3)
  const offsets = times.map((t) => t - times[0])
  const x = offsets.map((t) => 20 + (320 * t) / offsets[4])
  const lengths = intervals(offsets)
  return (
    <div className={s.diagram}>
      <p>
        A <b>beat</b> is the time from one tap of your foot to the next. Here
        the score divides one beat into four equal parts. Each part is a{' '}
        <b>sixteenth note</b>.
      </p>
      <svg
        viewBox="0 0 360 227"
        role="img"
        aria-label="Four sixteenth notes joined by two beams fill one beat. Lines connect the written notes to the recorded starts below. The fifth note begins the next beat."
      >
        <text x="20" y="14" fill={gold}>
          One beat
        </text>
        <text x="340" y="14" textAnchor="end" fill={gold}>
          Next beat
        </text>
        <path d="M20 34v-9h320v9" fill="none" stroke={gold} />
        <path d="M26 42H266M26 50H266" stroke={mint} strokeWidth="4" />
        {x.map((at, i) => {
          const scoreX = 20 + i * 80,
            color = i % 4 ? mint : gold
          return (
            <g key={i}>
              <ellipse
                cx={scoreX}
                cy="77"
                rx="7"
                ry="5"
                fill={color}
                transform={`rotate(-25 ${scoreX} 77)`}
              />
              <path d={`M${scoreX + 6} 77V40`} stroke={color} strokeWidth="2" />
              <text x={scoreX} y="101" textAnchor="middle">
                {i + 1}
              </text>
              <line
                x1={scoreX}
                y1="110"
                x2={at}
                y2="152"
                stroke="#87a8b8"
                strokeDasharray="3 3"
              />
            </g>
          )
        })}
        <path d="M20 160H340" stroke="#678492" />
        <line
          x1={x[interval]}
          x2={x[interval + 1]}
          y1="160"
          y2="160"
          stroke={gold}
          strokeWidth="4"
        />
        {x.map((at, i) => (
          <circle
            key={i}
            cx={at}
            cy="160"
            r={i === interval || i === interval + 1 ? 6 : 4}
            fill={i === interval || i === interval + 1 ? gold : mint}
          />
        ))}
        {lengths.map((v, i) => (
          <g
            key={i}
            fill={i === interval ? gold : '#c2d3dc'}
            textAnchor="middle"
          >
            <text x={(x[i] + x[i + 1]) / 2} y="186">
              Interval {i + 1}
            </text>
            <text x={(x[i] + x[i + 1]) / 2} y="205">
              {fixed(v)} ms
            </text>
          </g>
        ))}
      </svg>
      <small>{label} · Recorded timing at 1×</small>
      <p>
        Follow the dotted lines down to see when the pianist actually started
        each note. Each pair of neighboring dots marks one interval. If the
        pianist presses the second key 100 ms after pressing the first, the
        interval is 100 ms even if the first key is still held down.
      </p>
      <div className={s.row} role="group" aria-label="Highlight an interval">
        {seq(4).map((i) => (
          <button
            key={i}
            aria-pressed={interval === i}
            onClick={() => selectInterval(i)}
          >
            Interval {i + 1}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        Note {interval + 2} starts <b>{fixed(lengths[interval])} ms</b> after
        note {interval + 1}.{' '}
        {interval === 3
          ? 'This last interval ends on the first note of the next beat.'
          : 'Select Interval 4 to see why we need the next beat.'}
      </p>
      <p>
        That gives us <b>four intervals per beat</b>. We repeated this
        measurement across both études.
      </p>
    </div>
  )
}

type Recording = (typeof takes)[number]
const two = (x: number) => x.toFixed(2)

function FromBeat({
  take,
  part,
  beat,
  chooseBeat,
}: {
  take: Recording
  part: number
  beat: number
  chooseBeat: (n: number) => void
}) {
  const { times, start } = take.clips[part]
  const four = seq(4).map((i) => intervals(times.slice(i * 4, i * 4 + 5)))
  const values = four[beat]
  const { m, ms, pct } = stats(values)
  const scores = four.map((g) => stats(g).ms)
  const total = take.ms * take.beats
  const subtotal = scores.reduce((sum, score) => sum + score, 0)
  const other = total - subtotal
  return (
    <section id="calculation">
      <h2>How we calculate the typical deviation for each étude</h2>
      <p>
        How do we get from those dots to a number that describes a whole
        performance? Let’s follow recording <b>{take.id}</b>, the one currently
        selected in the <a href="#listen">player</a>. We’ll use the original
        timing even if you’ve slowed it down.
      </p>
      <figure>
        <h3>1 · Measure one beat</h3>
        <p>
          Pick a beat from this excerpt. Each button also selects that beat in
          the diagram above.
        </p>
        <div className={s.row}>
          {four.map((_, i) => (
            <button
              key={i}
              aria-pressed={beat === i}
              onClick={() => chooseBeat(i)}
            >
              Beat {start + i}
            </button>
          ))}
        </div>
        <p>
          Beat {start + beat} lasted <b>{two(m * 4)} ms</b>. If the pianist had
          spaced the notes evenly, each interval would have lasted one quarter
          of that time, or <b>{two(m)} ms</b>.
        </p>
        <table className={s.math}>
          <thead>
            <tr>
              <th>Interval</th>
              <th>As played</th>
              <th>How far from equal?</th>
            </tr>
          </thead>
          <tbody>
            {values.map((v, i) => (
              <tr key={i}>
                <th>{i + 1}</th>
                <td>{two(v)} ms</td>
                <td>
                  {Math.abs(v - m) < 0.005
                    ? 'Equal'
                    : two(Math.abs(v - m)) +
                      ' ms ' +
                      (v > m ? 'longer' : 'shorter')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Imagine one interval is 10 ms too long and another is 10 ms too short.
          Adding +10 and −10 gives zero, even though both intervals changed. So
          we count each difference as a positive distance. That’s what{' '}
          <b>absolute</b> means here.
        </p>
        <p>
          To find the <b>mean</b>, add the four distances and divide by four.
        </p>
        <div className={s.equation}>
          {values.map((v) => two(Math.abs(v - m))).join(' + ')}
          <br />
          Total ≈ {two(ms * 4)} ms
          <br />
          {two(ms * 4)} ms ÷ 4 ≈ <b>{two(ms)} ms</b>
        </div>
        <p>
          The <b>mean absolute deviation</b> is the average distance from equal
          spacing. On this beat it’s <b>{two(ms)} ms</b>. To see how large that
          is relative to one even interval, divide by {two(m)} ms and multiply
          by 100. That gives <b>{two(pct)}%</b> unevenness.
        </p>
        <small>
          We round the numbers for display and calculate with the original
          values.
        </small>
      </figure>
      <figure id="average-beats">
        <h3>2 · Average the beats in {take.id}</h3>
        <p>
          Find beat {start + beat} in gold below. Its <b>{two(ms)} ms</b> is the
          mean absolute deviation we just calculated. We repeat that calculation
          for each of the other three beats, dividing each beat’s own duration
          by four to find its even interval. A longer bar means the notes were
          less evenly spaced.
        </p>
        <table className={s.beatTable}>
          <thead>
            <tr>
              <th scope="col">Beat</th>
              <th scope="col" colSpan={2}>
                Mean absolute deviation
              </th>
            </tr>
          </thead>
          <tbody>
            {scores.map((score, i) => (
              <tr key={i}>
                <th scope="row">{start + i}</th>
                <td>
                  <div>
                    <i
                      style={{
                        width: (100 * score) / Math.max(...scores) + '%',
                        background: i === beat ? gold : mint,
                      }}
                    />
                  </div>
                </td>
                <td>{two(score)} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          <b>First, add the four values in the chart.</b> Each number already
          represents the average of four differences within one beat.
        </p>
        <div className={s.equation}>
          {scores.map(two).join(' + ')} ≈ <b>{two(subtotal)} ms</b>
        </div>
        <p>
          <b>Next, include the rest of the recording.</b> We calculated a mean
          absolute deviation for each of the other {take.beats - 4} beats we
          measured in {take.id}. Those values add up to {two(other)} ms. Adding
          that to the four-beat total gives us the sum for all {take.beats}{' '}
          beats.
        </p>
        <div className={s.equation}>
          {two(subtotal)} ms + {two(other)} ms ≈ <b>{two(total)} ms</b>
        </div>
        <p>
          <b>Finally, divide by {take.beats}.</b> We added one value per beat,
          so we divide the sum by the number of beats we measured. This gives
          each beat the same weight, whether the pianist played it quickly or
          slowly.
        </p>
        <div className={s.equation}>
          {two(total)} ms ÷ {take.beats} ≈ <b>{two(take.ms)} ms</b>
        </div>
        <p>
          So in {take.id}, an interval was, on average, <b>{two(take.ms)} ms</b>{' '}
          longer or shorter than equal spacing for its beat. We repeat the same
          steps with each beat’s percentage and get <b>{two(take.pct)}%</b>.
        </p>
      </figure>
    </section>
  )
}

function RecordingSummary({ initial }: { initial: string }) {
  const [piece, setPiece] = useState(initial[0])
  const [unit, setUnit] = useState<'ms' | 'pct'>('ms')
  const ordered = takes
    .filter((t) => t.id.startsWith(piece))
    .sort((a, b) => a[unit] - b[unit])
  const n = ordered.length
  const center = ordered.slice(Math.floor((n - 1) / 2), Math.floor(n / 2) + 1)
  const format = (v: number) => two(v) + (unit === 'ms' ? ' ms' : '%')
  const average = mean(ordered.map((t) => t[unit]))
  const median = mean(center.map((t) => t[unit]))
  const [extra, move] = useState(0)
  const largest = ordered[n - 1]
  return (
    <figure>
      <h3>3 · Find the median deviation for the étude</h3>
      <p>
        Now each recording contributes one number, even if we could measure more
        beats in one than another. We sort the recordings from most even to
        least even. The <b>median</b> is the value in the middle.
      </p>
      <div className={s.row} role="group" aria-label="Compare recordings">
        {['Waterfall', 'Torrent'].map((t) => (
          <button
            key={t}
            aria-pressed={piece === t[0]}
            onClick={() => {
              setPiece(t[0])
              move(0)
            }}
          >
            {t}
          </button>
        ))}
        {(['ms', 'pct'] as const).map((u) => (
          <button
            key={u}
            aria-pressed={u === unit}
            onClick={() => {
              setUnit(u)
              move(0)
            }}
          >
            {u === 'ms' ? 'ms' : '%'}
          </button>
        ))}
      </div>
      <small>
        {unit === 'ms'
          ? 'Average deviation in milliseconds'
          : 'Average deviation as a percentage of each beat’s even interval'}
      </small>
      {ordered.map((t) => (
        <div className={s.measure} key={t.id}>
          <span>
            {t.id}
            {center.includes(t) ? ' · mid' : ''}
          </span>
          <div>
            <i
              style={{
                width: t[unit] * 5 + '%',
                background: center.includes(t) ? gold : mint,
              }}
            />
          </div>
          <span>{format(t[unit])}</span>
        </div>
      ))}
      <p>
        {n % 2 === 0 ? (
          <>
            With eight recordings the center falls between the fourth and fifth.
            We take the mean of the two gold values, {center[0].id} and{' '}
            {center[1].id}, to get <b>{format(median)}</b>.
          </>
        ) : (
          <>
            With nine recordings the fifth one, {center[0].id}, sits right in
            the middle. Four scores are lower and four are higher. The median is{' '}
            <b>{format(median)}</b>.
          </>
        )}
      </p>
      <p>
        What if we added up all {n === 8 ? 'eight' : 'nine'} scores and divided
        by {n}? That gives the <b>mean of the recordings</b>, {format(average)}.
      </p>
      <div className={s.trial}>
        <h3>Why choose the median?</h3>
        <p>
          Try a thought experiment. Imagine the largest score, {largest.id}, had
          been much higher. Drag the slider to change just that one number. The
          recordings above stay untouched.
        </p>
        <label>
          Hypothetical {largest.id} score · {format(largest[unit] + extra)}
          <input
            type="range"
            min="0"
            max="20"
            step=".5"
            value={extra}
            onChange={(e) => move(+e.target.value)}
          />
        </label>
        <div className={s.row} aria-live="polite">
          <span>
            Mean <b>{format(average + extra / n)}</b>
          </span>
          <span>
            Median <b>{format(median)}</b>
          </span>
          <button onClick={() => move(0)}>Reset</button>
        </div>
        <p>
          The mean rises because the total rises. The median stays put because
          the same values still occupy the middle. We wanted to describe a
          typical performance, so we chose the median. With such a small sample,
          changing a recording near the middle could still shift the result.
        </p>
      </div>
    </figure>
  )
}

function Workshop() {
  const [offset, set] = useState(0)
  const duration = 100
  const a = [duration + offset, duration - offset, duration, duration]
  return (
    <figure>
      <h3 id="moving-one-note">How moving one note changes two intervals</h3>
      <p>
        With even spacing, each interval lasts 100 ms. Move the slider to see
        how starting the second note earlier or later changes the two intervals
        around it.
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
      <p>
        {offset === 0 ? (
          'All four intervals are equal, so the mean deviation is zero.'
        ) : (
          <>
            One interval is {Math.abs(offset)} ms longer and another is{' '}
            {Math.abs(offset)} ms shorter. The last two stay the same. Across
            all four intervals, the average difference is{' '}
            <b>{Math.abs(offset) / 2} ms</b>, or <b>{fixed(stats(a).pct)}%</b>{' '}
            of 100 ms.
          </>
        )}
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
          At twelve notes a second, Chopin can sound almost perfectly even.
          But how even is it when we measure the time between notes?
        </p>
        <p>
          We selected 17 performances from the International Piano-e-Competition
          using the{' '}
          <a href="https://magenta.tensorflow.org/datasets/maestro">MAESTRO dataset</a>.
          Eight were recordings of Chopin’s Étude Op. 10 No. 1 (“Waterfall”)
          and nine were of Op. 10 No. 4 (“Torrent”).
        </p>
        <p>
          The pianists played Yamaha Disklaviers, acoustic grand pianos with
          built-in sensors. For each performance, MAESTRO pairs an audio
          recording with a MIDI file that tells us which keys the pianist
          pressed and when.
        </p>
        <p>
          When a dozen notes fly by in a second, one can still be ringing
          as the next begins. That makes it tricky to pinpoint each note’s
          start from the sound alone. With MIDI, we can read the start times
          directly and measure the <b>time interval</b> from one note to the
          next. Here, “interval” refers to time rather than pitch.
        </p>
        <p>
          A pianist can slow down and still play evenly. So we asked how evenly
          each pianist divided each beat into four, allowing the tempo to change
          from beat to beat. Try listening to a few seconds at half speed before
          you look at the numbers.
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
            {['As performed', 'Even within each beat'].map((m, i) => (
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
              ? 'The bold lines follow the pianist’s beat, so slower beats take up more space. Gold bars mark the notes that begin each beat.'
              : 'Each excerpt gets its own grid. The bold lines divide the four beats into four equal spans of time. Gold bars mark the notes written on the beat, so you can see where the pianist played them slightly before or after each line.'}{' '}
            The higher a bar sits, the higher the pitch. Its length shows how
            long the pianist held the key.
          </p>
          <details>
            <summary>
              Why are {speed === 1 ? 'two' : 'three'} different tempos
              displayed?
            </summary>
            <p>
              BPM means beats per minute. At 1×, {id} averaged {fixed(take.bpm)}{' '}
              BPM across the {take.beats} beats we measured throughout the
              piece. The pianist took {(end / 1000).toFixed(2)} seconds for
              these four beats, averaging {fixed(240000 / end)} BPM.
            </p>
            <p>
              At {speed}× you hear this excerpt at an average of{' '}
              {fixed((240000 * speed) / end)} BPM. The grid always spans four
              beats. Switching between “Steady pulse” and “Follow beats” only
              changes where the vertical grid lines appear. The music sounds the
              same in both views.
            </p>
          </details>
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
            <Spacing values={intervals(chosen)} />
            <button onClick={() => listen(true)}>
              {playing ? 'Stop playback' : 'Hear beat ' + (beat + 1) + ' alone'}
            </button>
            <p>
              Each bar shows how much time passes before the next note or chord
              begins. A wider bar means a longer wait.
            </p>
          </details>
        </figure>
        <p>
          These are four-beat excerpts reconstructed from MIDI, a record of
          which keys went down, when they came up and how fast they were struck.
          Switch recordings to hear another performance of the same passage. W and T are labels for recordings.
        </p>
        <h2>01　How we measure four intervals in a beat</h2>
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
          An <b>attack</b> is the moment a note starts. The fourth interval runs
          from the fourth attack to the first attack of the next beat. Holding a
          key down longer doesn’t change when the next note starts.
        </p>
        <p>
          With even spacing, each interval would last 85 ms. The first
          interval lasts 90 ms, which is 5 ms longer. The third lasts 80 ms,
          which is 5 ms shorter. Both count as a difference of 5 ms.
        </p>
        <p>
          Across all four intervals, the differences are 5, 10, 5 and 10 ms.
          Their average is <b>7.5 ms</b>, or <b>8.8%</b> of 85 ms.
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
          {[
            'Fixed click',
            'Late together',
            'Uneven intervals',
            'Slowing down',
          ].map((label, i) => (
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
          ))}
          <p>
            In the last row the second beat is slower, yet each group of four is
            evenly divided. A single speed for the whole piece would count that
            slowdown against the pianist.
          </p>
        </figure>
        <p>
          We let each beat set its own pace. To find those beats, we matched
          the notes in Chopin’s score to the key presses in each MIDI file.
          We looked for beats where the score calls for four sixteenth notes in
          a row. Those four notes give us only three intervals. To measure the
          fourth interval, we also need to know when the first note of the next
          beat begins. We included a beat only if we could find all five notes
          in the MIDI recording in the order they appear in the score.
        </p>
        <figure>
          <h3>Which beats we included</h3>
          <BeatDiagram
            times={original.slice(beat * 4, beat * 4 + 5)}
            label={id + ' · Beat ' + (clip.start + beat)}
          />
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
            4,904 beats × 4 intervals per beat = <b>19,616 intervals</b>. The
            dark ends show unmatched beats. Missing or ambiguous notes may make
            a difficult passage less likely to enter the sample.
          </p>
        </figure>
        <FromBeat
          take={take}
          part={part}
          beat={beat}
          chooseBeat={(i) => {
            player.stop()
            focus(i)
          }}
        />
        <RecordingSummary key={id[0]} initial={id} />
        <h2>03　How far from even spacing were the performances?</h2>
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
          Both pieces gave nearly the same answer. Both also had a typical
          interval close to 89 ms. These are medians of performance averages.
          Individual beats vary considerably. In a typical recording, roughly
          one beat in ten reached about 24% deviation or more.
        </p>
        <section id="timing-rules" className={s.rules}>
          <h3>How does the way we account for tempo affect the results?</h3>
          <p>
            Imagine a pianist plays four evenly spaced sixteenth notes, then
            slows down for the next beat. Should that change of tempo count as
            uneven playing? It depends on how we decide how long each interval
            should last.
          </p>
          <p>
            <strong>Our original rule gives each beat its own pace.</strong> We
            measure the time from the start of one beat to the start of the next
            and divide by four. That gives us the length of one perfectly even
            interval for this beat. We repeat the calculation for every beat.
          </p>
          <figure>
            <small>Two imaginary beats · four intervals each</small>
            <div className={s.gaps}>
              {[80, 100].map((interval, i) => (
                <div key={interval} style={{ flex: interval }}>
                  <b>
                    Beat {i + 1} · {interval * 4} ms
                  </b>
                  <div>
                    {[1, 2, 3, 4].map((n) => (
                      <span key={n}>{interval}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p>
              Each box shows the time in milliseconds between two consecutive
              note starts. The wider boxes show where the pianist slowed down.
            </p>
            <p>
              <strong>One pace per beat.</strong> In beat 1, we expect 320 ÷ 4 =
              80 ms per interval. In beat 2, we expect 400 ÷ 4 = 100 ms. Every
              interval matches its own beat exactly, so both beats score{' '}
              <strong>0% deviation</strong>.
            </p>
            <p>
              <strong>One pace for both beats.</strong> Now divide the full 720
              ms by eight intervals. We expect 90 ms each. The first four
              intervals are 10 ms shorter and the last four are 10 ms longer.
              Both count as a difference of 10 ms. That gives us 10 ÷ 90 × 100 ≈{' '}
              <strong>11.1% deviation</strong>.
            </p>
          </figure>
          <p>
            We measured the same eight intervals twice. The second rule counts
            the slowdown itself. We chose the first rule because we wanted to
            hear how evenly the pianist divides each beat, even when the music
            changes pace.
          </p>
          {[
            [
              'What if we use one pace for the whole recording?',
              'For each recording, we average all the intervals we could measure and compare every interval with that one length. A slow phrase and a fast phrase now have to match the same pace.',
              'Each beat separately',
              '14.48%',
              '14.40%',
              'Whole recording',
              '17.63%',
              '15.24%',
              'Waterfall rises by 3.15 percentage points. Torrent rises by just 0.84. The choice of pace matters more for Waterfall here.',
            ],
            [
              'What if we reset the pace every four beats?',
              'We keep only complete groups of four beats. First we score each beat separately. Then we give all 16 intervals in each group the same target, their average length.',
              'Each beat separately',
              '14.31%',
              '13.82%',
              'Four beats together',
              '16.61%',
              '14.49%',
              'Both medians rise again. The first row differs from the headline figures because we left out beats from incomplete groups. Both rows here use exactly the same music.',
            ],
            [
              'What if the pianist slows down during a beat?',
              'We use the lengths of the previous and following beats to estimate how quickly the pace is changing. If the pianist is slowing down, we expect each successive interval to be a little longer. We keep the total length of the beat the same.',
              'Four even intervals',
              '14.34%',
              '14.40%',
              'Gradually changing intervals',
              '14.21%',
              '14.22%',
              'Both rows include only beats with enough information on either side. Allowing for gradual changes shifts each median by less than 0.2 percentage points. We still cannot tell which changes the pianist intended.',
            ],
          ].map(
            ([
              question,
              intro,
              original,
              w,
              t,
              alternative,
              wAlt,
              tAlt,
              finding,
            ]) => (
              <div key={question}>
                <h3>{question}</h3>
                <p>{intro}</p>
                <table>
                  <caption>
                    Median percentage deviation across recordings
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Expected spacing</th>
                      <th scope="col">Waterfall</th>
                      <th scope="col">Torrent</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">Original · {original}</th>
                      <td>{w}</td>
                      <td>{t}</td>
                    </tr>
                    <tr>
                      <th scope="row">{alternative}</th>
                      <td>{wAlt}</td>
                      <td>{tAlt}</td>
                    </tr>
                  </tbody>
                </table>
                <p>{finding}</p>
              </div>
            ),
          )}
          <h3>Does it matter which notes we include?</h3>
          <p>
            We also kept our original rule and followed only continuous runs on
            the upper staff, the top set of lines in the piano score. The median
            deviation fell to <strong>12.90% for Waterfall</strong> and{' '}
            <strong>12.71% for Torrent</strong>. We changed which passages we
            measured, so these numbers alone cannot tell us whether one hand
            plays more evenly than the other.
          </p>
        </section>
        <h2 id="tempo">04　Were faster performances less even?</h2>
        <p>
          Imagine playing four sixteenth notes per beat at 120 beats per
          minute (BPM). With even spacing, the notes start 125 ms apart.
          If one interval lasts 10 ms longer, that’s an 8% difference.
        </p>
        <p>
          Now play at 180 BPM. The notes are only about 83 ms apart, so the
          same extra 10 ms amounts to 12%. The percentage grew because the
          notes were closer together. The difference in milliseconds stayed
          exactly the same.
        </p>
        <p>
          What happened in the recordings? We checked both ways. If faster
          performances were consistently less even, we’d expect the points
          to climb as we read the chart from left to right.
        </p>
        <figure>
          <div className={s.row}>
            <h3>Tempo and average deviation for each recording</h3>
            <button aria-pressed={unit === 'pct'} onClick={() => metric('pct')}>
              %
            </button>
            <button aria-pressed={unit === 'ms'} onClick={() => metric('ms')}>
              ms
            </button>
          </div>
          <p>
            Each point represents one recording. Higher means less even.
            Farther right means faster. Switch between % and ms to compare
            the two views, or select a point to load its recording.
          </p>
          <small className={s.verticalTitle}>
            ↑ Average deviation ({unit === 'pct' ? '%' : 'ms'})
          </small>
          <div className={s.plot}>
            {[10, 12, 14, 16, 18].map((v) => (
              <div key={v} style={{ bottom: (v - 10) * 11 + '%' }}>
                <small>{v}</small>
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
          <small className={s.horizontalTitle}>Average tempo (BPM) →</small>
          <small>
            <b>● Waterfall</b>　 <em>■ Torrent</em>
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
          Look at the two gold squares near 163 BPM. In Torrent, T5 and T6
          were almost identical in tempo, yet their average deviations were
          17.0% and 11.9%. Switch to milliseconds and the difference is still
          visible, at 15.8 ms and 11.1 ms respectively.
        </p>
        <p>
          <strong>
            Across these 17 recordings, we found no clear evidence that faster
            performances were less even.
          </strong>{' '}
          When we compared the same passages across recordings, pianists tended
          to play them more evenly at faster tempos in Waterfall. In Torrent, we
          saw no clear pattern.
        </p>
        <p>
          With only eight recordings of Waterfall and nine of Torrent, we can’t
          say what would happen if the same pianist played the same passage
          faster.
        </p>
        <h2 id="gap-patterns">
          05　Which intervals tended to be longer or shorter?
        </h2>
        <p>
          <strong>In all 17 recordings, the third interval was shorter on
          average than a quarter of the beat. In 16 of those recordings,
          the fourth interval was longer on average.</strong> Individual
          beats varied, but the same pattern emerged in both études.
        </p>
        <p>
          So far we’ve measured how far the intervals stray from even spacing.
          To see which ones tend to stretch or shrink, we now keep the sign
          of each difference. A shorter interval gets a negative percentage
          and a longer one gets a positive percentage.
        </p>
        <p>
          We average these percentages separately for each of the four
          positions in the beat. We do this first within each recording,
          then across recordings of the same étude, giving each equal weight.
        </p>
        <figure>
          <h3>Average difference from even spacing</h3>
          <p>Above zero means longer. Below zero means shorter.</p>
          {[
            [6.6, -6.8, -7.6, 7.8],
            [-2.9, 0.5, -5.6, 8.1],
          ].map((pattern, i) => (
            <div key={i}>
              <small>
                {i ? 'Torrent · 9 recordings' : 'Waterfall · 8 recordings'}
              </small>
              <div className={s.gapNames}>
                {pattern.map((_, j) => (
                  <div key={j}>Interval {j + 1}</div>
                ))}
              </div>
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
            The first two intervals tell a different story. In Waterfall,
            the first averaged 6.6% longer and the second 6.8% shorter.
            In Torrent, the first was slightly shorter and the second was
            almost exactly a quarter of the beat.
          </p>
        </figure>
        <p>
          So do pianists tend to rush the third interval? Possibly. The timing
          alone can’t tell us whether the shorter interval was intentional.
          And with just 17 recordings of two Chopin études, we can’t say how
          common this pattern is among pianists in general.
        </p>
        <h3 id="passage-comparison">Do the same timing patterns recur in the same passages?</h3>
        <p>
          We already know that third intervals tend to be short. Could we
          predict their timing more accurately if we also knew which passage
          the pianist was playing?
        </p>
        <p>
          We set one recording aside and used the others to predict whether
          each interval in it would be longer or shorter than a quarter of
          its beat. We tested those predictions two ways.
        </p>
        <p>
          <strong>Same measure.</strong> Suppose we want to predict the third
          interval of beat 2 in measure 8. We use how the other pianists played
          that exact interval in measure 8.
        </p>
        <p>
          <strong>Random measure.</strong> We still use the third interval of
          beat 2, but we pick the measure at random from the same étude. For
          example, we might use the prediction from measure 20 to make our
          guess for measure 8.
        </p>
        <p>
          Both approaches can pick up a general tendency to shorten the third
          interval. If the first works better, knowing the exact passage helps
          too. We repeated the comparison for every recording.
        </p>
        <figure>
          <h3>How often did we predict the direction correctly?</h3>
          {['Waterfall', 'Torrent'].map((name, i) => (
            <div key={i}>
              <p>{name}</p>
              {[i ? 61.8 : 71, i ? 54.3 : 62.7].map((v, j) => (
                <div key={j} className={s.track}>
                  <small>
                    {j ? 'Random measure' : 'Same measure'} · {v}%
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
          <p>
            Each bar shows the median share of correct guesses across
            recordings. We used beats we could measure in every recording of the
            piece and skipped guesses or intervals within 0.5% of even.
          </p>
        </figure>
        <p>
          In both études, knowing how other pianists played the same passage
          helped us predict whether a particular interval would be longer or
          shorter than even spacing. In Waterfall, we got about 71 out of 100
          guesses right, compared with 63 when we picked the measure at random.
        </p>
        <p>
          Why do these patterns repeat? Pianists might emphasize the same notes,
          use similar fingerings, or struggle in the same places. The recordings
          alone can’t tell us for sure.
        </p>
        <h2 id="conclusion">06　What did we learn about evenness?</h2>
        <p>
          In both études, the typical recording had a{' '}
          <strong>mean absolute deviation of about 13 milliseconds</strong>. In
          other words, the intervals were about 13 ms longer or shorter than
          perfectly even spacing, on average. That’s roughly 14% of an interval
          at the speeds we measured.
        </p>
        <p>
          Faster performances weren’t consistently less even. What did repeat
          was the timing just before the next beat. On average, the third
          interval was shorter than even spacing in all 17 recordings, and the
          fourth was longer in 16.
        </p>
        <p>
          We can’t tell how much of that variation was intentional. But if
          you’re practising one of these études at a similar tempo,
          <strong> 13 ms gives you a rough benchmark for your own playing.</strong>{' '}
          It describes an average over many beats. A single interval can
          differ by much more than 13 ms even in a performance that sounds
          remarkably even.
        </p>
        <details id="scale-studies">
          <summary>How do these results compare with studies of piano scales?</summary>
          <p>
            In two studies by van Vugt and colleagues, pianists played
            two-octave C major scales with a metronome, one hand at a time.
            Like the Chopin passages, the scales had four notes per beat.
          </p>
          <p>
            The researchers measured how much the 14 intervals in each scale
            varied around their average length. They used <b>standard
            deviation</b>, which gives large differences more weight than
            our mean absolute deviation does. To make the comparison fairer,
            we went back to the Chopin recordings and calculated standard
            deviation over 14 consecutive intervals too.
          </p>
          <ul>
            <li>
              <a href="https://doi.org/10.3389/fpsyg.2013.00134">Scales at 120 BPM</a>
              {' '}· Eight pianists averaged 8.4 ms with the right hand and
              9.2 ms with the left.
            </li>
            <li>
              <a href="https://doi.org/10.3389/fnhum.2013.00347">Scales at 160 BPM</a>
              {' '}· In a study of 21 piano students, the averages were
              10.4 ms with the right hand and 12.3 ms with the left.
            </li>
            <li>
              <b>Chopin at competition tempos</b> · Starting on the first
              beat of each complete measure, we found 16.5 ms for Waterfall
              and 15.2 ms for Torrent.
            </li>
          </ul>
          <p>
            The intervals varied more in the Chopin recordings, even compared
            with the scales at 160 BPM. Some of that variation may reflect
            deliberate changes of tempo within a phrase. The wide arpeggios
            in Waterfall and rapid changes of hand position in Torrent may
            also be harder to play evenly than a C major scale.
          </p>
          <p>
            Because the studies involved different pianists and different
            music, we can’t tell how much tempo, technique or phrasing
            contributed to the difference, or who had better control.
          </p>
          <p>
            <b>How we checked the comparison.</b> We used 547 complete
            four-beat measures of Waterfall and 487 of Torrent across the
            recordings. We calculated the sample standard deviation of the
            first 14 intervals in each, took the median for each recording,
            then averaged those medians for each étude. Starting one or two
            intervals later gave 14.3–16.7 ms for Waterfall and 15.0–15.4 ms
            for Torrent. The scale studies summarized each hand and playing
            direction separately.
          </p>
        </details>
        <h3>How to check your own playing</h3>
        <p>
          Record the same passage three times at a steady tempo. Use the{' '}
          <a href="#calculation">beat-by-beat calculation</a> to compare
          your takes with the 13 ms benchmark. Then listen back slowly.
          If the same interval stretches every time, try playing it evenly
          and listen again. Which version sounds closer to the phrase you
          had in mind?
        </p>
        <a href="/pianolab">Open PianoLab ↗</a>
        <details id="credits">
          <summary>Methods, sources &amp; credits</summary>
          <p>
            <strong>Research and analysis.</strong> PianoLab’s creator posed
            the research question and guided the study. ChatGPT (OpenAI)
            reviewed the published studies and wrote and ran the code to
            analyze the 17 MIDI recordings. We used Codex with GPT-6.3 Astra
            to refine the essay and its interactive examples.
          </p>
          <p>
            Exploratory analysis of 17 competition recordings. The dataset does
            not establish 17 unique players. A dynamic program matched score
            pitches and penalized implausible spacing. Each position uses the
            median time of matching pitches within 34 ms of its anchor. Chords
            count as one start. We excluded off-grid figures, missing matches
            and nonpositive intervals. The 20 and 48 ms windows yielded
            14.45–14.48% and 13.55–14.70% respectively for the two pieces.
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
