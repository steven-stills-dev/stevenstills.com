"""Save what the probability article draws: ranges for four weeks at ten promises, two forecasters' year of hits and misses, and one day as twenty chances.

The two forecasters are the ones in scripts/maths/fit.py, which has to run first.
Run: uv run --no-project --python 3.11 --with pandas --with numpy --with scikit-learn scripts/probability/build.py
"""
import json
import sys
from pathlib import Path

import numpy as np
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.linear_model import QuantileRegressor
from sklearn.preprocessing import StandardScaler

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts/maths"))
from data import days  # noqa: E402

pub = json.loads((ROOT / "scripts/maths/cache/range.json").read_text())
d = days()
A, te = d.loc["2021-10-01":"2024-09-30"], d.loc["2024-10-01":"2025-09-30"]
ya, yt = A.gw.to_numpy(), te.gw.to_numpy()
MANY = ["temp", "temp1", "off", "dow", "light", "xmas", "lag7"]
wide = lambda Q: np.c_[np.maximum(0, 14.5 - Q.temp), np.maximum(0, 14.5 - Q.temp1), np.maximum(0, Q.temp - 18), Q[["off", "light", "xmas", "lag7"]], (Q.dow.to_numpy()[:, None] == np.arange(1, 7)).astype(float)]
QS = np.round(np.arange(0.025, 0.976, 0.025), 3)   # 39 lines, enough for every promise from 50% to 95%
W = StandardScaler().fit(wide(A))
fair = np.sort(np.array([QuantileRegressor(quantile=q, alpha=0, solver="highs").fit(W.transform(wide(A)), ya).predict(W.transform(wide(te))) for q in QS]), axis=0)
fat = GradientBoostingRegressor(n_estimators=3000, learning_rate=0.1, max_depth=2, min_samples_leaf=5, random_state=1).fit(A[MANY], ya)
over = fat.predict(te[MANY]) + np.quantile(ya - fat.predict(A[MANY]), QS)[:, None]
at = lambda p: (int(np.argmin(abs(QS - (1 - p / 100) / 2))), int(np.argmin(abs(QS - (1 + p / 100) / 2))))
inside = lambda f, p: (yt >= f[at(p)[0]]) & (yt <= f[at(p)[1]])
for k, p in enumerate((50, 80, 90)):
    got = [round(float(inside(f, p).mean() * 100), 1) for f in (fair, over)]
    print(p, "delivered", got, "published", pub["delivered_pct"][k], pub["overconfident_delivered_pct"][k], "| width", (fair[at(p)[1]] - fair[at(p)[0]]).mean().round(2), (over[at(p)[1]] - over[at(p)[0]]).mean().round(2))
    assert abs(got[0] - pub["delivered_pct"][k]) < 0.6 and got[1] == pub["overconfident_delivered_pct"][k]
mid = {n: (abs(yt - f[19]).mean().round(3), (abs(yt - f[19]) / yt).mean().round(4)) for n, f in (("careful", fair), ("over", over))}
print("middle lines", mid, QS[19])
s = slice(27, 55)
print("window", te.index[s][0].date(), te.index[s][-1].date())
weeks = [{"p": p, "lo": fair[at(p)[0]][s].round(2).tolist(), "hi": fair[at(p)[1]][s].round(2).tolist(), "year": round(float(inside(fair, p).mean() * 100)), "wide": round(float((fair[at(p)[1]] - fair[at(p)[0]]).mean()), 1)} for p in range(50, 96, 5)]
print([(w["p"], w["year"], w["wide"], int((~inside(fair, w["p"])[s]).sum())) for w in weeks])
D = te.index.get_loc("2024-11-04")
print("4 Nov 2024", "80%", fair[at(80)[0]][D].round(2), fair[at(80)[1]][D].round(2), "middle", fair[19][D].round(2), "used", yt[D].round(2), te.temp.iloc[D].round(1))
twenty = [round(float(v), 2) for v in fair[::2, D]]   # the middles of twenty equal slices: 2.5%, 7.5% ... 97.5%
assert len(twenty) == 20
print("twenty", twenty)
bits = lambda f: "".join("1" if v else "0" for v in inside(f, 80))
out = {"weeks": weeks, "used": yt[s].round(2).tolist(), "careful": bits(fair), "over": bits(over), "twenty": twenty}
f = ROOT / "src/articles/probability/data.json"
f.write_text(json.dumps(out, separators=(",", ":")))
