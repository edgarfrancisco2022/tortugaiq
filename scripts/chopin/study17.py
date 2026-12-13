from stats import *

avg = np.nanmean


def both(g):
    m = g.mean(-1)
    e = abs(g - m[..., None]).mean(-1)
    return np.array([e, 100 * e / m])


for piece in [1, 4]:
    I = [j for j, (p, r, n) in enumerate(rows) if p == piece]
    X = np.array([np.load("metric%d.npz" % j)["X"] for j in I])
    B = np.load("metric%d.npz" % I[0])["B"]
    x = X[:, 0, 0]
    ms, pct, g = measure(x, B)
    ok = np.isfinite(ms)
    print(piece, len(B), ok.sum(), ok.sum(1), ok.all(0).sum(), np.nanmin(g))
    mu = g.mean(-1)
    print("bpm", np.round(15000 / avg(mu, 1), 1))

    def show(s, a):
        print(s, np.round(np.percentile(a, [25, 50, 75], axis=-1).T.flatten(), 2))

    a = np.array([ms, pct])
    show("primary", avg(a, 2))
    print(avg(a, 2).round(2))
    show("interval", avg(mu, 1))
    show("median beat", med(a, 2))
    show("90th beat", np.nanpercentile(a, 90, axis=2))
    show("shared", avg(a[:, :, ok.all(0)], 2))
    for z in range(1, 4):
        show("variant" + str(z), avg(both(measure(X[:, z, 0], B)[2]), 2))
    for h in (1, 2):
        w = measure(X[:, 0, h], B)[2]
        if np.isfinite(w.mean(-1)).sum() > 100:
            show("staff" + str(h), avg(both(w), 2))
    Y = x[:, ::4]
    # reference from three successive beat boundaries, linear slope of length
    q = B // 4
    q = q[(q > 0) & (q < Y.shape[1] - 2)]
    v = np.searchsorted(B, 4 * q)
    slope = ((Y[:, q + 2] - Y[:, q + 1]) - (Y[:, q] - Y[:, q - 1])) / 32
    resid = g[:, v] - mu[:, v, None] - slope[:, :, None] * np.arange(-1.5, 2)
    e = abs(resid).mean(-1)
    show("trend", avg(np.array([e, 100 * e / mu[:, v]]), 2))
    show("same", avg(np.where(np.isfinite(e), a[:, :, v], np.nan), 2))
    for L in [4, 16, len(x[0]) + 4]:
        gr = []
        for k in range(0, len(x[0]) - 1, L):
            j = np.where((B >= k) & (B < k + L))[0]
            if len(j) == min(L // 4, len(B)):
                gr.append(g[:, j].reshape(len(I), -1))
        z = np.stack(gr, 1)
        if L > 16:
            z = np.where(
                np.isfinite(z.reshape(len(I), -1, 4).mean(2)).repeat(4, axis=1)[
                    :, None
                ],
                z,
                np.nan,
            )
            m = avg(z, 2)
            ee = avg(abs(z - m[:, :, None]), 2)
            show("global", np.array([ee[:, 0], 100 * ee[:, 0] / m[:, 0]]))
        if L == 16:
            show("4beat", avg(both(z), 2))
            show(
                "1beat same",
                avg(
                    np.where(
                        np.isfinite(z.mean(-1)),
                        both(z.reshape(len(I), -1, 4, 4)).mean(-1),
                        np.nan,
                    ),
                    2,
                ),
            )
    # repeated position leave one out
    u = g / mu[:, :, None] - 1
    template = np.array([med(np.delete(u, i, 0), 0) for i in range(len(I))])
    print(
        "shared signs",
        np.nanmedian(avg(np.where(np.isfinite(u), u * template > 0, np.nan), (1, 2))),
    )
    print("pattern", med(avg(u, 1), 0) * 100)
    show("vertical", med(abs(X[:, 0, 1] - X[:, 0, 2]), 1))
    show("velocity and key", med(X[:, 0, 3:], 2).T)
    print(
        "loo",
        np.array([med(np.delete(avg(a, 2), j, 1), 1) for j in range(len(I))])
        .round(2)
        .T,
    )
    print("pattern mean", avg(avg(u, 1), 0) * 100)
    print("quartiles", np.percentile(avg(u, 1) * 100, [0, 100], axis=0))
    cv = np.where(
        np.isfinite(u * template) & (u * template != 0), u * template > 0, np.nan
    )
    print("cv", med(avg(cv, (1, 2))))
    print("loo abs", med(avg(abs(u - template), (1, 2))) * 100)
    print(
        "shuffled",
        med(
            [
                med(
                    avg(
                        np.where(np.isfinite(u * w) & (u * w != 0), u * w > 0, np.nan),
                        (1, 2),
                    )
                )
                for w in [
                    template[:, np.random.default_rng(i).permutation(len(B))]
                    for i in range(100)
                ]
            ]
        ),
    )
    print(
        "velocity",
        np.round(med(avg(X[:, 0, 3][:, B[:, None] + np.arange(4)], 1), 0), 1),
    )
    print(
        "guard",
        np.sum(ok & (g.min(2) < 30)),
        med(avg(np.where(g.min(2) > 30, a, np.nan), 2), 1),
    )
    print("grid", med(avg(abs(np.cumsum(g - mu[:, :, None], 2)[:, :, :3]), (1, 2))))
    print("tempo", np.round(15000 / avg(mu, 1), 1))
    for h in [1, 2]:
        w = measure(X[:, 0, h], B)[2]
        print(
            "pattern staff",
            np.round(avg(avg(w / w.mean(2, keepdims=True) - 1, 1), 0) * 100, 2),
        )
    print(
        "bar",
        med(
            avg(
                abs(
                    np.diff(x[:, ::4], axis=1)
                    - med(np.diff(x[:, ::4], axis=1), 1)[:, None]
                ),
                1,
            )
        ),
    )
    print("full", np.nanmean(u, 1).round(3))
    print("loo bounded", np.min(med(a, 2), 1))
    # shared positions, exclude calls within 0.5% of equal
    U = u[:, ok.all(0)]
    R = np.array([np.median(np.delete(U, i, 0), 0) for i in range(len(I))])

    def hits(w):
        mask = (abs(w) > 0.005) & (abs(U) > 0.005)
        return np.median(
            ((w * U > 0) & mask).sum((1, 2)) / mask.sum((1, 2))
        ), mask.mean()

    rng = np.random.default_rng(14)
    groups = (B[ok.all(0)] // 4) % 4

    def shuffle():
        idx = np.arange(len(groups))
        for group in range(4):
            idx[groups == group] = rng.permutation(idx[groups == group])
        return R[:, idx]

    print(
        "pred",
        hits(R),
        np.percentile([hits(shuffle())[0] for i in range(1000)], [2.5, 50, 97.5]),
    )
    print("all signs", np.round(U.mean(1) * 100, 1))
    print("roster", [(rows[i][1]["year"], rows[i][1]["split"]) for i in I])
    print("deviations", np.round(med(avg(abs(u), 1), 0) * 100, 2))
