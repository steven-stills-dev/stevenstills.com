"""Fit every model the maths articles explain to one shared set of days and save the numbers the articles quote.

The models learn from 1 October 2023 to 30 September 2024 (366 days) and are marked on the 365 days that follow. Settings are
chosen by cross-validation inside the days they learn from; the year they are marked on is never used to choose anything. They
are given the temperature that occurred, so a live forecast would do worse.

Writes the dots every figure shares to src/data/maths/ and the results to scripts/maths/cache/, where each article's own
build.py checks its figures against them.
Run: uv run --no-project --python 3.11 --with pandas --with numpy --with scikit-learn scripts/maths/fit.py
"""
import json
import warnings
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.compose import TransformedTargetRegressor
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.exceptions import ConvergenceWarning
from sklearn.linear_model import LinearRegression, QuantileRegressor
from sklearn.neural_network import MLPRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeRegressor

from data import days

warnings.filterwarnings("ignore", category=ConvergenceWarning)
OUT = Path(__file__).resolve().parent / "cache"
SITE = OUT.parents[2] / "src/data/maths"
TWO = ["temp", "off"]
GRID = np.round(np.arange(-3.0, 24.01, 0.25), 2)  # the temperatures every curve is drawn at
r = lambda a, n=2: [round(float(v), n) + 0.0 for v in a]  # + 0.0 turns -0.0 into 0.0


def save(name, obj):
    """Write one set of results as JSON."""
    OUT.mkdir(exist_ok=True)
    (OUT / f"{name}.json").write_text(json.dumps(obj, separators=(",", ":")))


def mae(y, p):
    return float(np.abs(y - p).mean())


def mape(y, p):
    return float((np.abs(y - p) / y).mean() * 100)


def grid(off):
    """Return the drawing grid as model input, for a working day (0) or a day off (1)."""
    return pd.DataFrame({"temp": GRID, "off": off})


def choose(make, options, X, y, folds=6):
    """Return the option with the lowest cross-validated error over contiguous blocks of the training days."""
    block = np.arange(len(X)) * folds // len(X)
    err = [np.mean([mae(y[block == k], make(o).fit(X[block != k], y[block != k]).predict(X[block == k])) for k in range(folds)]) for o in options]
    return options[int(np.argmin(err))]


def hinge(X, t0):
    """Return heating degrees below t0 and the day type."""
    return np.c_[np.maximum(0, t0 - X.temp), X.off]


def week_boot(n, reps=4000, seed=1):
    """Return resampled day indices, drawn in whole weeks so neighbouring days stay together."""
    rng = np.random.default_rng(seed)
    starts = rng.integers(0, n - 6, size=(reps, n // 7))
    return (starts[:, :, None] + np.arange(7)).reshape(reps, -1)


def ci(a, n=2):
    return r(np.percentile(a, [2.5, 97.5]), n)


def net(hidden, seed):
    return TransformedTargetRegressor(make_pipeline(StandardScaler(), MLPRegressor(hidden_layer_sizes=hidden, activation="relu", solver="lbfgs", alpha=1.0, max_iter=5000, random_state=seed)), transformer=StandardScaler())


d = days()
tr, te = d.loc["2023-10-01":"2024-09-30"], d.loc["2024-10-01":"2025-09-30"]
assert len(tr) == 366 and len(te) == 365
X, y, Xt, yt = tr[TWO], tr.gw.to_numpy(), te[TWO], te.gw.to_numpy()

# ---------- the shared dots ----------
(SITE / "days.json").write_text(json.dumps({"start": "2023-10-01", "temp": r(tr.temp, 1), "gw": r(tr.gw), "off": tr.off.tolist()}, separators=(",", ":")))
(SITE / "grid.json").write_text(json.dumps(GRID.tolist(), separators=(",", ":")))

# ---------- linear regression ----------
lin = LinearRegression().fit(X, y)
b0, (b1, b2) = lin.intercept_, lin.coef_
one = LinearRegression().fit(X[["temp"]], y)
idx = week_boot(len(tr))
boots = np.array([np.linalg.lstsq(np.c_[np.ones(len(i)), X.to_numpy()[i]], y[i], rcond=None)[0] for i in idx])
t0 = min(np.arange(10, 20.01, 0.25), key=lambda t: np.square(y - LinearRegression().fit(hinge(X, t), y).predict(hinge(X, t))).sum())
bend = LinearRegression().fit(hinge(X, t0), y)
slopes = np.round(np.arange(-1.4, 0.41, 0.1), 2)
resid = y - lin.predict(X)
order = X.temp.to_numpy().argsort()
show = [order[k] for k in (3, 60, 150, 215, 290, 362)]  # six days spread from cold to warm
save("linear", {
    "formula": {"start_gw": round(b0, 2), "per_degree": round(b1, 3), "day_off": round(b2, 2)},
    "ci95": {"start_gw": ci(boots[:, 0]), "per_degree": ci(boots[:, 1], 3), "day_off": ci(boots[:, 2])},
    "one_input": {"start_gw": round(one.intercept_, 2), "per_degree": round(one.coef_[0], 3), "r2": round(one.score(X[["temp"]], y), 3)},
    "r2_train": round(lin.score(X, y), 3), "r2_test": round(lin.score(Xt, yt), 3),
    "test": {"mae_gw": round(mae(yt, lin.predict(Xt)), 2), "mape": round(mape(yt, lin.predict(Xt)), 2)},
    "bend": {"at_deg_c": float(t0), "flat_gw": round(bend.intercept_, 2), "per_degree_below": round(bend.coef_[0], 3), "day_off": round(bend.coef_[1], 2),
             "test_mae_gw": round(mae(yt, bend.predict(hinge(Xt, t0))), 2), "test_mape": round(mape(yt, bend.predict(hinge(Xt, t0))), 2)},
    "six_days": [{"date": str(tr.index[k].date()), "temp": round(X.temp.iloc[k], 1), "off": int(X.off.iloc[k]), "gw": round(y[k], 2), "line": round(y[k] - resid[k], 2), "miss": round(resid[k], 2)} for k in show],
    "bowl": {"per_degree": r(slopes, 1), "mean_squared_miss": r([np.square((y - b2 * X.off - s * X.temp) - (y - b2 * X.off - s * X.temp).mean()).mean() for s in slopes])},
})

# ---------- one decision tree ----------
leaves = choose(lambda n: DecisionTreeRegressor(max_leaf_nodes=n, min_samples_leaf=5, random_state=1), [2, 3, 4, 5, 6, 8, 10, 12, 16, 24, 32], X, y)
small = DecisionTreeRegressor(max_leaf_nodes=6, min_samples_leaf=5, random_state=1).fit(X, y)  # small enough to print
tree = DecisionTreeRegressor(max_leaf_nodes=leaves, min_samples_leaf=5, random_state=1).fit(X, y)
q = small.tree_


def node(i):
    """Return one node of the small tree as a question or an answer."""
    out = {"days": int(q.n_node_samples[i]), "gw": round(float(q.value[i][0][0]), 1)}
    if q.children_left[i] != -1:
        out |= {"ask": "colder" if q.feature[i] == 0 else "working day", "than": round(float(q.threshold[i]), 1) if q.feature[i] == 0 else None, "yes": node(q.children_left[i]), "no": node(q.children_right[i])}
    return out


sizes = [2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256, 366]
grow = [DecisionTreeRegressor(max_leaf_nodes=n, random_state=1).fit(X, y) for n in sizes]
save("tree", {"tree": node(0), "grid": GRID.tolist(), "steps_working": r(small.predict(grid(0))), "steps_off": r(small.predict(grid(1))),
              "chosen_leaves": leaves, "size_curve": {"leaves": [int(g.get_n_leaves()) for g in grow], "train_mae": r([mae(y, g.predict(X)) for g in grow]), "test_mae": r([mae(yt, g.predict(Xt)) for g in grow])}})

# ---------- random forest ----------
mf = lambda leaf: RandomForestRegressor(500, min_samples_leaf=leaf, random_state=1, n_jobs=4)
leaf = choose(mf, [1, 3, 5, 8, 12, 20], X, y)
forest = mf(leaf).fit(X, y)
rough = RandomForestRegressor(500, min_samples_leaf=1, random_state=1, n_jobs=4).fit(X, y)  # fully grown trees show the averaging best
each = np.array([t.predict(Xt.to_numpy()) for t in rough.estimators_])
rng = np.random.default_rng(1)
counts = [1, 2, 3, 5, 10, 20, 50, 100, 200, 500]
avg = [np.mean([mae(yt, each[rng.choice(500, n, replace=False)].mean(axis=0)) for _ in range(40 if n < 500 else 1)]) for n in counts]
save("forest", {"chosen_min_days_per_leaf": leaf, "grid": GRID.tolist(),
                "eight_trees_working": [r(t.predict(grid(0).to_numpy()), 1) for t in rough.estimators_[:8]],
                "average_working": r(forest.predict(grid(0))), "average_off": r(forest.predict(grid(1))), "rough_average_working": r(rough.predict(grid(0))),
                "share_of_days_each_tree_sees": round(float(np.mean([len(np.unique(t)) for t in rough.estimators_samples_]) / len(X)), 3),
                "trees_curve": {"trees": counts, "test_mae": r(avg, 3)}})

# ---------- gradient boosting ----------
mg = lambda n: GradientBoostingRegressor(n_estimators=n, learning_rate=0.1, max_depth=2, min_samples_leaf=5, random_state=1)
rounds = choose(mg, [10, 20, 30, 40, 60, 80, 120, 200, 400], X, y)
long = mg(2000).fit(X, y)
stg = lambda Z: [np.full(len(Z), y.mean())] + list(long.staged_predict(Z))  # round 0 is the average of every day
sw, so, st, ss = stg(grid(0)), stg(grid(1)), stg(X), stg(Xt)
marks = [0, 1, 2, 5, 10, 20, 40, 80, 200, 500, 1000, 2000]
pics = [0, 1, 5, 20, rounds]
save("boost", {"chosen_rounds": rounds, "learning_rate": 0.1, "grid": GRID.tolist(), "rounds_drawn": pics,
               "curves_working": [r(sw[n]) for n in pics], "curves_off": [r(so[n]) for n in pics],
               "leftover_six_days": [{"date": str(tr.index[k].date()), "temp": round(X.temp.iloc[k], 1), "gw": round(y[k], 2), "miss_at": r([y[k] - st[n][k] for n in pics])} for k in show],
               "round_curve": {"round": marks, "train_mae": r([mae(y, st[n]) for n in marks]), "test_mae": r([mae(yt, ss[n]) for n in marks])}})

# ---------- neural network ----------
size = choose(lambda h: net((h,), 1), [1, 2, 3, 4, 6, 8, 16], X, y)
# three neurons: of 150 random starts this is one of the best fits (within 1% of the best) and the easiest to read
starts = [net((3,), k).fit(X, y) for k in range(150)]
fits = [np.square(y - m.predict(X)).mean() for m in starts]
tiny = starts[95]
assert fits[95] < 1.01 * min(fits), "the readable network must fit as well as the best one"
(sc, nn), ty = (tiny.regressor_[0], tiny.regressor_[1]), tiny.transformer_
sy, my = float(ty.scale_[0]), float(ty.mean_[0])
w_in, v_out = nn.coefs_[0] / sc.scale_[:, None], nn.coefs_[1][:, 0] * sy  # back to degrees and GW
b_in, start = nn.intercepts_[0] - (sc.mean_ / sc.scale_) @ nn.coefs_[0], my + sy * float(nn.intercepts_[1][0])
adds = lambda off: np.maximum(0, np.c_[GRID, np.full(len(GRID), off)] @ w_in + b_in) * v_out  # what each neuron adds, in GW
for off in (0, 1):
    assert np.allclose(start + adds(off).sum(axis=1), tiny.predict(grid(off))), "start plus neurons must equal the network's answer"
zs = StandardScaler().fit(X)
a = MLPRegressor(hidden_layer_sizes=(16,), activation="relu", solver="adam", learning_rate_init=0.01, alpha=0.01, batch_size=len(X), random_state=3)
passes, prog = [1, 50, 150, 400, 3000], []
for n in range(1, 3001):
    a.partial_fit(zs.transform(X), y - y.mean())
    if n in passes:
        prog.append({"pass": n, "curve_working": r(a.predict(zs.transform(grid(0))) + y.mean()), "train_mae": round(mae(y, a.predict(zs.transform(X)) + y.mean()), 2), "test_mae": round(mae(yt, a.predict(zs.transform(Xt)) + y.mean()), 2)})
nets = [net((size,), k).fit(X, y) for k in range(10)]
save("net", {"chosen_neurons": size, "grid": GRID.tolist(), "start_gw": round(start, 2),
             "neurons_working": [r(adds(0)[:, j]) for j in range(3)], "neurons_off": [r(adds(1)[:, j]) for j in range(3)],
             "gw_per_degree": r(w_in[0] * v_out, 3), "switches_on_below_deg_c": r(-b_in / w_in[0], 1),
             "sum_working": r(tiny.predict(grid(0))), "sum_off": r(tiny.predict(grid(1))),
             "three_neuron_test": {"mae_gw": round(mae(yt, tiny.predict(Xt)), 2), "mape": round(mape(yt, tiny.predict(Xt)), 2)},
             "numbers_inside": int(sum(c.size for c in nn.coefs_) + sum(c.size for c in nn.intercepts_)),
             "same_recipe_150_starts_test_mae": {k: round(float(np.percentile([mae(yt, m.predict(Xt)) for m in starts], q)), 2) for k, q in (("best", 0), ("middle", 50), ("nine_in_ten_below", 90), ("worst", 100))}, "learning": prog})

# ---------- league table, two inputs then many ----------
long_X, long_y = d.loc["2021-10-01":"2024-09-30", TWO], d.loc["2021-10-01":"2024-09-30"].gw.to_numpy()
MANY = ["temp", "temp1", "off", "dow", "light", "xmas", "lag7"]
t3 = d.loc["2021-10-01":"2024-09-30"]
A, ya, At = t3[MANY], t3.gw.to_numpy(), te[MANY]


def wide(Q):
    """Return the many-input table for the straight-line model: weekday flags and the bend in temperature."""
    return np.c_[np.maximum(0, t0 - Q.temp), np.maximum(0, t0 - Q.temp1), np.maximum(0, Q.temp - 18), Q[["off", "light", "xmas", "lag7"]], (Q.dow.to_numpy()[:, None] == np.arange(1, 7)).astype(float)]


n2 = choose(mg, [50, 100, 200, 400, 800], A, ya)
l2 = choose(mf, [1, 2, 3, 5, 8], A, ya)
v2 = choose(lambda n: DecisionTreeRegressor(max_leaf_nodes=n, min_samples_leaf=5, random_state=1), [8, 12, 16, 24, 32, 48, 64], A, ya)
h2 = choose(lambda h: net((h,), 1), [2, 4, 8, 16], A, ya)
P2 = {"last_week": te.lag7.to_numpy(), "line": lin.predict(Xt), "line_with_bend": bend.predict(hinge(Xt, t0)), "tree": tree.predict(Xt), "forest": forest.predict(Xt), "boosting": ss[rounds], "network": np.mean([m.predict(Xt) for m in nets], axis=0)}
P7 = {"last_week": te.lag7.to_numpy(), "line_with_bend": LinearRegression().fit(wide(A), ya).predict(wide(At)), "tree": DecisionTreeRegressor(max_leaf_nodes=v2, min_samples_leaf=5, random_state=1).fit(A, ya).predict(At),
      "forest": mf(l2).fit(A, ya).predict(At), "boosting": mg(n2).fit(A, ya).predict(At), "network": np.mean([net((h2,), k).fit(A, ya).predict(At) for k in range(10)], axis=0)}
n1 = choose(mg, [10, 20, 30, 40, 60, 80, 120, 200, 400], long_X, long_y)
l1 = choose(mf, [1, 3, 5, 8, 12, 20], long_X, long_y)
v1 = choose(lambda n: DecisionTreeRegressor(max_leaf_nodes=n, min_samples_leaf=5, random_state=1), [4, 6, 8, 10, 12, 16, 24, 32], long_X, long_y)
h1 = choose(lambda h: net((h,), 1), [1, 2, 3, 4, 6, 8, 16], long_X, long_y)
P2L = {"last_week": te.lag7.to_numpy(), "line": LinearRegression().fit(long_X, long_y).predict(Xt), "line_with_bend": LinearRegression().fit(hinge(long_X, t0), long_y).predict(hinge(Xt, t0)),
       "tree": DecisionTreeRegressor(max_leaf_nodes=v1, min_samples_leaf=5, random_state=1).fit(long_X, long_y).predict(Xt), "forest": mf(l1).fit(long_X, long_y).predict(Xt),
       "boosting": mg(n1).fit(long_X, long_y).predict(Xt), "network": np.mean([net((h1,), k).fit(long_X, long_y).predict(Xt) for k in range(10)], axis=0)}
ib = week_boot(len(te), seed=2)


def table(P):
    e = {k: np.abs(yt - p) / yt * 100 for k, p in P.items()}
    return {k: {"mape": round(float(v.mean()), 2), "mape_ci95": ci(v[ib].mean(axis=1)), "mae_gw": round(mae(yt, P[k]), 2)} for k, v in e.items()}, e


s2, e2 = table(P2)
s7, e7 = table(P7)
s2l, e2l = table(P2L)
gap = lambda e, p, q: {"points": round(float(e[p].mean() - e[q].mean()), 2), "ci95": ci(e[p][ib].mean(axis=1) - e[q][ib].mean(axis=1))}
cold = pd.DataFrame({"temp": [-8.0], "off": [0]})
save("scores", {
    "test_year": "2024-10-01 to 2025-09-30", "two_inputs": {"trained_on": "366 days", "inputs": TWO, "models": s2, "boosting_minus_line_with_bend": gap(e2, "boosting", "line_with_bend"), "line_with_bend_minus_line": gap(e2, "line_with_bend", "line")},
    "two_inputs_more_days": {"trained_on": "1096 days", "inputs": TWO, "models": s2l, "boosting_minus_line_with_bend": gap(e2l, "boosting", "line_with_bend")},
    "seven_inputs": {"trained_on": "1096 days", "inputs": MANY, "models": s7, "boosting_minus_line_with_bend": gap(e7, "boosting", "line_with_bend"), "settings": {"tree_leaves": v2, "forest_min_leaf": l2, "boost_rounds": n2, "neurons": h2}},
    "colder_than_ever_seen": {"coldest_training_day": round(float(X.temp.min()), 1), "asked_about": -8.0, "line": round(float(lin.predict(cold)[0]), 1), "line_with_bend": round(float(bend.predict(hinge(cold, t0))[0]), 1),
                              "tree": round(float(tree.predict(cold)[0]), 1), "forest": round(float(forest.predict(cold)[0]), 1), "boosting": round(float(mg(rounds).fit(X, y).predict(cold)[0]), 1), "network": round(float(np.mean([m.predict(cold)[0] for m in nets])), 1)}})

# ---------- what learning looks like: more days of experience, smaller misses ----------
past = d.loc[:"2024-09-30"]
seen = list(range(15, 376, 15)) + [450, 540, 730, 900, 1096]
exp, chill = [], []
for n in seen:
    h = past.iloc[-n:]
    m = RandomForestRegressor(500, min_samples_leaf=3, random_state=1, n_jobs=4).fit(h[["temp", "off", "light"]], h.gw)
    exp.append(round(mape(yt, m.predict(te[["temp", "off", "light"]])), 2))
    chill.append(round(float(h.temp.min()), 1))
save("learning", {"days_seen": seen, "miss_pct": exp, "coldest_day_seen_deg_c": chill, "history_ends": "2024-09-30", "fixed_rule_same_day_last_week_pct": round(mape(yt, te.lag7.to_numpy()), 2)})

# ---------- pattern plus noise ----------
sd = float(resid.std(ddof=3))
edges = np.arange(-5, 5.01, 0.5)
r2 = lambda c: LinearRegression().fit(tr[c], y).score(tr[c], y)
save("noise", {"sd_gw": round(sd, 2), "bin_edges": r(edges, 1), "days_in_bin": np.histogram(resid, edges)[0].tolist(), "bell_days_in_bin": r(len(y) * 0.5 / (sd * np.sqrt(2 * np.pi)) * np.exp(-0.5 * ((edges[:-1] + 0.25) / sd) ** 2), 1),
               "within_1sd_pct": round(float((np.abs(resid) <= sd).mean() * 100), 1), "within_2sd_pct": round(float((np.abs(resid) <= 2 * sd).mean() * 100), 1),
               "explained_pct": {"temperature": round(r2(["temp"]) * 100, 1), "plus_day_type": round(r2(TWO) * 100, 1), "plus_daylight": round(r2(TWO + ["light"]) * 100, 1)},
               "thirty_other_samples": [[round(float(v), 3) for v in b] for b in boots[:30]], "per_degree_ci95": ci(boots[:, 1], 3),
               "per_degree_boot_hist": {"edges": r(np.linspace(-0.75, -0.45, 16), 2), "count": np.histogram(boots[:, 1], np.linspace(-0.75, -0.45, 16))[0].tolist()}})

# ---------- a range instead of a number ----------
QS = [0.05, 0.1, 0.25, 0.5, 0.75, 0.9, 0.95]
W = StandardScaler().fit(wide(A))
fair = np.sort(np.array([QuantileRegressor(quantile=k, alpha=0, solver="highs").fit(W.transform(wide(A)), ya).predict(W.transform(wide(At))) for k in QS]), axis=0)
# over-confident version: boosted trees grown far too long, with a range read off their own training misses
fat = mg(3000).fit(A, ya)
over = fat.predict(At) + np.quantile(ya - fat.predict(A), QS)[:, None]
cover = lambda f, lo, hi: round(float(((yt >= f[QS.index(lo)]) & (yt <= f[QS.index(hi)])).mean() * 100), 1)
width = lambda f, lo, hi: round(float((f[QS.index(hi)] - f[QS.index(lo)]).mean()), 2)
bands = [(50, 0.25, 0.75), (80, 0.1, 0.9), (90, 0.05, 0.95)]
hit = (yt >= fair[QS.index(0.1)]) & (yt <= fair[QS.index(0.9)])
mondays = [i for i in range(len(te) - 27) if te.index[i].day_of_week == 0]
i0 = min(mondays, key=lambda i: (round(abs(hit[i:i + 28].mean() - hit.mean()), 2), -float(np.ptp(te.temp.iloc[i:i + 28]))))
sel = slice(i0, i0 + 28)
save("range", {"promised_pct": [b[0] for b in bands], "delivered_pct": [cover(fair, *b[1:]) for b in bands], "width_gw": [width(fair, *b[1:]) for b in bands],
               "overconfident_delivered_pct": [cover(over, *b[1:]) for b in bands], "overconfident_width_gw": [width(over, *b[1:]) for b in bands],
               "below_line_pct": {str(k): round(float((yt <= fair[i]).mean() * 100), 1) for i, k in enumerate(QS)},
               "fan": {"from": str(te.index[i0].date()), "to": str(te.index[i0 + 27].date()), "days_inside_80": int(hit[sel].sum()), "quantiles": QS, "gw": [r(f[sel]) for f in fair], "actual": r(yt[sel]), "temp": r(te.temp[sel], 1)}})
