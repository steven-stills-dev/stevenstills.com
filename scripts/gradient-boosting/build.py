"""Write src/articles/gradient-boosting/data.json: six days being corrected, the forecast after more and more rounds, what each
scores on the days it learned from, on days hidden from it and on the year after, and the regressions it is up against.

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
CURVE = (0, 1, 2, 3, 4, 5, 7, 10, 15, 20, 30, 40, 60, 80, 100, 150, 200, 300, 400, 500, 700, 1000, 1500, 2000)  # rounds the score curves mark
WORK = seen.off.to_numpy() == 0  # the days the scatter draws
BLOCK = np.arange(len(X)) * 6 // len(X)  # six runs of 61 days, about two months each, as fit.py hides them


def miss(actual, forecast):
    """Return the average miss as a percentage of demand."""
    return float((np.abs(actual - forecast) / actual).mean() * 100)


def marks(actual, forecast):
    """Return the average size of a miss and the average miss, demand minus forecast, in GW, and the share of demand's ups and downs explained."""
    e = actual - forecast
    return {"mae": round(float(np.abs(e).mean()), 2), "bias": round(float(e.mean()), 2) + 0.0, "r2": round(1 - float(np.square(e).sum() / np.square(actual - actual.mean()).sum()), 2) + 0.0}


def stairs(level):
    """Turn a level for every tenth of a degree into the corners of a staircase."""
    level = np.round(level, 2)
    at, values = [float(EDGE[0])], [float(level[0])]
    for i in range(1, len(level)):
        if level[i] != level[i - 1]:
            at += [float(EDGE[i])] * 2
            values += [float(level[i - 1]), float(level[i])]
    return {"at": at + [float(EDGE[-1])], "values": values + [float(level[-1])]}


def boosted(rate, rounds, rows=slice(None)):
    """Fit small two-question trees one after another, keeping `rate` of each."""
    return GradientBoostingRegressor(n_estimators=rounds, learning_rate=rate, max_depth=2, min_samples_leaf=5, random_state=1).fit(X[rows], y[rows])


def staged(model, rows, start=y.mean()):
    """List the forecast after 0, 1, 2, ... rounds."""
    return [np.full(len(rows), start), *model.staged_predict(rows)]


def hidden(rate, rounds):
    """List the forecast of every day after 0, 1, 2, ... rounds by a model grown without its block of days."""
    guess = np.empty((rounds + 1, len(X)))
    for k in range(6):
        away = BLOCK == k
        guess[:, away] = staged(boosted(rate, rounds, ~away), X[away], y[~away].mean())
    return guess


runs, curves, lowest = [], [], []
for rate in (0.1, 1.0):
    m = boosted(rate, max(LONG))
    line, own, new = staged(m, WORKING), staged(m, X), staged(m, X2)
    score = [[miss(a, f) for f in every] for a, every in ((y, own), (y, hidden(rate, max(LONG))), (y2, new))]
    named = lambda n: {k: round(v[n], 5) for k, v in zip(("seen", "hidden", "after"), score)}
    runs.append([{"rounds": n, **named(n), "onSeen": marks(y, own[n]), "onAfter": marks(y2, new[n]), "fitted": own[n][WORK].round(2).tolist(), **stairs(line[n])} for n in LONG])
    curves.append([{"n": n, **named(n)} for n in CURVE])
    lowest.append([int(np.argmin(v)) for v in score[1:]])
    if rate == 0.1:
        six = staged(m, seen.loc[SIX, ["temp", "off"]])
        picks = [{"day": pd.Timestamp(s).strftime("%-d %b"), "temp": round(float(seen.temp[s]), 1), "gw": round(float(seen.gw[s]), 2)} for s in SIX]
        early = [{"rounds": n, "forecast": six[n].round(2).tolist(), "step": (six[n] - six[n - 1]).round(2).tolist() if n else None} for n in EARLY]
        paths = [[round(float(f[k]), 2) for f in six[:max(EARLY) + 1]] for k in range(len(SIX))]

known = json.loads((RES / "boost.json").read_text())
scores = json.loads((RES / "scores.json").read_text())
two, seven = scores["two_inputs"]["models"], scores["seven_inputs"]["models"]
against = [{"name": name, "learned": learned, "mape": m["mape"], "low": m["mape_ci95"][0], "high": m["mape_ci95"][1], "mae": m["mae_gw"]} for name, learned, m in (
    ("Repeating last week", None, two["last_week"]), ("Regression, two facts", 366, two["line_with_bend"]), ("Boosting, two facts", 366, two["boosting"]),
    ("Regression, seven facts", 1096, seven["line_with_bend"]), ("Boosting, seven facts", 1096, seven["boosting"]))]
sixty = next(r for r in runs[0] if r["rounds"] == 60)
assert round(sixty["after"], 2) == two["boosting"]["mape"] and sixty["onAfter"]["mae"] == two["boosting"]["mae_gw"]
assert set(LONG) <= set(CURVE) and all(len(r["fitted"]) == 253 for run in runs for r in run)
# the text: small steps stop helping at about 60 trees and whole trees at seven, on hidden days and on the year after alike
print("lowest on hidden days and on the year after, any round:", lowest)
assert all(50 <= n <= 70 for n in lowest[0]) and all(7 <= n <= 9 for n in lowest[1])
assert [min(c, key=lambda o: o[k])["n"] for c in curves for k in ("hidden", "after")] == [60, 60, 7, 7]
assert round(picks[0]["gw"] - early[0]["forecast"][0], 2) == 9.17 and round(picks[0]["gw"] - early[-1]["forecast"][0], 2) == 0.73
print(picks)
for e in early:
    print(e, [round(p["gw"] - f, 2) for p, f in zip(picks, e["forecast"])])
for r in runs:
    print([(o["rounds"], o["seen"], o["hidden"], o["after"], len(o["at"])) for o in r])

# boosting less the regression, both marked on the same draw of weeks each time
duel = [{"facts": facts, "points": d["points"], "low": d["ci95"][0], "high": d["ci95"][1]} for facts, d in ((k, scores[k.replace(" facts", "_inputs")]["boosting_minus_line_with_bend"]) for k in ("two facts", "seven facts"))]
assert duel[1]["low"] == -0.51 and duel[1]["high"] == -0.07  # as the text says
out = ROOT / "src/articles/gradient-boosting/data.json"
out.write_text(json.dumps({"days": picks, "early": early, "paths": paths, "tenth": runs[0], "all": runs[1], "curves": {"tenth": curves[0], "all": curves[1]}, "against": against, "duel": duel}, separators=(",", ":")))
print(out, out.stat().st_size, "bytes")
