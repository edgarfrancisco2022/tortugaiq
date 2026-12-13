from experiment import *

med = np.nanmedian


def collect(piece, n, path, width=34):
    P, bad = score(piece)
    t, pit, v = np.array([a[:3] for a in n]).T
    x = np.full((5, len(path)), np.nan)
    for k, z in enumerate(path):
        if np.isnan(z):
            continue
        ix = np.arange(*np.searchsorted(t, [z - width, z + width]))
        for h in [0, 1]:
            m = ix[np.isin(pit[ix], P[h][k])]
            if len(m):
                x[h + 1, k] = np.median(t[m])
        m = ix[np.isin(pit[ix], P[0][k] + P[1][k])]
        if len(m):
            x[0, k] = np.median(t[m])
            if len(m) == 1:
                x[3:, k] = v[m[0]], n[m[0]][3]
    B = np.array(
        [
            k
            for k in range(0, len(path) - 4, 4)
            if all(P[0][l] + P[1][l] for l in range(k, k + 5))
            and not bad.intersection(range(k, k + 4))
        ]
    )
    return x, B


def measure(x, B):
    g = np.diff(x[..., B[:, None] + np.arange(5)], axis=-1)
    g[np.any(g <= 0, axis=-1)] = np.nan
    mu = g.mean(-1)
    ms = abs(g - mu[..., None]).mean(-1)
    return ms, 100 * ms / mu, g


if __name__ == "__main__":
    for j, (piece, r, n) in enumerate(rows):
        a, b = np.load("track%d.npy" % j)
        X = []
        for z, w in [(a, 34), (b, 34), (a, 20), (a, 48)]:
            x, B = collect(piece, n, z, w)
            X.append(x)
        np.savez("metric%d.npz" % j, X=X, B=B)
