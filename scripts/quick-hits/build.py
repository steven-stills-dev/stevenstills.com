# /// script
# requires-python = ">=3.11"
# dependencies = ["pandas", "requests"]
# ///
"""Build the figures' data for three Quick Hits from Elexon Insights, and check the totals the articles quote.

negative-prices:    half hours below £0/MWh by local hour, 2021 to 2025 (APX market index price, traded volume only)
battery-spread:     mean settlement system price by local hour and mean daily range, 2025
day-ahead-accuracy: mean absolute miss by local hour, 2022 and 2026, of the national demand forecast as it stood at
                    12:00 GMT the day before, against initial national demand outturn, 1 January to 18 December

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
    """Average the 2025 system price by local hour, and the gap between each day's highest and lowest half hour."""
    s = pd.DataFrame([r for day in get_all([f"{BMRS}/balancing/settlement/system-prices/{d}?format=json"
                                            for d in days(date(2025, 1, 1), date(2025, 12, 31))]) for r in day["data"]])
    hours = [round(float(v), 1) for v in s.systemSellPrice.groupby(uk_hour(s.startTime)).mean()]
    day = s.groupby("settlementDate").systemSellPrice
    gap = round(float((day.max() - day.min()).mean()), 1)
    assert gap == 127.9 and round(hours[18] - hours[3], 1) == 47.7, (gap, hours)
    write("battery-spread", {"hours": hours, "gap": gap})


def dayahead():
    """Average the size of the day-ahead miss by local hour over the same days of 2022 and 2026."""
    out, score = {}, {}
    for y in (2022, 2026):
        span = days(date(y, 1, 1), date(y, LAST.month, LAST.day))
        raw = get_all([f"{BMRS}/forecast/demand/day-ahead/history?publishTime={d - timedelta(days=1)}T12:00Z&format=json" for d in span])
        f = pd.DataFrame([r for d, x in zip(span, raw) for r in x["data"]
                          if r["settlementDate"] == str(d) and r["publishTime"][:10] == str(d - timedelta(days=1))])
        f = f.groupby(["settlementDate", "settlementPeriod"], as_index=False).agg(F=("nationalDemand", "mean"), start=("startTime", "first"))
        end = min(date(y, 12, 31), date(2026, 12, 20))  # the span the cached outturn was fetched for
        a = pd.DataFrame(get(f"{BMRS}/demand/outturn/stream?settlementDateFrom={y}-01-01&settlementDateTo={end}"))
        a = a.groupby(["settlementDate", "settlementPeriod"], as_index=False).initialDemandOutturn.mean()
        df = f.merge(a, on=["settlementDate", "settlementPeriod"]).query("initialDemandOutturn > 0")
        miss = (df.initialDemandOutturn - df.F).abs()
        score[y] = round(float((100 * miss / df.initialDemandOutturn).mean()), 2)
        out[f"y{y}"] = [round(float(v) / 1000, 5) for v in miss.groupby(uk_hour(df.start)).mean()]
    assert score == {2022: 2.25, 2026: 2.84}, score
    write("day-ahead-accuracy", {"unit": "GW", **out})


if __name__ == "__main__":
    negative()
    spread()
    dayahead()
