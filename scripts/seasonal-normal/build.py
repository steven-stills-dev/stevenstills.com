"""Build src/articles/seasonal-normal/data.json: the UK's normal temperature in mid-January and mid-July, by decade.

Run: uv run scripts/seasonal-normal/build.py

ERA5 hourly 2 m temperature (Open-Meteo archive, from 1940) at one population centre per UK ITL1 region,
weighted by ONS mid-2024 population (Nomis). Each decade's normal is the mean of every hour within WINDOW
days of 15 January or 15 July in that decade. Times are GMT.
"""
import csv
import io
import json
import time
import urllib.request
from collections import defaultdict
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CACHE = Path(__file__).resolve().parent / "cache"
OUT = ROOT / "src/articles/seasonal-normal/data.json"
WINDOW = 7  # days either side
FIRST, LAST = 1940, 2026

# One population centre per ITL1 region (latitude, longitude), in Nomis order.
POINTS = [(54.98, -1.61), (53.48, -2.24), (53.80, -1.55), (52.95, -1.15), (52.48, -1.89), (52.21, 0.12),
          (51.51, -0.13), (51.45, -0.97), (51.45, -2.59), (51.48, -3.18), (55.86, -4.25), (54.60, -5.93)]
NOMIS = ("https://www.nomisweb.co.uk/api/v01/dataset/NM_2002_1.data.csv?geography=2013265921...2013265932"
         "&date=2024&gender=0&c_age=200&measures=20100&select=geography_code,obs_value")


def get(url, name):
    """Fetch a URL once and cache the body on disk."""
    path = CACHE / name
    if path.exists():
        return path.read_text()
    for attempt in range(8):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "python-urllib"}), timeout=60) as r:
                body = r.read().decode()
            CACHE.mkdir(exist_ok=True)
            path.write_text(body)
            time.sleep(0.4)
            return body
        except Exception as e:  # the archive API has a per-minute quota
            wait = 20 * (attempt + 1)
            print(f"retry {name} in {wait}s: {e}", flush=True)
            time.sleep(wait)
    raise RuntimeError(f"failed: {url}")


def normals(month, weights):
    """Return {decade: mean temperature} and [mean temperature of each year] for the days around the 15th of month."""
    lat, lon = (",".join(str(p[i]) for p in POINTS) for i in (0, 1))
    temps, years = defaultdict(list), []
    for year in range(FIRST, LAST + 1):
        mid = date(year, month, 15)
        url = (f"https://archive-api.open-meteo.com/v1/archive?latitude={lat}&longitude={lon}&start_date={mid - timedelta(days=WINDOW)}"
               f"&end_date={mid + timedelta(days=WINDOW)}&hourly=temperature_2m&models=era5&timezone=GMT")
        series = [d["hourly"]["temperature_2m"] for d in json.loads(get(url, f"{month:02d}-15-{year}.json"))]
        assert len(series) == len(weights) and {len(s) for s in series} == {24 * (2 * WINDOW + 1)}, year
        hours = [sum(w * v for w, v in zip(weights, hour)) for hour in zip(*series) if None not in hour]
        temps[year // 10 * 10] += hours
        years.append(round(sum(hours) / len(hours), 2))
    return {d: sum(t) / len(t) for d, t in temps.items()}, years


def winter_gap(weights):
    """Return how much warmer the winters ending 2020 to LAST averaged than those ending 1990 to 2019, December to February."""
    lat, lon = (",".join(str(p[i]) for p in POINTS) for i in (0, 1))
    winters = defaultdict(list)
    for start, end in (("1989-12-01", "1999-11-30"), ("1999-12-01", "2009-11-30"), ("2009-12-01", "2019-11-30"), ("2019-12-01", f"{LAST}-02-28")):
        url = (f"https://archive-api.open-meteo.com/v1/archive?latitude={lat}&longitude={lon}&start_date={start}&end_date={end}"
               "&daily=temperature_2m_mean&models=era5&timezone=GMT")
        places = [d["daily"] for d in json.loads(get(url, f"winters-{start[:4]}.json"))]
        for day, *temps in zip(places[0]["time"], *(d["temperature_2m_mean"] for d in places)):
            if day[5:7] in ("12", "01", "02"):
                winters[int(day[:4]) + (day[5:7] == "12")].append(sum(w * v for w, v in zip(weights, temps)))
    assert sorted(winters) == list(range(1990, LAST + 1)) and all(len(v) in (90, 91) for v in winters.values())
    mean = {y: sum(v) / len(v) for y, v in winters.items()}
    old, new = ([m for y, m in mean.items() if (y < 2020) == was] for was in (True, False))
    return sum(new) / len(new) - sum(old) / len(old)


def main():
    """Weight the regions, average each decade and each year, and add the normal for 1990 to 2019."""
    pop = [float(r["OBS_VALUE"]) for r in csv.DictReader(io.StringIO(get(NOMIS, "nomis.csv")))]
    assert len(pop) == len(POINTS), pop
    weights = [p / sum(pop) for p in pop]
    (jan, jan_years), (jul, jul_years) = normals(1, weights), normals(7, weights)
    assert len(jan_years) == len(jul_years) == LAST - FIRST + 1
    assert [round(x, 1) for x in (jan[1940], jan[2000], jan[2020], jul[1960], jul[2020])] == [2.8, 6.0, 4.6, 15.5, 18.3]
    assert round(winter_gap(weights), 1) == 0.8  # quoted in the text, drawn nowhere
    normal = {k: round(sum(m[d] for d in (1990, 2000, 2010)) / 3, 2) for k, m in (("jan", jan), ("jul", jul))}
    OUT.write_text(json.dumps({"decades": [{"decade": d, "jan": round(jan[d], 2), "jul": round(jul[d], 2)} for d in jan], "normal": normal,
                               "years": {"first": FIRST, "jan": jan_years, "jul": jul_years}}) + "\n")
    print(OUT.read_text())


if __name__ == "__main__":
    main()
