"""Restore inactive filing schedules on a main-branch push or an independent local check."""
import datetime as dt
import json
import os
import subprocess
from zoneinfo import ZoneInfo

REPO = "haiiibin/haiiibin.github.io"
PRIMARY = "annual-filings.yml"
RECOVERY = "annual-filings-recovery.yml"
WORKFLOWS = (PRIMARY, RECOVERY)
SHANGHAI = ZoneInfo("Asia/Shanghai")
BASE = f"repos/{REPO}/actions/workflows/"


def api(workflow, operation="state"):
    if workflow not in WORKFLOWS:
        raise ValueError("Unexpected workflow")
    method, suffix = {"state": ("GET", ""), "enable": ("PUT", "/enable"),
                      "runs": ("GET", "/runs?branch=main&per_page=100"),
                      "dispatch": ("POST", "/dispatches")}[operation]
    command = ["gh", "api", "--hostname", "github.com", "--method", method, BASE + workflow + suffix]
    if operation == "dispatch":
        if workflow != RECOVERY:
            raise ValueError("Only the recovery workflow can be dispatched")
        command.extend(["-f", "ref=main"])
    data = subprocess.check_output(command, timeout=35, stderr=subprocess.PIPE)
    return json.loads(data) if data else {}


def status(workflow, request):
    obj = request(workflow)
    if obj["path"] != ".github/workflows/" + workflow:
        raise ValueError("Unexpected workflow path")
    return obj["state"]


def needs_catchup(scheduled, request):
    for workflow in WORKFLOWS:
        for run in request(workflow, "runs")["workflow_runs"]:
            if run["event"] not in {"schedule", "workflow_dispatch"}:
                continue
            if run["status"] != "completed":
                return False
            created = dt.datetime.fromisoformat(run["created_at"].replace("Z", "+00:00"))
            if created < scheduled:
                continue
            if workflow == PRIMARY and (run["conclusion"] == "success" or
                    (run["event"] == "workflow_dispatch" and run["actor"]["login"] == "github-actions[bot]")):
                return False
    return True


def wake(now, request=api, *, fallback=False):
    restored = []
    states = {}
    for target in WORKFLOWS:
        current = status(target, request)
        if current == "disabled_inactivity":
            current = status(target, request)
            if current == "disabled_inactivity":
                request(target, "enable")
                current = status(target, request)
                if current != "active":
                    raise RuntimeError("Could not confirm reactivation of " + target)
                restored.append(target)
        states[target] = current
    print("Filing workflow states:", states, "restored:", restored, flush=True)
    if any(value != "active" for value in states.values()):
        return "Preserved manual or restricted state. No dispatch."
    if not restored and not fallback:
        return "No inactive filing schedules."
    local = now.astimezone(SHANGHAI)
    scheduled = local.replace(hour=9, minute=15, second=0, microsecond=0)
    if local < scheduled or not needs_catchup(scheduled, request):
        return "No outstanding filing check."
    if any(status(target, request) != "active" for target in WORKFLOWS):
        return "Workflow state changed. No dispatch."
    # The recovery workflow serializes requests and checks the day's history once more.
    request(RECOVERY, "dispatch")
    return "Requested a recovery check on main."


if __name__ == "__main__":
    event = os.environ.get("GITHUB_EVENT_NAME")
    if (os.environ.get("GITHUB_REPOSITORY") != REPO or os.environ.get("GITHUB_REF") != "refs/heads/main"
            or event not in {"push", "workflow_dispatch"}):
        raise SystemExit("Run from the portfolio's main branch")
    print(wake(dt.datetime.now(SHANGHAI), fallback=event == "workflow_dispatch"))
