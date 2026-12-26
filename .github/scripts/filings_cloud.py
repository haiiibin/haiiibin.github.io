"""Check original 10-K records against SEC submissions and the published research snapshot."""
import argparse
import base64
import datetime as dt
import json
import math
import os
from pathlib import Path
import re
import subprocess
import sys
import time
from zoneinfo import ZoneInfo

sys.dont_write_bytecode = True
if __name__ == "__main__":
    sys.path.insert(0, str(Path.cwd() / "research"))
import refresh as source

REPO = "haiiibin/haiiibin.github.io"
FILE = "research/data.json"
API = "repos/" + REPO
LIVE = "https://haiiibin.github.io/" + FILE
AUTHOR = {"name": "Haibin Yu", "email": "115338940+haiiibin@users.noreply.github.com"}
REPORT = ".github/annual-filings-audit.json"
INTERVAL = dt.timedelta(days=28)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def get_sec(path):
    return source.fetch("", "https://data.sec.gov/" + path, None)


def parse_index(page, since, through):
    fields = ("form", "filingDate", "reportDate", "accessionNumber")
    for form, filed, end, accession in zip(*(page[k] for k in fields), strict=True):
        if form == "10-K" and since <= filed <= through:
            require(re.fullmatch(r"\d{10}-\d{2}-\d{6}", accession), "Invalid accession")
            require(dt.date.fromisoformat(end) <= dt.date.fromisoformat(filed), "Invalid filing dates")
            yield (end, filed, accession)


def index_for(cik, since, through, get):
    name = f"CIK{cik:010}"
    item = get(f"submissions/{name}.json")
    require(int(item["cik"]) == cik, f"Unexpected SEC filer for {name}")
    history = item["filings"]
    records = set(parse_index(history["recent"], since, through))
    for archive in history["files"]:
        if archive["filingTo"] < since:
            continue
        path = archive["name"]
        require(re.fullmatch(name + r"-submissions-\d+[.]json", path), "Unexpected archive")
        records.update(parse_index(get("submissions/" + path), since, through))
    return sorted(records)


def audit(old, today, *, full=False, get=get_sec):
    require(__debug__, "Run without Python optimization so the shared data checks are enabled")
    require(set(old) == {"asOf", "firms", "industries"}, "Snapshot schema changed")
    require(dt.date.fromisoformat(old["asOf"]) <= dt.date.fromisoformat(today), "Snapshot is newer than this run")
    require(old["firms"].keys() == source.COMPANIES.keys(), "Unexpected company universe")
    firms = dict(old["firms"])
    additions = []
    for ticker, cik in source.COMPANIES.items():
        prior = old["firms"][ticker]
        start = 0 if full else len(prior)-1
        filings = index_for(cik, prior[start]["filed"], today, get)
        require(filings, f"{ticker} missing previous 10-K")
        rows = prior
        if full or len(filings) > 1:
            facts = get(f"api/xbrl/companyfacts/CIK{cik:010}.json")
            rows = source.annual(facts, cik, today)
            require(rows[:len(prior)] == prior, f"{ticker} historical figures or sources changed")
        expected = [(x["end"], x["filed"], x["url"].split("/")[-1].removesuffix("-index.html"))
                    for x in rows[start:]]
        require(expected == filings, f"{ticker} submissions and Company Facts disagree")
        for i, row in enumerate(rows[len(prior):], len(prior)):
            previous = rows[i-1]
            require(row["year"] == previous["year"]+1 and
                    dt.date.fromisoformat(row["start"]) == dt.date.fromisoformat(previous["end"])+dt.timedelta(days=1),
                    f"{ticker} discontinuous fiscal periods")
            require(all(type(row[k]) in (int, float) and math.isfinite(row[k]) for k in ("income", "sales"))
                    and row["sales"] > 0, f"{ticker} invalid USD amounts")
            additions.append(f"{ticker} FY{row['year']}")
        firms[ticker] = rows
        print(ticker, "10-K", rows[-1]["end"], "filed", rows[-1]["filed"], flush=True)
    return (dict(old, asOf=today, firms=firms) if additions else old), additions


def api(path, method="GET", payload=None):
    cmd = ["gh", "api", "--hostname", "github.com", "--method", method, API + path]
    if payload is not None:
        cmd.extend(["--input", "-"])
    answer = subprocess.check_output(cmd, input=json.dumps(payload).encode() if payload else None, timeout=60)
    return json.loads(answer) if answer else {}


def remote(path=FILE):
    item = api("/contents/" + path + "?ref=main")
    require(item["type"] == "file" and item["path"] == path and item["encoding"] == "base64",
            "Unexpected repository object")
    return item["sha"], base64.b64decode(item["content"])


def online(snapshot):
    try:
        page = subprocess.check_output(
            ["curl", "--max-time", "15", "-fsS", LIVE + "?verify=" + str(time.time_ns())])
        return page == snapshot
    except subprocess.CalledProcessError:
        return False


def deploy(snapshot, *, rebuild=False):
    # Writes made by GITHUB_TOKEN do not start a branch-based Pages deployment.
    if not rebuild and online(snapshot):
        print("Pages already matches the repository")
        return
    api("/pages/builds", "POST")
    for _ in range(30):
        time.sleep(10)
        status = api("/pages/builds/latest")
        if status["status"] == "built" and online(snapshot):
            print("VERIFIED", LIVE, status["commit"])
            return
        if status["status"] == "errored":
            raise RuntimeError("GitHub Pages could not build the repository")
    raise RuntimeError("GitHub Pages read-back timed out")


def publish(before, after, additions, *, rebuild=False):
    sha, current = remote()
    # A prior attempt may have committed the exact snapshot before a Pages timeout.
    if additions and current == after and before != after:
        print("Verified the existing data commit. Resuming the Pages check.")
        deploy(after, rebuild=rebuild)
        return
    require(current == before, "Snapshot changed on main, rerun from the latest revision")
    if additions:
        msg = "Add SEC annual filings for " + ", ".join(additions)
        result = api("/contents/" + FILE, "PUT", {
            "branch": "main", "sha": sha, "message": msg,
            "author": AUTHOR,
            "content": base64.b64encode(after).decode("ascii")})
        require(remote() == (result["content"]["sha"], after), "GitHub snapshot read-back failed")
        print("Recorded", result["commit"]["sha"], msg, flush=True)
        rebuild = True
    else:
        require(before == after, "No new reports, but the snapshot changed")
        print("UNCHANGED. No data commit.")
    deploy(after, rebuild=rebuild)


def periodic_audit(snapshot, today, *, already_checked=False):
    # Base the interval on the last successful check, so a missed run retries the next day.
    day = dt.date.fromisoformat(today)
    previous = Path(REPORT).read_bytes() if Path(REPORT).exists() else None
    if previous is not None:
        last = dt.date.fromisoformat(json.loads(previous)["verifiedOn"])
        require(last <= day, "Unexpected future audit date")
        if day < last + INTERVAL:
            print("Next full audit due", last + INTERVAL)
            return

    data = json.loads(snapshot)
    if not already_checked:
        verified, additions = audit(data, today, full=True)
        require(not additions and verified == data, "New filings during full audit, retry from main")
    sha, current = remote()
    require(current == snapshot and online(snapshot), "Snapshot or Pages changed during full audit")
    coverage = {
        ticker: {"count": len(rows), "firstFY": rows[0]["year"], "latestFY": rows[-1]["year"],
                 "latestFiled": rows[-1]["filed"], "latestFiling": rows[-1]["url"]}
        for ticker, rows in data["firms"].items()
    }
    count = sum(company["count"] for company in coverage.values())
    report = {
        "verifiedOn": today, "nextDue": (day + INTERVAL).isoformat(),
        "run": f"https://github.com/{REPO}/actions/runs/{os.environ['GITHUB_RUN_ID']}",
        "snapshot": {"url": LIVE, "gitBlob": sha, "asOf": data["asOf"]},
        "checks": ["SEC 10-K submission dates, periods and accession numbers",
                   "SEC Company Facts annual revenue and operating income",
                   "Published Pages snapshot matches the repository"],
        "filings": count, "companies": coverage,
    }
    content = (json.dumps(report, indent=2) + "\n").encode()
    payload = {"branch": "main", "message": f"Verify {count} SEC annual filings on {today}",
               "author": AUTHOR, "content": base64.b64encode(content).decode("ascii")}
    if previous is not None:
        payload["sha"], current = remote(REPORT)
        require(current == previous, "Audit record changed on main")
    result = api("/contents/" + REPORT, "PUT", payload)
    require(remote(REPORT) == (result["content"]["sha"], content), "Audit read-back failed")
    print("Recorded full audit", result["commit"]["sha"], "next due", report["nextDue"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--full", action="store_true")
    parser.add_argument("--publish", action="store_true")
    parser.add_argument("--rebuild", action="store_true")
    args = parser.parse_args()
    before = Path(FILE).read_bytes()
    today = dt.datetime.now(ZoneInfo("Asia/Shanghai")).date().isoformat()
    checked, additions = audit(json.loads(before), today, full=args.full)
    after = (json.dumps(checked, indent=2, allow_nan=False) + "\n").encode() if additions else before
    count = sum(len(v) for v in checked["firms"].values())
    print(today, "Annual reports:", count, "New:", len(additions), flush=True)
    if args.publish:
        require(os.environ.get("GITHUB_REPOSITORY") == REPO and os.environ.get("GITHUB_REF") == "refs/heads/main"
                and os.environ.get("GITHUB_EVENT_NAME") in ("schedule", "workflow_dispatch"),
                "Publishing requires a scheduled or manual main-branch run")
        publish(before, after, additions, rebuild=args.rebuild)
        # Keep new filings independent of the availability of older SEC archives.
        periodic_audit(after, today, already_checked=args.full)


if __name__ == "__main__":
    main()
