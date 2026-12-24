"""Build src/articles/fog-forecast/data.json: French demand and solar on 7 December 2026, forecast the day before and actual.

Run: uv run scripts/fog-forecast/build.py

Demand, its day-ahead forecast and solar output are RTE's éCO2mix data, provisional, from the ODRÉ portal, in French
time. RTE publishes the day-ahead solar forecast on its services portal with no open download, so those half hours
were typed in from the page and are read back from data.json.
"""
import json
import urllib.parse
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
CACHE = HERE / "cache" / "eco2mix.json"
OUT = HERE.parents[1] / "src/articles/fog-forecast/data.json"
URL = "https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets/eco2mix-national-tr/exports/json?" + urllib.parse.urlencode({
    "select": "date,heure,consommation,prevision_j1,solaire,ech_comm_angleterre",
    "where": 'date in ("2026-12-07", "2026-12-08")'})


def main():
    """Take 49 half hours from midnight to midnight and check the misses the article quotes."""
    if not CACHE.exists():
        CACHE.parent.mkdir(exist_ok=True)
        with urllib.request.urlopen(URL, timeout=120) as r:
            CACHE.write_bytes(r.read())
    rows = {(x["date"], x["heure"]): x for x in json.loads(CACHE.read_text())}
    keys = [("2026-12-07", f"{h:02d}:{m}") for h in range(24) for m in ("00", "30")] + [("2026-12-08", "00:00")]
    out = {name: [rows[k][field] for k in keys] for name, field in (("demand", "consommation"), ("demandForecast", "prevision_j1"), ("solar", "solaire"))}
    out["solarForecast"] = json.loads(OUT.read_text())["solarForecast"]
    demand = [a - f for a, f in zip(out["demand"], out["demandForecast"])]
    solar = [f - a for a, f in zip(out["solar"], out["solarForecast"])]
    assert [round(demand[h * 2] / 1000, 1) for h in (14, 16, 18)] == [7.2, 7.2, 5.4] and round(max(demand) / 1000, 1) == 7.2
    assert round(max(solar) / 1000, 1) == 3.9 and rows[("2026-12-07", "16:00")]["ech_comm_angleterre"] < 0  # below zero is towards Britain
    OUT.write_text(json.dumps(out, separators=(",", ":")))


if __name__ == "__main__":
    main()
