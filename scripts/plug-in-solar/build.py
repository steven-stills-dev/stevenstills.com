# /// script
# requires-python = ">=3.11"
# dependencies = ["openpyxl", "truststore"]
# ///
"""Build src/articles/plug-in-solar/data.json: the average home's sunny day, with and without an 800 W kit.

Every series is the average power in kW over each half hour, UK time: what the home used, what its meter saw, what the kit
made that day, and what the kit made on the dullest day of the same summer.

Run: uv run scripts/plug-in-solar/build.py [--bursts]

Home:   SERL volume 2 (UCL, March 2024, CC BY 4.0), Figure 26: mean electricity imports by half hour in 2023 for
        gas-heated homes without solar, on days averaging 15 to 20 °C, UK time. Save the workbook by hand from
        https://doi.org/10.5522/04/25472560.v1 as cache/serl_vol2.xlsx.
Panel:  Sheffield Solar PV_Live, Great Britain: generation over effective capacity, times 800 W.
Bursts: with --bursts, 273 real homes' half-hourly readings, June to August 2013, from UK Power Networks'
        Low Carbon London trial, to see how much less they would use on the spot than the smooth average home.
"""
import csv
import io
import json
import sys
import urllib.request
import zipfile
from collections import defaultdict
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

import openpyxl
import truststore

truststore.inject_into_ssl()  # the London Datastore's certificate chain is only complete in the system's own store

HERE = Path(__file__).resolve().parent
CACHE = HERE / "cache"
OUT = HERE.parents[1] / "src/articles/plug-in-solar/data.json"
PV = ("https://api.pvlive.uk/pvlive/api/v4/gsp/0?start=2025-01-01T00:00:00&end=2025-12-31T23:59:59"
      "&extra_fields=installedcapacity_mwp,capacity_mwp")
LCL = "https://data.london.gov.uk/download/vqm0d/04feba67-f1a3-4563-98d0-f3071e3d56d1/Partitioned%20LCL%20Data.zip"
UK = ZoneInfo("Europe/London")
SUNNY, KW = date(2025, 7, 8), 0.8


def home():
    """Return the average home's draw in kW for each half hour of the day."""
    head, out = None, {}
    for r in openpyxl.load_workbook(CACHE / "serl_vol2.xlsx", read_only=True, data_only=True)["Figure_26"].iter_rows(values_only=True):
        if "quantity" in r:
            head = r
        elif head and "Electricity imports" in r:
            d = dict(zip(head, r))
            if d["segment_3_value"] == "15_to_20":
                out[str(d["summary_time"])[:5]] = float(d["mean"])
    assert len(out) == 48
    return [out[k] for k in sorted(out)]


def panel():
    """Return {date: the kit's output in kW for each half hour}, complete days only. PV_Live stamps the end of each half hour."""
    f = CACHE / "pvlive_2025.json"
    if not f.exists():
        CACHE.mkdir(exist_ok=True)
        f.write_bytes(urllib.request.urlopen(PV, timeout=120).read())
    days = defaultdict(dict)
    for _, t, mw, _, cap in json.loads(f.read_text())["data"]:
        if mw is not None:
            s = (datetime.fromisoformat(t.replace("Z", "+00:00")) - timedelta(minutes=30)).astimezone(UK)
            days[s.date()][s.hour * 2 + s.minute // 30] = KW * mw / cap
    return {d: [v[k] for k in range(48)] for d, v in days.items() if len(v) == 48}


class Remote(io.RawIOBase):
    """A file on a web server, read a range at a time."""

    def __init__(self, url):
        self.url, self.at = url, 0
        with self.get(0, 0) as r:
            self.size = int(r.headers["Content-Range"].split("/")[1])

    def get(self, first, last):
        """Ask for bytes first to last; the site refuses Python's default client name."""
        head = {"Range": f"bytes={first}-{last}", "User-Agent": "open-data-script/1.0"}
        return urllib.request.urlopen(urllib.request.Request(self.url, headers=head), timeout=120)

    def seekable(self):
        return True

    def readable(self):
        return True

    def seek(self, to, whence=0):
        self.at = {0: to, 1: self.at + to, 2: self.size + to}[whence]
        return self.at

    def tell(self):
        return self.at

    def readinto(self, buf):
        if self.at >= self.size:
            return 0
        with self.get(self.at, min(self.size, self.at + len(buf)) - 1) as r:
            body = r.read()
        buf[:len(body)] = body
        self.at += len(body)
        return len(body)


def bursts(kit):
    """Compare what real homes and their smooth average would each use of the kit's output on the spot."""
    f = CACHE / "lcl_days.json"
    if not f.exists():
        z = zipfile.ZipFile(io.BufferedReader(Remote(LCL), 6 << 20))
        files = [i for i in z.infolist() if i.filename.endswith(".csv")]
        homes = defaultdict(dict)
        for i in files[::20]:                                   # 9 files of 168
            for row in csv.reader(io.TextIOWrapper(z.open(i), "utf-8")):
                if row[2][:7] in ("2013-06", "2013-07", "2013-08") and row[3].strip().replace(".", "", 1).isdigit():
                    t = datetime.fromisoformat(row[2][:19])
                    homes[f"{row[0]} {row[2][:10]}"][t.hour * 2 + t.minute // 30] = float(row[3])
        f.write_text(json.dumps({k: [v[j] for j in range(48)] for k, v in homes.items() if len(v) == 48 and sum(v.values()) > 0.5}))
    days = json.loads(f.read_text())
    out = [k / 2 for k in kit]                                  # kWh in each half hour
    mean = [sum(v[j] for v in days.values()) / len(days) for j in range(48)]
    smooth = sum(map(min, mean, out))
    real = sum(sum(map(min, v, out)) for v in days.values()) / len(days)
    assert 0.2 < 1 - real / smooth < 0.3                        # "about a quarter less"
    print(f"{len({k.split()[0] for k in days})} homes, {len(days)} days: smooth average {smooth:.2f} kWh, real homes {real:.2f}, {1 - real / smooth:.0%} less")


def main():
    """Take the panel's output off the home's use, half hour by half hour."""
    use, kits = home(), panel()
    assert max(kits, key=lambda d: sum(kits[d])) == SUNNY
    meter = [u - min(u, k) for u, k in zip(use, kits[SUNNY])]
    used, made, seen = sum(use) / 2, sum(kits[SUNNY]) / 2, sum(meter) / 2
    summer = {d: sum(map(min, use, k)) / 2 / used for d, k in kits.items() if d.month in (6, 7, 8)}
    dull = min((d for d in summer), key=lambda d: sum(kits[d]))
    assert (round(used, 1), round(made, 1), round(used - seen, 1), dull, round(summer[dull], 2)) == (6.9, 4.8, 3.4, date(2025, 8, 18), 0.21)
    assert all(meter[k] == 0 for k in range(18, 34))            # nothing on the meter from 09:00 to 17:00
    r3 = lambda v: [round(x, 3) for x in v]
    OUT.write_text(json.dumps({"used": r3(use), "meter": r3(meter), "made": r3(kits[SUNNY]), "dull": r3(kits[dull]),
                               "kwh": {"used": round(used, 1), "panel": round(used - seen, 1), "meter": round(seen, 1), "made": round(made, 1)}}))
    if "--bursts" in sys.argv:
        bursts(kits[SUNNY])


if __name__ == "__main__":
    main()
