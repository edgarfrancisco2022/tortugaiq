from stats import *
from scipy.stats import pearsonr
import json

data = []
for piece in [1, 4]:
    I = [j for j, (p, r, n) in enumerate(rows) if p == piece]
    X = np.array([np.load("metric%d.npz" % j)["X"][0, 0] for j in I])
    B = np.load("metric%d.npz" % I[0])["B"]
    ms, pct, g = measure(X, B)
    mu = g.mean(-1)
    ok = np.isfinite(ms)
    bpm = 15000 / np.nanmean(mu, 1)
    valid = B[ok.all(0)]
    starts = [
        int(k)
        for k in valid
        if all(k + i in valid for i in [4, 8, 12])
        and k % 16 == (0 if piece == 1 else 4)
    ]
    print(starts)

    def corr(x, y):
        return np.corrcoef(x.flatten(), y.flatten())[0, 1]

    def adjust(x):
        z = x[:, ok.all(0)]
        return z - z.mean(1, keepdims=True) - z.mean(0) + z.mean()

    for v in [ms, pct]:
        print(pearsonr(bpm, np.nanmean(v, 1)), corr(adjust(15000 / mu), adjust(v)))
    P, _ = score(piece)
    clipstarts = [starts[0], starts[len(starts) // 2], starts[-2]]
    for l, j in enumerate(I):
        _, r, n = rows[j]
        clips = []
        for s in clipstarts:
            times = X[l, s : s + 17]
            notes = []
            for a, tm in enumerate(times):
                for t, pitch, vel, dur in n:
                    if abs(t - tm) < 34 and pitch in P[0][s + a] + P[1][s + a] and dur:
                        notes.append([a, round(t - tm, 3), pitch, vel, round(dur, 2)])
            assert len(set(v[0] for v in notes)) == 17
            clips.append(
                dict(
                    start=int(s // 4 + 1),
                    times=(times - times[0]).round(3).tolist(),
                    notes=notes,
                )
            )
        data.append(
            dict(
                id=("W" if piece == 1 else "T") + str(l + 1),
                year=r["year"],
                file=r["midi_filename"],
                bpm=bpm[l],
                ms=np.nanmean(ms[l]),
                pct=np.nanmean(pct[l]),
                beats=int(ok[l].sum()),
                clips=clips,
            )
        )
open("takes.json", "w").write(json.dumps(data, separators=(",", ":")))
