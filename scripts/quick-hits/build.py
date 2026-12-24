# /// script
# requires-python = ">=3.11"
# dependencies = ["pandas", "requests"]
# ///
"""Build the figures' data for three Quick Hits from Elexon Insights, and check the totals the articles quote.

negative-prices:    half hours below £0/MWh by local hour, 2021 to 2025 (APX market index price, traded volume only)
battery-spread:     settlement system price by local hour, and each day's swing and what a timer caught of it, 2025
day-ahead-accuracy: size and lean of the miss by local half hour, 2022 and 2026, of the national demand forecast as it stood
                    at 12:00 GMT the day before, against initial national demand outturn, 1 January to 18 December

Writes src/articles/<slug>/data.json. Raw responses are cached in scripts/quick-hits/cache/.
Run: uv run scripts/quick-hits/build.py
"""
import hashlib
import json
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta
from pathlib import Path

import pandas as pd
import requests

HERE = Path(__file__).resolve().parent
CACHE = HERE / "cache"
ARTICLES = HERE.parents[1] / "src" / "articles"
BMRS = "https://data.elexon.co.uk/bmrs/api/v1"
LAST = date(2026, 12, 18)  # Elexon's midday forecast has no national figure for the two days after this


def get(url):
    """Return the parsed JSON at url, from the cache when present."""
    CACHE.mkdir(exist_ok=True)
    f = CACHE / hashlib.sha1(url.encode()).hexdigest()
    if not f.exists():
        for attempt in range(4):
            try:
                r = requests.get(url, timeout=120, headers={"User-Agent": "python-requests"})
                r.raise_for_status()
                break
            except requests.RequestException:
                if attempt == 3:
                    raise
                time.sleep(3 * (attempt + 1))
        tmp = f.with_suffix(".tmp")
        tmp.write_bytes(r.content)
        tmp.replace(f)
    return json.loads(f.read_bytes())


def get_all(urls):
    """Fetch urls four at a time and return their parsed JSON in order."""
    with ThreadPoolExecutor(4) as ex:
        return list(ex.map(get, urls))


def days(a, b):
    """Return every date from a to b inclusive."""
    return [a + timedelta(days=i) for i in range((b - a).days + 1)]


def uk_hour(start):
    """Return the UK clock hour of each UTC start time."""
    return pd.to_datetime(start, utc=True).dt.tz_convert("Europe/London").dt.hour


def write(slug, data):
    """Write one article's data file."""
    (ARTICLES / slug / "data.json").write_text(json.dumps(data) + "\n")


def negative():
    """Count half hours below zero by year and local hour."""
    years = range(2021, 2026)
    raw = get_all([f"{BMRS}/datasets/MID/stream?from={y}-01-01&to={y + 1}-01-01&dataProviders=APXMIDP" for y in years])
    m = pd.concat([pd.DataFrame(r).query("volume > 0").loc[lambda d: d.settlementDate.str[:4] == str(y)] for y, r in zip(years, raw)])
    assert not m.duplicated(["settlementDate", "settlementPeriod"]).any()
    neg = m[m.price < 0]
    table = neg.groupby([neg.settlementDate.str[:4], uk_hour(neg.startTime)]).size().unstack(fill_value=0).reindex(columns=range(24), fill_value=0)
    assert table.sum(axis=1).tolist() == [65, 131, 428, 495, 488], table.sum(axis=1)
    write("negative-prices", {"years": list(years), "byHour": table.values.tolist()})


def spread():
    """Average the 2025 system price by local hour, and measure each day's swing and what a timer caught of it.

    `p10` and `p90` hold the range eight days in ten kept each hour's price within; `low` and `high` count the days whose lowest and
    highest half hour (the earlier, where tied) fell in each hour, and `first` those whose high came first. `swing` is a day's
    highest half hour less its lowest, and `timer` its price in the dearest average hour less its price in the cheapest.
    """
    s = pd.DataFrame([r for day in get_all([f"{BMRS}/balancing/settlement/system-prices/{d}?format=json"
                                            for d in days(date(2025, 1, 1), date(2025, 12, 31))]) for r in day["data"]])
    s = s.sort_values("startTime", ignore_index=True)
    hour = uk_hour(s.startTime)
    hours = [round(float(v), 1) for v in s.systemSellPrice.groupby(hour).mean()]
    day = s.groupby("settlementDate").systemSellPrice
    swing, low, high = day.max() - day.min(), day.idxmin(), day.idxmax()
    at = s.groupby(["settlementDate", hour]).systemSellPrice.mean().unstack()
    timer = at[hours.index(max(hours))] - at[hours.index(min(hours))]
    gap = round(float(swing.mean()), 1)
    assert gap == 127.9 and round(hours[18] - hours[3], 1) == round(float(timer.mean()), 1) == 47.7, (gap, hours)
    assert len(swing) == timer.notna().sum() == 365 and swing.idxmax() == timer.idxmax() and int((high < low).sum()) == 96, (high < low).sum()
    count = lambda i: hour[i].value_counts().reindex(range(24), fill_value=0).tolist()
    write("battery-spread", {"hours": hours, "gap": gap, "p10": at.quantile(0.1).round(1).tolist(), "p90": at.quantile(0.9).round(1).tolist(),
                             "low": count(low), "high": count(high), "first": int((high < low).sum()),
                             "swing": swing.round(2).tolist(), "timer": timer.round(2).tolist()})


def luck(a, b, lag=7):
    """Return 1.96 standard errors of the gap between two means, letting days up to a week apart move together (Newey-West)."""
    def var(v):
        v = v.to_numpy() - v.mean()
        g = [(v[k:] * v[:len(v) - k]).sum() for k in range(lag + 1)]
        return (g[0] + 2 * sum((1 - k / (lag + 1)) * g[k] for k in range(1, lag + 1))) / len(v) ** 2
    return 1.96 * (var(a) + var(b)) ** 0.5


def dayahead():
    """Score the day-ahead forecast in each local half hour over the same days of 2022 and 2026.

    All in GW. `size` is the average miss without its sign and `lean` the average with it, outturn minus forecast; `half` holds the
    quarter and three-quarter marks of 2026's sizes; `luck` is how far the change in size could stray from zero by chance, 95
    times in 100. `year` scores every half hour together, `share` being the miss as a percentage of that half hour's demand.
    """
    by, year = {}, {}
    for y in (2022, 2026):
        span = days(date(y, 1, 1), date(y, LAST.month, LAST.day))
        raw = get_all([f"{BMRS}/forecast/demand/day-ahead/history?publishTime={d - timedelta(days=1)}T12:00Z&format=json" for d in span])
        f = pd.DataFrame([r for d, x in zip(span, raw) for r in x["data"]
                          if r["settlementDate"] == str(d) and r["publishTime"][:10] == str(d - timedelta(days=1))])
        f = f.groupby(["settlementDate", "settlementPeriod"], as_index=False).agg(F=("nationalDemand", "mean"), start=("startTime", "first"))
        end = min(date(y, 12, 31), date(2026, 12, 20))  # the span the cached outturn was fetched for
        a = pd.DataFrame(get(f"{BMRS}/demand/outturn/stream?settlementDateFrom={y}-01-01&settlementDateTo={end}"))
        a = a.groupby(["settlementDate", "settlementPeriod"], as_index=False).initialDemandOutturn.mean()
        df = f.merge(a, on=["settlementDate", "settlementPeriod"]).query("initialDemandOutturn > 0").dropna(subset=["F"])
        lean = (df.initialDemandOutturn - df.F) / 1000
        size, half = lean.abs(), uk_hour(df.start) * 2 + pd.to_datetime(df.start).dt.minute // 30
        year[y] = {"days": df.settlementDate.nunique(), "n": len(df), "size": size.mean(), "lean": lean.mean(), "p90": size.quantile(0.9),
                   "share": (100_000 * size / df.initialDemandOutturn).mean()}
        by[y] = size.groupby(half), lean.groupby(half)
    assert {y: round(v["share"], 2) for y, v in year.items()} == {2022: 2.25, 2026: 2.84}, year
    r3 = lambda v: [round(float(x), 3) for x in v]
    size, lean = ({y: r3(v[k].mean()) for y, v in by.items()} for k in (0, 1))
    assert [round(sum(v[26:28]) / 2, 2) for v in size.values()] == [0.83, 1.05], size  # the hour from 13:00
    write("day-ahead-accuracy", {"size": size, "lean": lean, "half": [r3(by[2026][0].quantile(q)) for q in (0.25, 0.75)],
                                 "luck": r3(luck(by[2022][0].get_group(k), by[2026][0].get_group(k)) for k in range(48)),
                                 "year": {y: {k: round(float(x), 3) for k, x in v.items()} for y, v in year.items()}})


if __name__ == "__main__":
    negative()
    spread()
    dayahead()
