"""Build src/articles/storm-amy/data.json: Great Britain's day-ahead power price through Storm Amy, hour by hour.

Run: uv run scripts/storm-amy/build.py

Prices are NESO's Day-Ahead Power Exchange table (Nord Pool), which is in UTC. The split of the 26.35p unit rate is
from Ofgem's price cap levels model of 27 August 2025: direct debit, average of the regions, with VAT.
"""
import json
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

HERE = Path(__file__).resolve().parent
CACHE = HERE / "cache" / "dayahead.json"
OUT = HERE.parents[1] / "src/articles/storm-amy/data.json"
API = "https://api.neso.energy/api/3/action/datastore_search?resource_id=4f27eea5-7038-4f73-9740-e3e4ad47c26a&limit=32000&offset="
UK = ZoneInfo("Europe/London")
RATE = [["Energy", 12.70], ["Networks", 4.60], ["Policy costs", 5.31], ["Supplier's share", 3.74]]  # p/kWh


def prices():
    """Return {UTC hour: £/MWh}, from the cache when present."""
    if not CACHE.exists():
        rows = []
        while len(rows) % 32000 == 0:
            with urllib.request.urlopen(API + str(len(rows)), timeout=60) as r:
                page = json.load(r)["result"]["records"]
            rows += page
            if not page:
                break
        CACHE.parent.mkdir(exist_ok=True)
        CACHE.write_text(json.dumps(rows))
    return {datetime.fromisoformat(f"{r['Date']}T{r['Delivery Period'][:5]}").replace(tzinfo=timezone.utc): r["Price"]
            for r in json.loads(CACHE.read_text())}


def main():
    """Take 54 hours from 18:00 on Friday 3 October 2025 and check the sums the article quotes."""
    p = prices()
    start = datetime(2025, 10, 3, 18, tzinfo=UK)
    v = [p[(start + timedelta(hours=k)).astimezone(timezone.utc)] for k in range(54)]
    neg = [x for x in v if x < 0]
    home = -sum(neg) / 10 * 2700 / 8760               # pence, for 2,700 kWh a year spread evenly
    sept = [x for t, x in p.items() if datetime(2025, 9, 1, tzinfo=UK) <= t < datetime(2025, 10, 1, tzinfo=UK)]
    car = v[16:22]                                    # 10:00 to 16:00 on the Saturday
    saved = 40 * (sum(sept) / len(sept) - sum(car) / 6) / 1000
    assert (len(neg), min(v), round(home, 2), round(saved, 2)) == (35, -3.78, 1.66, 2.78), (len(neg), min(v), home, saved)
    assert round(sum(r for _, r in RATE), 2) == 26.35
    OUT.write_text(json.dumps({"from": "2025-10-03T18:00", "price": v, "rate": RATE, "september": round(sum(sept) / len(sept), 2)}, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()
