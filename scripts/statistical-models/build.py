"""Fit a straight-line model to every combination of four boxes and save the numbers on the arrows.

Uses the site's own rounded days (src/data/maths/days.json), so the figure's sums and the text agree to the last digit. Only the
share of days on the same side as the day before comes from the unrounded days, because rounding moves a few misses across zero.
Run: uv run --no-project --python 3.11 --with pandas --with numpy scripts/statistical-models/build.py
"""
import itertools
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts/maths"))
from data import days  # noqa: E402

j = json.loads((ROOT / "src/data/maths/days.json").read_text())
t = pd.DataFrame({k: j[k] for k in ("temp", "gw", "off")}, index=pd.date_range("2023-10-01", periods=366))
decl = 0.4093 * np.sin(2 * np.pi * (t.index.day_of_year - 81) / 365.25)
t["light"] = (24 / np.pi * np.arccos(-np.tan(np.radians(53)) * np.tan(decl))).round(1)
t["xmas"] = ((t.index >= "2023-12-25") & (t.index <= "2023-12-29")).astype(int)
raw = days().loc["2023-10-01":"2024-09-30"].assign(xmas=t.xmas)
BOX = ["temp", "off", "light", "xmas"]
y, fits = t.gw.to_numpy(), {}


def same_side(use):
    """Return the percentage of days on the same side of the model as the day before."""
    X = np.c_[np.ones(366), raw[use]]
    s = np.sign(raw.gw.to_numpy() - X @ np.linalg.lstsq(X, raw.gw.to_numpy(), rcond=None)[0])
    return round(float((s[1:] == s[:-1]).mean()) * 100, 1)


for on in itertools.product((0, 1), repeat=4):
    use = [b for b, k in zip(BOX, on) if k]
    X = np.c_[np.ones(366), t[use]]
    b = np.linalg.lstsq(X, y, rcond=None)[0]
    e = y - X @ b
    full = dict(zip(use, b[1:]))
    fits["".join(map(str, on))] = {"k": [round(float(v), 4) for v in [b[0]] + [full.get(c, 0) for c in BOX]], "r2": round(max(0.0, float(1 - e.var() / y.var())) * 100, 1), "same": same_side(use)}
assert fits["1110"]["same"] == 77.0, "the article says 77%"
for k in ("0000", "1000", "1100", "1110", "1111", "0010", "1010"):
    print(k, fits[k])
k = fits["1110"]["k"]
e = pd.Series(y - (k[0] + t[BOX] @ k[1:]), t.index)
print("five lowest", e.nsmallest(6).round(2).to_dict())
print("within 2.5 GW", round((e.abs() <= 2.5).mean() * 100, 1), "| within 1 GW", round((e.abs() <= 1).mean() * 100, 1), "| sd", e.std(ddof=4).round(2), "| min max", e.min().round(2), e.max().round(2))
print("bins", np.histogram(e, np.arange(-5, 4.01, 0.5))[0].tolist())
out = {"light": t.light.tolist(), "fits": fits}
f = ROOT / "src/articles/statistical-models/data.json"
f.write_text(json.dumps(out, separators=(",", ":")))
