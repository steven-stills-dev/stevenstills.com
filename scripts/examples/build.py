# /// script
# requires-python = ">=3.11"
# dependencies = ["pandas", "requests"]
# ///
"""Build the four example datasets from Elexon Insights and the NESO data portal.

negative: half hours a year with a negative APX market index price (MID, APXMIDP, traded volume only).
spread:   mean daily range (max less min) of the settlement system price, and 2025 mean price by local hour.
dfs:      Demand Flexibility Service turn-down energy settled each winter (October to March) and its events.
dayahead: MAPE of the day-ahead national demand forecast (NDF, published about 11:45 UTC the day before)
          against initial national demand outturn (INDO), half-hourly.

Writes src/data/examples.json. Raw responses are cached in scripts/examples/.cache/.
Run: uv run scripts/examples/build.py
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
CACHE = HERE / ".cache"
OUT = HERE.parents[1] / "src" / "data" / "examples.json"
BMRS = "https://data.elexon.co.uk/bmrs/api/v1"
NESO = "https://api.neso.energy/api/3/action"
YEARS = range(2021, 2027)
END = date(2026, 12, 20)  # last complete day when the data was fetched

# NESO DFS utilisation report summaries, one per publication of the service, oldest first
DFS = [
    "e4804faf-92be-43d0-a1ec-3e52a50f9666",  # demand-flexibility-service-test-events, 2022/23 tests
    "011f1a15-f63f-4a95-b1eb-453e5ffcd176",  # demand-flexibility-service-live-events, 2022/23 live
    "71a9cb04-8935-4e3a-bdd6-17f6fff0a7c6",  # demand-flexibility-service, 2023/24
    "25698259-0b66-42f0-ac59-ef0df5245812",  # demand-flexibility, archive Nov 2024 to Mar 2026
    "705e573c-ddac-4675-b410-82916b35c4fe",  # demand-flexibility, Apr 2026 onwards
]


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


def negative():
    """Count half hours a year where the traded APX market index price was below zero."""
    items = []
    for y in YEARS:
        last = min(date(y, 12, 31), END)
        m = pd.DataFrame(get(f"{BMRS}/datasets/MID/stream?from={y}-01-01&to={last + timedelta(days=1)}&dataProviders=APXMIDP"))
        m = m[(m.settlementDate >= f"{y}-01-01") & (m.settlementDate <= str(last))]
        assert not m.duplicated(["settlementDate", "settlementPeriod"]).any()
        print(f"MID {y}: {len(m)} of {len(days(date(y, 1, 1), last)) * 48} half hours, {(m.volume == 0).sum()} untraded")
        m = m[m.volume > 0]
        items.append({"label": str(y), "value": int((m.price < 0).sum())})
    return {"unit": "half hours", "items": items}


def spread():
    """Average each year's daily system price range, and 2025's mean price by local hour."""
    urls = [f"{BMRS}/balancing/settlement/system-prices/{d}?format=json" for d in days(date(2021, 1, 1), END)]
    s = pd.DataFrame([r for body in get_all(urls) for r in body["data"]])
    assert not s.duplicated(["settlementDate", "settlementPeriod"]).any()
    assert (s.systemSellPrice == s.systemBuyPrice).all()  # single cash-out price
    n = s.groupby("settlementDate").settlementPeriod.count()
    print(f"system prices: {len(n)} days, {int((n < 46).sum())} short of periods")
    day = s.groupby("settlementDate").systemSellPrice.agg(lambda p: p.max() - p.min())[n >= 46]
    year = day.index.str[:4]
    items = [{"label": str(y), "value": round(float(day[year == str(y)].mean()), 1)} for y in YEARS]
    s25 = s[s.settlementDate.str.startswith("2025")]
    hour = pd.to_datetime(s25.startTime, utc=True).dt.tz_convert("Europe/London").dt.hour
    by_hour = s25.systemSellPrice.groupby(hour).mean()
    assert list(by_hour.index) == list(range(24))
    return {"unit": "£/MWh", "items": items, "by_hour": [round(float(v), 1) for v in by_hour]}


def dfs():
    """Total DFS turn-down energy settled and events delivered each October-to-March winter."""
    frames = []
    for i, rid in enumerate(DFS):
        res = get(f"{NESO}/datastore_search?resource_id={rid}&limit=32000")["result"]
        assert res["total"] == len(res["records"]), rid
        d = pd.DataFrame(res["records"]).rename(columns={
            "Date": "date", "Delivery Date": "date", "From_Local": "From", "To_Local": "To",
            "Settled Volume": "mw", "Settled Volume MW": "mw"})
        if "Event ID" in d:
            d = d[d["Event Type"] == "Downwards"]  # concurrent events share half hours, so count by id
            d["event"] = f"{i}-" + d["Event ID"].astype(str)
        else:
            assert not d.duplicated(["date", "From"]).any(), rid
            d = d.sort_values(["date", "From"])
            start, end = d.From.str[:5], d.To.str[:5]
            d["event"] = f"{i}-" + ((d.date != d.date.shift()) | (start != end.shift())).cumsum().astype(str)
        frames.append(d[["date", "mw", "event"]])
    d = pd.concat(frames, ignore_index=True)
    dt = pd.to_datetime(d.date)
    first = dt.dt.year.where(dt.dt.month >= 10, dt.dt.year - 1)
    d["winter"] = (first.astype(str) + "/" + (first + 1).astype(str).str[2:]).where(~dt.dt.month.between(4, 9))
    items = []
    for w, g in d.dropna(subset=["winter"]).groupby("winter"):
        if g.mw.isna().any():
            print(f"DFS {w}: {g.mw.isna().sum()} of {len(g)} half hours not yet settled, left out")
            continue
        g = g.assign(mw=pd.to_numeric(g.mw))
        delivered = g.groupby("event").mw.sum()
        items.append({"label": w, "value": round(float(g.mw.sum() * 0.5)), "events": int((delivered > 0).sum())})
    return {"unit": "MWh", "items": items}


def dayahead():
    """Score the day-ahead national demand forecast against initial outturn by year (MAPE, %)."""
    targets = days(date(2022, 1, 1), END)
    bodies = get_all([f"{BMRS}/forecast/demand/day-ahead/history?publishTime={d - timedelta(days=1)}T12:00Z&format=json" for d in targets])
    f = pd.DataFrame([(r["settlementDate"], r["settlementPeriod"], r["nationalDemand"], r["publishTime"])
                      for d, body in zip(targets, bodies) for r in body["data"] if r["settlementDate"] == str(d)],
                     columns=["date", "sp", "F", "pub"])
    stale = f.pub.str[:10] != (pd.to_datetime(f.date) - pd.Timedelta(days=1)).dt.strftime("%Y-%m-%d")
    print(f"NDF: {f.date.nunique()} of {len(targets)} days, {f[stale].date.nunique()} days not published the day before, left out")
    f = f[~stale].groupby(["date", "sp"], as_index=False).F.mean()
    a = pd.DataFrame([r for y in range(2022, END.year + 1)
                      for r in get(f"{BMRS}/demand/outturn/stream?settlementDateFrom={y}-01-01&settlementDateTo={min(date(y, 12, 31), END)}")])
    a = a.rename(columns={"settlementDate": "date", "settlementPeriod": "sp", "initialDemandOutturn": "A"})
    a = a.groupby(["date", "sp"], as_index=False).A.mean()
    df = f.merge(a, on=["date", "sp"]).query("A > 0")
    df["ape"] = 100 * (df.F - df.A).abs() / df.A
    year = df.date.str[:4]
    print("NDF x INDO half hours by year:", year.value_counts().sort_index().to_dict())
    items = [{"label": y, "value": round(float(g.mean()), 2)} for y, g in df.ape.groupby(year)]
    return {"unit": "%", "items": items}


def main():
    """Write src/data/examples.json."""
    out = {"negative": negative(), "spread": spread(), "dfs": dfs(), "dayahead": dayahead()}
    v = {k: [i["value"] for i in out[k]["items"]] for k in ("negative", "spread", "dfs", "dayahead")}
    assert all(0 <= x < 3000 for x in v["negative"]), v
    assert all(20 < x < 1000 for x in v["spread"]), v
    assert all(500 < x < 50000 for x in v["dfs"]), v
    assert all(0.5 < x < 10 for x in v["dayahead"]), v
    out["sources"] = {
        "negative": {"label": "Elexon Insights, market index data (APX)", "url": "https://bmrs.elexon.co.uk/market-index-prices"},
        "spread": {"label": "Elexon Insights, settlement system prices", "url": "https://bmrs.elexon.co.uk/system-prices"},
        "dfs": {"label": "NESO data portal, Demand Flexibility Service utilisation reports", "url": "https://www.neso.energy/data-portal/demand-flexibility"},
        "dayahead": {"label": "Elexon Insights, day-ahead national demand forecast and initial outturn", "url": "https://bmrs.elexon.co.uk/demand-forecast"},
    }
    OUT.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    print(json.dumps(out, indent=1, ensure_ascii=False))


if __name__ == "__main__":
    main()
