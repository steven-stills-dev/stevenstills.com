"""Load the days the maths articles share: British electricity demand, temperature and day type, October 2021 to September 2025.

days.csv holds them as first downloaded, so every number in the articles can be reproduced. Open-Meteo revises its archive, so a
fresh download moves some days by up to 0.2 of a degree. Compare one with the saved days by running this file:
uv run --no-project --with pandas scripts/maths/data.py

Demand is NESO's national demand plus its estimate of what smaller wind farms and solar panels supplied, GW, averaged over the day.
Temperature is the daily average of London, Birmingham, Manchester, Leeds, Glasgow and Bristol from Open-Meteo, deg C.
"""
import io
import json
import urllib.request
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
NESO = "https://api.neso.energy/dataset/8f2fe0af-871c-488d-8bad-960426f24601/resource/{}/download/demanddata_{}.csv"
RESOURCES = {
    2021: "18c69c42-f20d-46f0-84e9-e279045befc6", 2022: "bb44a1b5-75b1-4db2-8491-257f23385006", 2023: "bf5ab335-9b40-4ea4-b93a-ab4af7bce003",
    2024: "f6d02c0f-957b-48cb-82ee-09003f2ba759", 2025: "b2bde559-3455-4021-b179-dfe60c0337b0"}
METEO = ("https://archive-api.open-meteo.com/v1/archive?latitude=51.51,52.48,53.48,53.8,55.86,51.45&longitude=-0.13,-1.9,-2.24,-1.55,-4.25,-2.59"
         "&start_date=2021-08-25&end_date=2025-09-30&hourly=temperature_2m&timezone=GMT")


def days():
    """Return the saved days with the clues the models use."""
    d = pd.read_csv(HERE / "days.csv", index_col="date", parse_dates=True)
    assert len(d) == 1461 and d.notna().all().all() and d.gw.between(15, 50).all() and d.temp.between(-10, 32).all()
    tilt = 0.4093 * np.sin(2 * np.pi * (d.index.day_of_year - 81) / 365.25)
    d["light"] = 24 / np.pi * np.arccos(-np.tan(np.radians(53)) * np.tan(tilt))  # hours of daylight at 53 degrees north
    d["dow"], d["temp1"] = d.index.day_of_week, d.temp.shift(1).fillna(d.temp)
    d["xmas"] = (((d.index.month == 12) & (d.index.day >= 24)) | ((d.index.month == 1) & (d.index.day == 1))).astype(int)
    return d


def fetch(name, url):
    """Return a file's bytes, downloaded once into cache/."""
    f = HERE / "cache" / name
    if not f.exists():
        f.parent.mkdir(exist_ok=True)
        with urllib.request.urlopen(url, timeout=180) as r:
            f.write_bytes(r.read())
    return f.read_bytes()


def download():
    """Build the days from the public files."""
    frames = []
    for year, key in RESOURCES.items():
        d = pd.read_csv(io.BytesIO(fetch(f"demand-{year}.csv", NESO.format(key, year))), usecols=["SETTLEMENT_DATE", "ND", "EMBEDDED_WIND_GENERATION", "EMBEDDED_SOLAR_GENERATION"])
        iso = d.SETTLEMENT_DATE.iloc[0][:2] == "20"
        d["date"] = pd.to_datetime(d.SETTLEMENT_DATE, format="ISO8601") if iso else pd.to_datetime(d.SETTLEMENT_DATE, format="mixed", dayfirst=True)
        assert d.date.dt.year.eq(year).all() and d.groupby("date").size().between(46, 50).all()
        d["gw"] = (d.ND + d.EMBEDDED_WIND_GENERATION + d.EMBEDDED_SOLAR_GENERATION) / 1000
        frames.append(d)
    gw = pd.concat(frames).groupby("date").gw.mean()
    cities = json.loads(fetch("temperature.json", METEO))
    t = pd.concat([pd.Series(c["hourly"]["temperature_2m"], index=pd.to_datetime(c["hourly"]["time"])) for c in cities], axis=1).mean(axis=1)
    local = t.index.tz_localize("UTC").tz_convert("Europe/London").tz_localize(None).normalize()
    out = pd.DataFrame({"gw": gw, "temp": t.groupby(local).mean()})
    holidays = {e["date"] for e in json.loads(fetch("bank-holidays.json", "https://www.gov.uk/bank-holidays.json"))["england-and-wales"]["events"]}
    out["off"] = ((out.index.day_of_week >= 5) | out.index.strftime("%Y-%m-%d").isin(holidays)).astype(int)
    out["lag7"] = out.gw.shift(7)
    out.index.name = "date"
    return out.loc["2021-10-01":"2025-09-30"]


if __name__ == "__main__":
    saved, new = days(), download()
    print("biggest differences:", {c: round(float((saved[c] - new[c]).abs().max()), 3) for c in new})
