from midread import *


def score(piece):
    m = mido.MidiFile("one.mid" if piece == 1 else "midi_score.mid")
    P = [[[] for i in range(1310)] for _ in range(2)]
    bad = set()
    for h, tr in enumerate(m.tracks):
        t = 0
        for e in tr:
            t += e.time
            if e.type == "note_on" and e.velocity:
                k = t * 4 / m.ticks_per_beat
                if k % 1:
                    bad.add(int(k))
                    continue
                P[h][int(k)].append(e.note)
    return P, bad


def align(piece, n, reg):
    P, bad = score(piece)
    p = [a + b for a, b in zip(*P)]
    stop = 1248 if piece == 1 else 1284
    K = np.array([i for i in range(stop + 1) if p[i]])
    t, pit, v = np.array([a[:3] for a in n]).T
    start, end = t[0], t[-1] - (2000 if piece == 4 else 0)
    mu = (end - start) / stop
    prev = None
    paths = []
    for k in K:
        center = start + mu * k
        ix = np.arange(*np.searchsorted(t, [center - 8500, center + 8500]))
        val = -7.0 * (~np.isin(pit[ix], p[k])) + 0.003 * v[ix]
        if prev is None:
            val -= ((t[ix] - start) / 200) ** 2
            back = None
        else:
            step = k - last
            j = np.maximum(
                0,
                np.searchsorted(t[prev], t[ix] - 12 * step)[:, None] - np.arange(1, 32),
            )
            diff = (t[ix, None] - t[prev[j]]) / step
            u = best[j] - reg * ((diff - mu) / 38) ** 2
            u[diff < 12] = -1e8
            r = u.argmax(1)
            back = j[np.arange(len(ix)), r]
            val += u[np.arange(len(ix)), r]
        paths.append((ix, back))
        best = val
        prev = ix
        last = k
    j = best.argmax()
    out = np.full(stop + 1, np.nan)
    for k, (ix, back) in zip(K[::-1], paths[::-1]):
        out[k] = t[ix[j]]
        if back is not None:
            j = back[j]
    return out


if __name__ == "__main__":
    for j, (piece, r, n) in enumerate(rows):
        a = np.array([align(piece, n, g) for g in [1.4, 0.25]])
        np.save("track%d" % j, a)
        print(j, a[:, 0], a[:, -1], n[-1][0], np.sum(abs(a[0] - a[1]) > 40), flush=True)
