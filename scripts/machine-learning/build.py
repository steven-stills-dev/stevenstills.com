"""Save what the machine learning article draws: the model's idea of a working day as it sees more days, and its miss on each unseen day.

A random forest given temperature, day type and daylight. Its history runs back from 30 September 2024 and it is marked on the 365
days that follow, as in scripts/maths/fit.py, which has to run first.
Run: uv run --no-project --python 3.11 --with pandas --with numpy --with scikit-learn scripts/machine-learning/build.py
"""
import json
import sys
from pathlib import Path

import numpy as np
from sklearn.ensemble import RandomForestRegressor

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts/maths"))
from data import days  # noqa: E402

d = days()
IN = ["temp", "off", "light"]
past, te = d.loc[:"2024-09-30"], d.loc["2024-10-01":"2025-09-30"]
yt, work = te.gw.to_numpy(), (te.off == 0).to_numpy()
pub = json.loads((ROOT / "scripts/maths/cache/learning.json").read_text())
grid = np.arange(-1, 24, 1.0)
near = np.exp(-0.5 * ((grid[:, None] - te.temp.to_numpy()[work]) / 1.2) ** 2)   # average of the model's answers for days near each temperature
near /= near.sum(axis=1, keepdims=True)
slot = np.clip((te.temp.round(1) + 3) // 3, 0, 8).astype(int).to_numpy()   # nine 3-degree bins from -3 °C, cut on the tenths the page draws
jan = te.index.month == 1
said = lambda n: RandomForestRegressor(500, min_samples_leaf=3, random_state=1, n_jobs=4).fit(past[IN].iloc[-n:], past.gw.iloc[-n:]).predict(te[IN])

steps = []
for n in range(15, 361, 15):
    p = said(n)
    out_by = abs(yt - p) / yt * 100
    assert round(float(out_by.mean()), 2) == pub["miss_pct"][pub["days_seen"].index(n)], (n, out_by.mean())
    steps.append({"n": n, "miss": round(float(out_by.mean()), 3), "line": [round(float(v), 1) for v in near @ p[work]], "by": [round(float(out_by[slot == k].mean()), 1) for k in range(9)],
                  "mae": round(float(abs(yt - p).mean()), 3), "bias": round(float((yt - p).mean()), 3), "r2": round(float(1 - np.square(yt - p).sum() / np.square(yt - yt.mean()).sum()), 3), "jan": round(float(p[jan].mean()), 2)})
longer = []   # past the end of the slider, for what a second and third year add
for n in (450, 540, 730, 900, 1096):
    miss = float((abs(yt - said(n)) / yt).mean() * 100)
    assert round(miss, 2) == pub["miss_pct"][pub["days_seen"].index(n)], (n, miss)
    longer.append([n, round(miss, 3)])
full = RandomForestRegressor(500, min_samples_leaf=3, random_state=1, n_jobs=4).fit(past[IN].iloc[-366:], past.gw.iloc[-366:])
p, own = full.predict(te[IN]), full.predict(past[IN].iloc[-366:])
day = np.abs(yt - p) / yt * 100
own_gw = past.gw.iloc[-366:].to_numpy()


def summary(actual, forecast):
    """Return days, average miss, median and 90th percentile in %, days over 5%, then bias and RMSE in GW and R²."""
    m = actual - forecast
    size = np.abs(m) / actual * 100
    return [len(m), *(round(float(v), 4) for v in (size.mean(), np.median(size), np.percentile(size, 90))), int((size > 5).sum()), *(round(float(v), 3) for v in (m.mean(), np.sqrt(np.square(m).mean()), 1 - np.square(m).sum() / np.square(actual - actual.mean()).sum()))]


# the program in the text that only remembers: repeat the most similar of the same 366 days, on the same three facts, each in units of its own spread
book = past[IN].iloc[-366:]
scaled = lambda x: ((x[IN] - book.mean()) / book.std()).to_numpy()
recall = lambda x: own_gw[np.square(scaled(x)[:, None] - scaled(book)[None]).sum(axis=2).argmin(axis=1)]
by_heart = [round(float((np.abs(g - recall(x)) / g).mean() * 100), 1) for g, x in ((own_gw, book), (yt, te))]
assert by_heart == [0.0, 3.9], by_heart

print("miss on its own year", (np.abs(past.gw.iloc[-366:] - own) / past.gw.iloc[-366:] * 100).mean().round(4), past.index[-366].date())
print("miss on the year it hadn't seen", day.mean().round(2), "worst", te.index[day.argmax()].date(), day.max().round(1), "said", p[day.argmax()].round(1), "used", yt[day.argmax()].round(1))
out = {"grid": grid.astype(int).tolist(), "steps": steps, "test": {"temp": te.temp[work].round(1).tolist(), "gw": te.gw[work].round(1).tolist()},
       "avg": [round(float((np.abs(past.gw.iloc[-366:] - own) / past.gw.iloc[-366:] * 100).mean()), 4), round(float(day.mean()), 4)], "own": own.round(2).tolist(), "next": {"said": p.round(2).tolist(), "used": yt.round(2).tolist()},
       "stats": [summary(own_gw, own), summary(yt, p)], "bins": np.bincount(slot, minlength=9).tolist(), "january": round(float(yt[jan].mean()), 2), "rival": round(float((abs(yt - te.lag7) / yt).mean() * 100), 3), "longer": longer}
s = json.dumps(out, separators=(",", ":"))
f = ROOT / "src/articles/machine-learning/data.json"
f.write_text(s)
