"""Build data.json with Python 3.10+. Run in a new directory with SEC_CONTACT set to your email.
Pass --raw DIR to replay saved Company Facts (TICKER.json) and WDI (INDICATOR.json) responses.
"""
import argparse
import datetime as dt
import json
import os
from pathlib import Path
import re
import subprocess
import time

COMPANIES = {"AAPL": 320193, "AMZN": 1018724, "GOOGL": 1652044,
             "META": 1326801, "MSFT": 789019, "NVDA": 1045810}
INDICATORS = ["NV.IND.MANF.ZS", "NV.SRV.TOTL.ZS", "NV.AGR.TOTL.ZS"]
COUNTRIES = ["USA", "CHN", "CAN", "JPN", "GBR"]
REVENUE = ["RevenueFromContractWithCustomerExcludingAssessedTax", "Revenues", "SalesRevenueNet"]
INCOME = "OperatingIncomeLoss"
START = 2018


def fetch(key, url, raw):
    if raw:
        return json.loads((raw / (key + ".json")).read_text())
    email = os.environ.get("SEC_CONTACT", "")
    if not re.fullmatch(r"[^\s@]+@[^\s@]+[.][^\s@]+", email):
        raise ValueError("Set SEC_CONTACT to your email for the EDGAR User-Agent")
    time.sleep(0.5)
    return json.loads(subprocess.check_output([
        "curl", "-fsSL", "--compressed", "--max-time", "60", "--retry", "2",
        "-A", "Personal research library " + email, url]))


def annual(item, cik, today):
    assert int(item["cik"]) == cik
    facts = item["facts"]["us-gaap"]
    by_period = {}
    for concept in [*REVENUE, INCOME]:
        for x in facts.get(concept, {}).get("units", {}).get("USD", []):
            if x["form"] != "10-K" or x["fp"] != "FY" or x["filed"] > today:
                continue
            year = int(x["end"][:4])
            # Exclude comparative prior years, interim periods and duplicate tag aliases.
            if x["fy"] != year or year < START:
                continue
            days = (dt.date.fromisoformat(x["end"]) - dt.date.fromisoformat(x["start"])).days
            if not 340 <= days <= 380:
                continue
            key = (year, x["start"], x["end"], x["filed"], x["accn"])
            values = by_period.setdefault(key, {})
            if values.setdefault(concept, x["val"]) != x["val"]:
                raise ValueError(f"Conflicting {concept} in {key}")
    rows = []
    for (year, start, end, filed, accn), v in sorted(by_period.items()):
        tags = [name for name in REVENUE if name in v]
        assert tags and INCOME in v and len({v[name] for name in tags}) == 1, (cik, year, v)
        assert v[tags[0]] > 0 and re.fullmatch(r"\d{10}-\d{2}-\d{6}", accn)
        rows.append(dict(year=year, start=start, end=end, filed=filed, tag=tags[0],
                         sales=v[tags[0]], income=v[INCOME],
                         url=f"https://www.sec.gov/Archives/edgar/data/{cik}/{accn.replace('-', '')}/{accn}-index.html"))
    assert rows and [r["year"] for r in rows] == list(range(START, rows[-1]["year"]+1)), cik
    return rows


def sectors(data, code):
    meta, observations = data
    assert meta["pages"] == 1 and int(meta["sourceid"]) == 2
    series = {iso: {} for iso in COUNTRIES}
    for x in observations:
        iso, year, value = x["countryiso3code"], x["date"], x["value"]
        assert iso in series and x["indicator"]["id"] == code and year not in series[iso]
        if value is not None:
            assert 0 <= value <= 100
            series[iso][year] = value
    assert all(len(s) >= 3 for s in series.values())
    return {"updated": meta["lastupdated"], "series": series}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--raw", type=Path)
    parser.add_argument("--as-of", type=dt.date.fromisoformat, default=dt.date.today())
    args = parser.parse_args()
    stamp = args.as_of.isoformat()
    firms, industries = {}, {}
    for ticker, cik in COMPANIES.items():
        url = f"https://data.sec.gov/api/xbrl/companyfacts/CIK{cik:010}.json"
        firms[ticker] = annual(fetch(ticker, url, args.raw), cik, stamp)
    for code in INDICATORS:
        url = (f"https://api.worldbank.org/v2/country/{';'.join(COUNTRIES)}/indicator/{code}"
               f"?format=json&date={START}:{args.as_of.year}&per_page=1000")
        industries[code] = sectors(fetch(code, url, args.raw), code)
    out = Path("data.json")
    if out.exists():
        old = json.loads(out.read_text())
        for name, history in old["firms"].items():
            assert len(firms[name]) >= len(history), name
        for code, previous in old["industries"].items():
            assert industries[code]["updated"] >= previous["updated"]
    tmp = out.with_suffix(".tmp")
    tmp.write_text(json.dumps(dict(asOf=stamp, firms=firms, industries=industries), indent=2)+"\n")
    tmp.replace(out)


if __name__ == "__main__":
    main()
