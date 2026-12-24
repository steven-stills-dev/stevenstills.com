"""Write src/articles/trees-and-forests/data.json: the staircases of one growing tree, and of a growing forest.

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


one = []
for questions in (1, 2, 5, 9, 19, 49, 99, 199, 365):
    t = DecisionTreeRegressor(max_leaf_nodes=questions + 1, min_samples_leaf=5 if questions in (5, 9) else 1, random_state=1).fit(X, y)
    one.append({"questions": questions, "seen": round(miss(y, t.predict(X)), 1), "after": round(miss(y2, t.predict(X2)), 1), **stairs(t.predict(WORKING))})

forest = RandomForestRegressor(500, min_samples_leaf=5, random_state=1, n_jobs=4).fit(X, y)
on_line = np.array([t.predict(WORKING.to_numpy()) for t in forest.estimators_])
on_after = np.array([t.predict(X2.to_numpy()) for t in forest.estimators_])
alone = np.array([miss(y2, p) for p in on_after])
many = []
for n in (1, 2, 3, 5, 10, 20, 100, 500):
    saw = np.zeros(len(X), int)
    saw[forest.estimators_samples_[n - 1]] = 1
    many.append({"trees": n, "after": round(miss(y2, on_after[:n].mean(axis=0)), 2), "saw": "".join(map(str, saw)),
                 "newest": stairs(on_line[n - 1]), "average": stairs(on_line[:n].mean(axis=0))})

# the same fits as the research notes
scores = json.loads((RES / "scores.json").read_text())
five = next(o for o in one if o["questions"] == 5)
assert [round(e, 1) for e in five["at"]] == [-3, 5.6, 5.6, 11, 11, 24] and five["values"] == [35.79, 35.79, 31.99, 31.99, 27.84, 27.84]
two = scores["two_inputs"]["models"]
assert next(o for o in one if o["questions"] == 9)["after"] == round(two["tree"]["mape"], 1) and many[-1]["after"] == two["forest"]["mape"]
print([(o["questions"], o["seen"], o["after"], len(o["at"])) for o in one])
print([(m["trees"], m["after"], m["saw"].count("1"), len(m["newest"]["at"]), len(m["average"]["at"])) for m in many])
print("alone: mean %.2f, lowest %.2f, highest %.2f, better than the forest: %d of 500" % (alone.mean(), alone.min(), alone.max(), (alone < many[-1]["after"]).sum()))
print("share of days seen, average of 500 trees: %.3f" % np.mean([len(set(s)) / 366 for s in forest.estimators_samples_]))
print("forest at -8, working day: %.1f" % forest.predict(pd.DataFrame({"temp": [-8.0], "off": [0]}))[0])

out = ROOT / "src/articles/trees-and-forests/data.json"
out.write_text(json.dumps({"one": one, "forest": many, "trees": [stairs(p) for p in on_line[:20]]}, separators=(",", ":")))
print(out, out.stat().st_size, "bytes")
