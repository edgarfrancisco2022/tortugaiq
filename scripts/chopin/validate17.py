from stats import *

for piece in (1, 4):
    P, bad = score(piece)
    for a in [0, 13]:
        n = []
        for k, (r, l) in enumerate(zip(*P)):
            for note in set(r + l):
                n.append([1000 + k * 89 + (k % 2) * a, note, 70, 70])
        x, B = collect(piece, n, align(piece, n, 1.4))
        m, p, g = measure(x[0], B)
        print(piece, a, len(m), np.nanmean(m), np.nanmean(p), np.isfinite(m).sum())
