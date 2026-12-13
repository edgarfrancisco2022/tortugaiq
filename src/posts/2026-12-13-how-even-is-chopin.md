---
title: How even is Chopin at 197 BPM?
date: 2026-12-13
---

Slow down a great pianist to 0.3× and a fast run can still sound impossibly even. I wanted to know what would happen if I put one of those runs under the same microscope I use for my own practice.

[PianoLab](/pianolab) colors a note green when it lands within five milliseconds of a grid line. At 200 BPM, sixteenth notes come just 75 milliseconds apart. Would a whole run by a concert pianist turn green?

## Listen for the high C♯

Start with [Yunchan Lim playing Chopin’s Étude in C♯ minor, Op. 10 No. 4](https://music.apple.com/us/album/12-%C3%A9tudes-op-10-no-4-in-c-sharp-minor-torrent/1731383228?i=1731384036). In the opening seconds, listen for the high C♯ that keeps coming back while the notes underneath it descend. Tap along with that high note. Then try to follow the three notes between each pair of taps.

Here are the estimated times between four successive high C♯s in that little figure.

**301 ms · 309 ms · 301 ms**

Now listen one level deeper. The four spaces inside that middle group lasted roughly **88, 60, 80 and 82 milliseconds**. The group lasts almost exactly as long as its neighbors, yet two adjacent spaces inside it differ by 28 milliseconds. Slow that down to 0.3× and the difference grows to about 93 milliseconds. (Times are rounded individually.)

[Try the listening test](/chopin-timing.html). Switch between the measured spacing and a perfectly regular version at the same speed. Both use the same synthetic sound, volume and note lengths. Only the attacks move.

## Three recordings, twelve intervals each

I followed the same 13 attacks in three commercial recordings. For each performance I measured the spread of the twelve gaps between notes. The technical term is sample standard deviation. A perfectly uniform run would score zero, even if the pianist started a little behind the beat.

- [Yunchan Lim](https://music.apple.com/us/album/12-%C3%A9tudes-op-10-no-4-in-c-sharp-minor-torrent/1731383228?i=1731384036) · about **197 BPM** · **9.5 ms** spread
- [Garrick Ohlsson](https://music.apple.com/us/album/12-etudes-op-10-no-4-in-c-sharp-minor-torrent/1727389117?i=1727389928) · about **180 BPM** · **8.4 ms** spread
- [Louis Lortie](https://music.apple.com/us/album/%C3%A9tudes-op-10-no-4-in-c-sharp-minor-b-75-torrent/1761610862?i=1761610868) · about **173 BPM** · **7.8 ms** spread

The opening of [Nicolai Lugansky’s recording](https://music.apple.com/us/album/etudes-op-10-no-4-in-c-sharp-minor-torrent-presto/68321710?i=68319738) gave different note counts when I changed the analysis window, so I left it unscored. That is one risk of measuring piano attacks from audio. A chord can produce several peaks, and a quiet note can disappear into the sound of the previous one.

## Would competition pianists play it differently?

The [MAESTRO dataset](https://magenta.tensorflow.org/datasets/maestro) captures individual key movements from the International Piano-e-Competition. I could match the opening right-hand sequence in eight of nine recordings of this étude. Across those eight, the median spread for those same twelve gaps was **11.7 ms**, with individual results from **7.0 to 18.3 ms**.

All three commercial estimates came in below the competition median. The most even competition excerpt also came in below all three commercial estimates. That overlap matters. A second of playing from a released recording tells us very little about how consistently someone can repeat the feat.

There’s a bigger catch. The commercial estimates come from sound, the competition measurements from MIDI. The audio detector ignores peaks less than about 54 ms apart to reduce double counting. That can also hide very short intervals. These numbers are a starting point for listening, far too fragile for a ranking.

## Back to the green notes

For a separate check, I took a longer stretch of 32 attacks from each of the eight competition recordings. I fitted a straight grid to each passage, letting the computer choose the start and tempo that minimized squared timing errors. The median proportion of notes within five milliseconds was **42%**.

Those pianists were performing Chopin. Nobody asked them to follow a click. A gradual change in tempo can move many attacks outside that green window even when neighboring notes remain beautifully spaced.

Here’s what I’d try at the piano. Record one hand playing the same short run three times. Listen at full speed, tapping the recurring high note. Then slow down and listen for a pair of notes that bunches up in the same spot every time. That pair gives you something specific to practice, even if the rest of the grid is a sea of red and blue.

## How I measured it

The audio estimates use the opening excerpts linked above. I located the repeated C♯6s and measured increases in upper-frequency energy about every 2 ms. The main analysis used a 31 ms window. Repeating it at 25 and 41 ms gave spreads of 9.5–10.0 ms for Lim, 8.1–9.3 ms for Ohlsson and 7.6–8.2 ms for Lortie. These ranges describe sensitivity to one setting, not confidence intervals.

For the competition takes I matched an ordered sequence of pitches, skipping intervening notes such as accompaniment. The short comparison uses notes 20 through 32 of that sequence. All tempo figures assume four notes per quarter beat. The measurements include phrasing, and the audio estimates cannot isolate key releases.

Competition statistics derived from [MAESTRO v3.0.0](https://magenta.tensorflow.org/datasets/maestro), Hawthorne et al. and the International Piano-e-Competition, under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The derived competition figures are shared under the same license.
