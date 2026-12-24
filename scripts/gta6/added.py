"""Add `added` to src/articles/gta6/data.json: the megawatts the launch puts on the grid in each half hour of the day.

National demand covers Great Britain, so this counts the players there (`gb_players`, the total behind the map) and not all of the UK's.
It adds them up from the article's assumptions (note 9) and rewrites the launch-day line and the facts that follow from them.

Run: uv run scripts/gta6/added.py
"""
import json
from pathlib import Path

DATA = Path(__file__).resolve().parents[2] / "src/articles/gta6/data.json"
LOOP, SPREAD = 6, 4                         # in half hours: a loop of play lasts three hours, its starts spread evenly over four slots
ON_LEAVE, AFTER_WORK = (18, 26, 38), (38,)  # the first of those slots: 09:00, 13:00 and 19:00, or 19:00 alone


def playing(starts):
    """Return the share of a group playing in each half hour of the day."""
    return [sum(s + k <= t < s + k + LOOP for s in starts for k in range(SPREAD)) / SPREAD for t in range(48)]


def main():
    """Work out the extra load, check it against the map's total and save it with what the text quotes."""
    data = json.loads(DATA.read_text())
    f, before = data["facts"], data["before"]
    leave, every = f["leave_pct"] / 100, f["gb_players"] * f["watts"] / 1e6
    added = [round(every * (leave * a + (1 - leave) * b), 1) for a, b in zip(playing(ON_LEAVE), playing(AFTER_WORK))]
    assert abs(sum(g["mw"] for g in data["table"]) - max(added)) < 1
    data["after"] = [round(v + mw / 1000, 2) for v, mw in zip(before, added)]
    peak, day = added.index(max(added)), added.index(max(added[:34]))  # the evening's largest, and the largest before 17:00
    f.update(home_kwh=round(f["tdcv_kwh"] / 365, 2), added_peak_mw=round(added[peak]), added_peak_pct=round(added[peak] / before[peak] / 10, 1),
             added_day_mw=round(added[day]), added_day_pct=round(added[day] / before[day] / 10, 1), added_gwh=round(sum(added) / 2000, 1),
             added_energy_pct=round(sum(added) / sum(before) / 10, 1))
    data["added"] = added
    DATA.write_text(json.dumps(data, indent=1) + "\n")


if __name__ == "__main__":
    main()
