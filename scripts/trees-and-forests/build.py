"""Write src/articles/trees-and-forests/data.json: the staircases of one growing tree and of a growing forest, what each forecasts
for the days it learned from, and what each scores on those days, on days hidden from it and on the year after.

Checks itself against scripts/maths/fit.py, which has to run first.
Run: uv run --no-project --python 3.11 --with pandas --with numpy --with scikit-learn scripts/trees-and-forests/build.py
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.tree import DecisionTreeRegressor

ROOT = Path(__file__).resolve().parents[2]
RES = ROOT / "scripts/maths/cache"
sys.path.insert(0, str(ROOT / "scripts/maths"))
from data import days  # noqa: E402

d = days()
seen, after = d.loc["2023-10-01":"2024-09-30"], d.loc["2024-10-01":"2025-09-30"]
X, y, X2, y2 = seen[["temp", "off"]], seen.gw.to_numpy(), after[["temp", "off"]], after.gw.to_numpy()
EDGE = np.round(np.arange(-3, 24.005, 0.01), 2)
WORKING = pd.DataFrame({"temp": (EDGE[:-1] + EDGE[1:]) / 2, "off": 0})
WORK = seen.off.to_numpy() == 0  # the days the scatters draw
BLOCK = np.arange(len(X)) * 6 // len(X)  # six runs of 61 days, about two months each, as fit.py hides them


def miss(actual, forecast):
    """Return the average miss as a percentage of demand."""
    return float((np.abs(actual - forecast) / actual).mean() * 100)


def marks(actual, forecast):
    """Return the average size of a miss and the average miss, demand minus forecast, in GW, and the share of demand's ups and downs explained."""
    e = actual - forecast
    return {"mae": round(float(np.abs(e).mean()), 2), "bias": round(float(e.mean()), 2) + 0.0, "r2": round(1 - float(np.square(e).sum() / np.square(actual - actual.mean()).sum()), 2)}


def report(on_seen, on_after):
    """Return a model's scores on every day of both years, days off included, and its forecast for each working day it learned from."""
    return {"seen": round(miss(y, on_seen), 5), "after": round(miss(y2, on_after), 5), "onSeen": marks(y, on_seen), "onAfter": marks(y2, on_after), "fitted": on_seen[WORK].round(2).tolist()}


def hidden(make):
    """Return the average miss on hidden days: the model is grown six times, each time without one block, and marked on that block."""
    guess = np.empty(len(X))
    for k in range(6):
        guess[BLOCK == k] = make().fit(X[BLOCK != k], y[BLOCK != k]).predict(X[BLOCK == k])
    return miss(y, guess)


def stairs(level):
    """Turn a level for every tenth of a degree into the corners of a staircase."""
    level = np.round(level, 2)
    at, values = [float(EDGE[0])], [float(level[0])]
    for i in range(1, len(level)):
        if level[i] != level[i - 1]:
            at += [float(EDGE[i])] * 2
            values += [float(level[i - 1]), float(level[i])]
    return {"at": at + [float(EDGE[-1])], "values": values + [float(level[-1])]}


one = []
for questions in (1, 2, 5, 9, 19, 49, 99, 199, 365):
    make = lambda: DecisionTreeRegressor(max_leaf_nodes=questions + 1, min_samples_leaf=5 if questions in (5, 9) else 1, random_state=1)
    t = make().fit(X, y)
    one.append({"questions": questions, "hidden": round(hidden(make), 5), **report(t.predict(X), t.predict(X2)), **stairs(t.predict(WORKING))})
    if questions == 5:  # which of its six tubes each day lands in, highest forecast first
        levels = np.unique(t.predict(X))[::-1]
        leaf = np.searchsorted(-levels, -t.predict(X))

forest = RandomForestRegressor(500, min_samples_leaf=5, random_state=1, n_jobs=4).fit(X, y)
on_line = np.array([t.predict(WORKING.to_numpy()) for t in forest.estimators_])
on_seen = np.array([t.predict(X.to_numpy()) for t in forest.estimators_])
on_after = np.array([t.predict(X2.to_numpy()) for t in forest.estimators_])
alone = np.array([miss(y2, p) for p in on_after])
drawn = np.array([np.bincount(s, minlength=len(X)) for s in forest.estimators_samples_])  # how many times each tree was shown each day


def unseen(n):
    """Return the average miss when each day is forecast only by the trees, of the first n, it was hidden from. None until every day has one."""
    away = drawn[:n] == 0
    return round(miss(y, (on_seen[:n] * away).sum(axis=0) / away.sum(axis=0)), 5) if away.any(axis=0).all() else None


many = []
for n in (1, 2, 3, 5, 10, 20, 100, 500):
    many.append({"trees": n, **report(on_seen[:n].mean(axis=0), on_after[:n].mean(axis=0)), "saw": "".join(map(str, drawn[n - 1])),
                 "newest": stairs(on_line[n - 1]), "average": stairs(on_line[:n].mean(axis=0))})

# the same forest at more sizes, with the scores that hold 19 in 20 of 2,000 random picks of that many trees (repeats allowed, or the picks
# would all agree as they neared 500): at one tree, each of the 500 alone
rng, grow = np.random.default_rng(1), []
for n in (1, 2, 3, 4, 5, 7, 10, 15, 20, 30, 50, 70, 100, 150, 200, 300, 500):
    luck = alone if n == 1 else [miss(y2, on_after[rng.choice(500, n)].mean(axis=0)) for _ in range(2000)]
    grow.append({"n": n, "seen": round(miss(y, on_seen[:n].mean(axis=0)), 5), "hidden": unseen(n), "after": round(miss(y2, on_after[:n].mean(axis=0)), 5), "low": round(float(np.quantile(luck, 0.025)), 2), "high": round(float(np.quantile(luck, 0.975)), 2)})

# the same fits as the research notes
scores = json.loads((RES / "scores.json").read_text())
five = next(o for o in one if o["questions"] == 5)
assert [round(e, 1) for e in five["at"]] == [-3, 5.6, 5.6, 11, 11, 24] and five["values"] == [35.79, 35.79, 31.99, 31.99, 27.84, 27.84]
two = scores["two_inputs"]["models"]
nine = next(o for o in one if o["questions"] == 9)
for ours, theirs in ((nine, two["tree"]), (many[-1], two["forest"])):
    assert round(ours["after"], 2) == theirs["mape"] and ours["onAfter"]["mae"] == theirs["mae_gw"]
assert all(len(o["fitted"]) == 253 for o in one + many) and one[-1]["seen"] == 0 and one[-1]["fitted"] == y[WORK].round(2).tolist()
assert min(one, key=lambda o: o["hidden"]) is min(one, key=lambda o: o["after"]) is nine  # hiding days picks the tree that did best on the year after
assert np.bincount(leaf).tolist() == [35, 16, 104, 43, 114, 54]  # the days in fit.py's small tree
assert {m["trees"] for m in many} <= {g["n"] for g in grow} and all(g["low"] <= round(g["after"], 2) <= g["high"] for g in grow)
print([(o["questions"], o["seen"], o["hidden"], o["after"], len(o["at"])) for o in one])
print([(m["trees"], m["after"], len(X) - m["saw"].count("0"), len(m["newest"]["at"]), len(m["average"]["at"])) for m in many])
for g in grow:
    print(g)
print("alone: mean %.2f, lowest %.2f, highest %.2f, better than the forest: %d of 500" % (alone.mean(), alone.min(), alone.max(), (alone < many[-1]["after"]).sum()))
print("share of days seen, average of 500 trees: %.3f" % np.mean([len(set(s)) / 366 for s in forest.estimators_samples_]))
print("forest at -8, working day: %.1f" % forest.predict(pd.DataFrame({"temp": [-8.0], "off": [0]}))[0])

out = ROOT / "src/articles/trees-and-forests/data.json"
refs = {"line": two["line"]["mape"], "bent": two["line_with_bend"]["mape"]}  # what the two regressions scored on the year after
out.write_text(json.dumps({"one": one, "leaf": "".join(map(str, leaf)), "forest": many, "grow": grow, "alone": [round(float(alone.min()), 2), round(float(alone.max()), 2)], "refs": refs, "trees": [stairs(p) for p in on_line[:20]]}, separators=(",", ":")))
print(out, out.stat().st_size, "bytes")
