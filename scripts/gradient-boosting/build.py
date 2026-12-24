"""Write src/articles/gradient-boosting/data.json: six days being corrected, and the forecast after more and more rounds.

Checks itself against scripts/maths/fit.py, which has to run first.
Run: uv run --no-project --python 3.11 --with pandas --with numpy --with scikit-learn scripts/gradient-boosting/build.py
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor

ROOT = Path(__file__).resolve().parents[2]
RES = ROOT / "scripts/maths/cache"
sys.path.insert(0, str(ROOT / "scripts/maths"))
from data import days  # noqa: E402

d = days()
seen, after = d.loc["2023-10-01":"2024-09-30"], d.loc["2024-10-01":"2025-09-30"]
X, y, X2, y2 = seen[["temp", "off"]], seen.gw.to_numpy(), after[["temp", "off"]], after.gw.to_numpy()
EDGE = np.round(np.arange(-3, 24.005, 0.01), 2)
WORKING = pd.DataFrame({"temp": (EDGE[:-1] + EDGE[1:]) / 2, "off": 0})
SIX = ["2024-01-17", "2024-01-31", "2023-10-17", "2024-09-30", "2024-09-19", "2024-08-01"]
EARLY, LONG = (0, 1, 2, 3, 5, 10, 20, 40, 60), (0, 1, 2, 5, 10, 20, 60, 200, 2000)


def miss(actual, forecast):
    """Return the average miss as a percentage of demand."""
    return float((np.abs(actual - forecast) / actual).mean() * 100)


def stairs(level):
    """Turn a level for every tenth of a degree into the corners of a staircase."""
    level = np.round(level, 2)
    at, values = [float(EDGE[0])], [float(level[0])]
    for i in range(1, len(level)):
        if level[i] != level[i - 1]:
            at += [float(EDGE[i])] * 2
            values += [float(level[i - 1]), float(level[i])]
    return {"at": at + [float(EDGE[-1])], "values": values + [float(level[-1])]}


def boosted(rate, rounds):
    """Fit small two-question trees one after another, keeping `rate` of each."""
    return GradientBoostingRegressor(n_estimators=rounds, learning_rate=rate, max_depth=2, min_samples_leaf=5, random_state=1).fit(X, y)


def staged(model, rows):
    """List the forecast after 0, 1, 2, ... rounds."""
    return [np.full(len(rows), y.mean()), *model.staged_predict(rows)]


runs = []
for rate in (0.1, 1.0):
    m = boosted(rate, max(LONG))
    line, own, new = staged(m, WORKING), staged(m, X), staged(m, X2)
    runs.append([{"rounds": n, "seen": round(miss(y, own[n]), 2), "after": round(miss(y2, new[n]), 2), **stairs(line[n])} for n in LONG])
    if rate == 0.1:
        six = staged(m, seen.loc[SIX, ["temp", "off"]])
        picks = [{"day": pd.Timestamp(s).strftime("%-d %b"), "temp": round(float(seen.temp[s]), 1), "gw": round(float(seen.gw[s]), 2)} for s in SIX]
        early = [{"rounds": n, "forecast": six[n].round(2).tolist(), "step": (six[n] - six[n - 1]).round(2).tolist() if n else None} for n in EARLY]

known = json.loads((RES / "boost.json").read_text())
two = json.loads((RES / "scores.json").read_text())["two_inputs"]["models"]["boosting"]["mape"]
assert next(r for r in runs[0] if r["rounds"] == 60)["after"] == two
assert round(picks[0]["gw"] - early[0]["forecast"][0], 2) == 9.17 and round(picks[0]["gw"] - early[-1]["forecast"][0], 2) == 0.73
print(picks)
for e in early:
    print(e, [round(p["gw"] - f, 2) for p, f in zip(picks, e["forecast"])])
for r in runs:
    print([(o["rounds"], o["seen"], o["after"], len(o["at"])) for o in r])

out = ROOT / "src/articles/gradient-boosting/data.json"
out.write_text(json.dumps({"days": picks, "early": early, "tenth": runs[0], "all": runs[1]}, separators=(",", ":")))
print(out, out.stat().st_size, "bytes")
