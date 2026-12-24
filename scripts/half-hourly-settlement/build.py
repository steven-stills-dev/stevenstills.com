"""Build src/articles/half-hourly-settlement/data.json: the five payment dates for one day's electricity.

Run: uv run scripts/half-hourly-settlement/build.py

Working days from the day of use to each payment (Initial Settlement, then the first, second, third and final
reconciliations) are in Elexon's BSCP01, sections 4.1 and 4.2, November 2025. The first is 20 to 21 days.
Working days leave out weekends and England and Wales bank holidays (GOV.UK).
"""
import json
import urllib.request
from datetime import date, timedelta
from pathlib import Path

DAY, RUNS = date(2026, 5, 18), (20, 39, 84, 154, 292)
OUT = Path(__file__).resolve().parents[2] / "src/articles/half-hourly-settlement/data.json"


def after(day, n, off):
    """Return the date n working days after day."""
    while n:
        day += timedelta(1)
        n -= day.weekday() < 5 and day not in off
    return day


def main():
    """Count the working days to each payment."""
    with urllib.request.urlopen("https://www.gov.uk/bank-holidays.json", timeout=60) as r:
        off = {date.fromisoformat(e["date"]) for e in json.load(r)["england-and-wales"]["events"]}
    assert after(date(2026, 5, 1), 1, off) == date(2026, 5, 5)  # over the weekend and the May bank holiday
    assert date(2027, 5, 31) in off, "the final payment needs next year's holidays"
    OUT.write_text(json.dumps({"day": str(DAY), "bills": [str(after(DAY, n, off)) for n in RUNS]}))


if __name__ == "__main__":
    main()
