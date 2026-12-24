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
said = lambda n: RandomForestRegressor(500, min_samples_leaf=3, random_state=1, n_jobs=4).fit(past[IN].iloc[-n:], past.gw.iloc[-n:]).predict(te[IN])

steps = []
for n in range(15, 361, 15):
    p = said(n)
    miss = round(float((abs(yt - p) / yt).mean() * 100), 2)
    assert miss == pub["miss_pct"][pub["days_seen"].index(n)], (n, miss)
    steps.append({"n": n, "miss": miss, "line": [round(float(v), 1) for v in near @ p[work]]})
full = RandomForestRegressor(500, min_samples_leaf=3, random_state=1, n_jobs=4).fit(past[IN].iloc[-366:], past.gw.iloc[-366:])
p, own = full.predict(te[IN]), full.predict(past[IN].iloc[-366:])
day = np.abs(yt - p) / yt * 100
print("miss on its own year", (np.abs(past.gw.iloc[-366:] - own) / past.gw.iloc[-366:] * 100).mean().round(4), past.index[-366].date())
print("miss on the year it hadn't seen", day.mean().round(2), "worst", te.index[day.argmax()].date(), day.max().round(1), "said", p[day.argmax()].round(1), "used", yt[day.argmax()].round(1))
out = {"grid": grid.astype(int).tolist(), "steps": steps, "test": {"temp": te.temp[work].round(1).tolist(), "gw": te.gw[work].round(1).tolist()},
       "avg": [round(float((np.abs(past.gw.iloc[-366:] - own) / past.gw.iloc[-366:] * 100).mean()), 4), round(float(day.mean()), 4)], "own": own.round(1).tolist(), "next": {"said": p.round(1).tolist(), "used": yt.round(1).tolist()}}
s = json.dumps(out, separators=(",", ":"))
f = ROOT / "src/articles/machine-learning/data.json"
f.write_text(s)
