"""Write src/articles/neural-networks/data.json: one three-neuron network as it trains, and 150 runs of the same recipe.

Checks itself against scripts/maths/fit.py, which has to run first.
Run: uv run --no-project --python 3.11 --with pandas --with numpy --with scikit-learn scripts/neural-networks/build.py
"""
import json
import sys
import warnings
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.exceptions import ConvergenceWarning
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeRegressor

ROOT = Path(__file__).resolve().parents[2]
RES = ROOT / "scripts/maths/cache"
sys.path.insert(0, str(ROOT / "scripts/maths"))
from data import days  # noqa: E402

warnings.filterwarnings("ignore", category=ConvergenceWarning)   # the snapshots stop training early on purpose
d = days()
seen, after = d.loc["2023-10-01":"2024-09-30"], d.loc["2024-10-01":"2025-09-30"]
X, y, X2, y2 = seen[["temp", "off"]], seen.gw.to_numpy(), after[["temp", "off"]], after.gw.to_numpy()
sx, sy = StandardScaler().fit(X), StandardScaler().fit(y[:, None])
Z, z = sx.transform(X), sy.transform(y[:, None])[:, 0]
SHOWN, COLD = 95, -8.0


def miss(actual, forecast):
    """Return the average miss as a percentage of demand."""
    return float((np.abs(actual - forecast) / actual).mean() * 100)


def marks(n, rows, actual):
    """Return R², then RMSE, MAE and bias in GW, for one set of 13 numbers."""
    m = actual - forecast(n, rows)
    return [round(float(v), 3) for v in (1 - np.square(m).sum() / np.square(actual - actual.mean()).sum(), np.sqrt(np.square(m).mean()), np.abs(m).mean(), m.mean())]


def trained(seed, rounds):
    """Return the 13 numbers of a three-neuron network after so many rounds of training: weights in, settings, weights out, start."""
    how = dict(hidden_layer_sizes=(3,), activation="relu", alpha=1.0, random_state=seed)
    if rounds:
        m = MLPRegressor(solver="lbfgs", max_iter=rounds, **how).fit(Z, z)
    else:   # one step far too small to move anything leaves the random numbers it was born with
        m = MLPRegressor(solver="adam", learning_rate_init=1e-12, batch_size=len(Z), **how).partial_fit(Z, z)
    return np.r_[m.coefs_[0].T.ravel(), m.intercepts_[0], m.coefs_[1].ravel(), m.intercepts_[1]], m.n_iter_


def forecast(n, rows):
    """Work out the forecast in GW from the 13 numbers alone."""
    a = sx.transform(rows)
    return (np.maximum(0, a @ n[:6].reshape(3, 2).T + n[6:9]) @ n[9:12] + n[12]) * sy.scale_[0] + sy.mean_[0]


def bends(n):
    """List the corners of the working-day forecast from -8 to 24 degrees."""
    off = (0 - sx.mean_[1]) / sx.scale_[1]
    at = [(-(n[2 * k + 1] * off + n[6 + k]) / n[2 * k]) * sx.scale_[0] + sx.mean_[0] for k in range(3) if abs(n[2 * k]) > 1e-9]
    t = np.r_[COLD, sorted(a for a in at if COLD < a < 24), 24]
    return [[round(float(a), 2), round(float(g), 2)] for a, g in zip(t, forecast(n, pd.DataFrame({"temp": t, "off": 0})))]


final, last = trained(SHOWN, 5000)
steps = []
for r in (0, 1, 2, 3, 5, 8, 12, 20, last):
    n = trained(SHOWN, r)[0]
    steps.append({"round": r, "numbers": n.round(4).tolist(), "seen": round(miss(y, forecast(n, X)), 1), "after": round(miss(y2, forecast(n, X2)), 1), "next": marks(n, X2, y2)})
assert np.allclose(trained(SHOWN, last)[0], final)
curve = [[round(miss(a, forecast(trained(SHOWN, r)[0], Q)), 3) for Q, a in ((X, y), (X2, y2))] for r in range(last + 1)]   # both years, after every adjustment
assert all([round(v, 1) for v in curve[s["round"]]] == [s["seen"], s["after"]] for s in steps)

runs = []
for k in range(150):
    n = final if k == SHOWN else trained(k, 5000)[0]
    runs.append({"seed": k, "seen": miss(y, forecast(n, X)), "after": miss(y2, forecast(n, X2)), "line": bends(n), "all": forecast(n, X2)})
runs.sort(key=lambda r: r["after"])
place = [r["seed"] for r in runs].index(SHOWN) + 1
good = [r for r in runs if r["after"] < 3.9]
cold = lambda rs: (min(r["line"][0][1] for r in rs), max(r["line"][0][1] for r in rs))
known = json.loads((RES / "net.json").read_text())
assert round(miss(y2, forecast(final, X2)), 2) == known["three_neuron_test"]["mape"]

T = np.arange(-2.4, 20.3, 0.1)
bent = 0
for r in runs:
    c = np.interp(T, *zip(*r["line"]))
    r["straight"] = np.abs(c - np.polyval(np.polyfit(T, c, 1), T)).max() < 0.3
print("rounds", last, "| place of the one shown", place, "| under 3.9%:", len(good), "| nearly straight:", sum(r["straight"] for r in runs))
print("next-year miss: best %.2f, middle %.2f, worst %.2f; the average of all 150: %.2f" % (runs[0]["after"], np.median([r["after"] for r in runs]), runs[-1]["after"], miss(y2, np.mean([r["all"] for r in runs], axis=0))))
print("both years move together: %.2f" % np.corrcoef([r["seen"] for r in runs], [r["after"] for r in runs])[0, 1])
print("at -8: all %.1f to %.1f, good ones %.1f to %.1f" % (*cold(runs), *cold(good)))
print("straight ones miss by %.2f to %.2f" % (min(r["after"] for r in runs if r["straight"]), max(r["after"] for r in runs if r["straight"])))
for s in steps:
    print(s["round"], s["seen"], s["after"], forecast(np.array(s["numbers"]), pd.DataFrame({"temp": [-3, 5, 14, 24], "off": 0})).round(1))
tree = DecisionTreeRegressor(max_leaf_nodes=10, min_samples_leaf=5, random_state=1).fit(X, y)
q = tree.predict(pd.DataFrame({"temp": np.arange(-7.95, 24, 0.1), "off": 0}))
edge = [COLD, *[round(-8 + 0.1 * i, 1) for i in range(1, len(q)) if q[i] != q[i - 1]], 24.0]
stair = [[a, round(float(v), 2)] for a0, a1, v in zip(edge, edge[1:], q[[int(round((a + 8) * 10)) for a in edge[:-1]]]) for a in (a0, a1)]

out = ROOT / "src/articles/neural-networks/data.json"
out.write_text(json.dumps({
    "scale": {"temp": [round(float(sx.mean_[0]), 4), round(float(sx.scale_[0]), 4)], "off": [round(float(sx.mean_[1]), 4), round(float(sx.scale_[1]), 4)], "gw": [round(float(sy.mean_[0]), 4), round(float(sy.scale_[0]), 4)]},
    "steps": steps, "curve": curve, "shown": place, "runs": [{"seen": round(r["seen"], 3), "after": round(r["after"], 3), "line": r["line"]} for r in runs],
    "straight": [i + 1 for i, r in enumerate(runs) if r["straight"]], "tree": stair}, separators=(",", ":")))
print(stair)
print(out, out.stat().st_size, "bytes")
