"""Recover the portfolio's scheduled annual filings without overriding a manual pause."""
import datetime as dt
import json
import os
import subprocess
from zoneinfo import ZoneInfo

REPO = "haiiibin/haiiibin.github.io"
WORKFLOW = "annual-filings.yml"
TARGET = f"repos/{REPO}/actions/workflows/{WORKFLOW}"
SHANGHAI = ZoneInfo("Asia/Shanghai")


def api(suffix="", method="GET", body=None):
    command = ["gh", "api", "--hostname", "github.com", "--method", method, TARGET + suffix]
    if body is not None:
        command += ["--input", "-"]
    data = subprocess.check_output(command, input=json.dumps(body).encode() if body else None, timeout=35)
    return json.loads(data) if data else {}


def state(request):
    workflow = request()
    if workflow["path"] != ".github/workflows/" + WORKFLOW:
        raise ValueError("Unexpected workflow path")
    return workflow["state"]


def recover(now, request=api, *, drill=False):
    status = state(request)
    if status == "disabled_inactivity":
        # Do not change any manually disabled workflow or repository setting.
        if state(request) != "disabled_inactivity":
            return "Workflow state changed during inspection. No action taken."
        request("/enable", "PUT")
        status = state(request)
        if status != "active":
            raise RuntimeError("Could not confirm workflow reactivation")
        print("Re-enabled annual filings after inactivity.")
    if status != "active":
        return f"Left workflow state {status} unchanged."

    local = now.astimezone(SHANGHAI)
    scheduled = local.replace(hour=9, minute=15, second=0, microsecond=0)
    if local < scheduled and not drill:
        return "The next check is not due yet."
    runs = request("/runs?branch=main&per_page=100")["workflow_runs"]
    for run in runs:
        if run["event"] not in {"schedule", "workflow_dispatch"}:
            continue
        if run["status"] != "completed":
            return "An annual filing run is already queued or in progress."
        if drill or dt.datetime.fromisoformat(run["created_at"].replace("Z", "+00:00")) < scheduled:
            continue
        if run["conclusion"] == "success":
            return "Today's check already succeeded. No recovery needed."
        if run["event"] == "workflow_dispatch" and run["actor"]["login"] == "github-actions[bot]":
            return "Recovery already attempted today. No automatic loop."

    if state(request) != "active":
        return "Workflow state changed before dispatch. No action taken."
    request("/dispatches", "POST", {"ref": "main"})
    return "Requested a fresh annual filing run on main."


if __name__ == "__main__":
    event = os.environ.get("GITHUB_EVENT_NAME")
    if (os.environ.get("GITHUB_REPOSITORY") != REPO or os.environ.get("GITHUB_REF") != "refs/heads/main"
            or event not in {"schedule", "workflow_dispatch"}):
        raise SystemExit("Recovery is restricted to the portfolio main branch")
    print(recover(dt.datetime.now(SHANGHAI),
                  drill=event == "workflow_dispatch" and os.environ.get("VERIFY_DISPATCH") == "true"))
