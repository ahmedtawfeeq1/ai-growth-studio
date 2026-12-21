"""Shared helpers for the Promoat starter kit. Stdlib only, no installs.

Key handling: read PROMOAT_KEY from the environment, never print it.
"""
import json
import mimetypes
import os
import sys
import time
import urllib.error
import urllib.request
import uuid

BASE = os.environ.get("PROMOAT_BASE_URL", "https://platform.promoat.ai").rstrip("/")
API = BASE + "/api/partner/v1"
KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDS_PATH = os.path.join(KIT, "tools", "ids.json")


def key():
    k = os.environ.get("PROMOAT_KEY", "").strip()
    if not k:
        sys.exit(
            "PROMOAT_KEY is not set.\n"
            'Run:  export PROMOAT_KEY="pmat_..."   (from platform.promoat.ai/partner)\n'
            "Do not paste the key into a chat."
        )
    return k


def call(method, path, body=None, headers=None, raw=None, timeout=180):
    """One API call. Returns parsed JSON, or exits with the server's message."""
    url = path if path.startswith("http") else API + path
    data = None
    hdrs = {"Authorization": "Bearer " + key()}
    if raw is not None:
        data = raw
        hdrs["Content-Type"] = (headers or {}).get("Content-Type", "application/octet-stream")
    elif body is not None:
        data = json.dumps(body).encode()
        hdrs["Content-Type"] = "application/json"
    for k, v in (headers or {}).items():
        hdrs[k] = v
    req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors="replace")
        try:
            detail = json.dumps(json.loads(detail), indent=2, ensure_ascii=False)
        except Exception:
            pass
        sys.exit(f"{method} {url} -> HTTP {e.code}\n{detail}")
    except urllib.error.URLError as e:
        sys.exit(f"{method} {url} -> network error: {e.reason}")


def upload(path):
    """Upload a local file, return its file_url (good for 24 hours)."""
    with open(path, "rb") as f:
        data = f.read()
    ctype = mimetypes.guess_type(path)[0] or "application/octet-stream"
    if ctype == "audio/mpeg":
        ctype = "audio/mpeg"
    if len(data) <= 4_000_000:
        r = call("POST", "/uploads", raw=data, headers={"Content-Type": ctype})
        return r["file_url"]
    # Bigger files: ask for a one-time link, then PUT the bytes to it.
    up = call("POST", "/uploads", body={"content_type": ctype, "bytes": len(data)})
    req = urllib.request.Request(
        up["upload_url"], data=data, method="PUT",
        headers={"Content-Type": up["headers"]["Content-Type"]},
    )
    with urllib.request.urlopen(req, timeout=600):
        pass
    return up["file_url"]


def load_ids():
    if not os.path.exists(IDS_PATH):
        sys.exit("No tools/ids.json yet — run:  python3 tools/setup.py")
    with open(IDS_PATH, encoding="utf-8") as f:
        return json.load(f)


def save_ids(d):
    with open(IDS_PATH, "w", encoding="utf-8") as f:
        json.dump(d, f, indent=2)
        f.write("\n")


def new_key():
    return str(uuid.uuid4())


def wait_for(workflow_id, every=10):
    """Poll a job until it finishes. Prints progress in place."""
    last = None
    while True:
        s = call("GET", f"/jobs/{workflow_id}/status")
        status = s.get("status")
        phase = s.get("phase") or ""
        prog = s.get("progress")
        line = f"{status} {phase} {prog if prog is not None else ''}".strip()
        if line != last:
            print("  " + line, flush=True)
            last = line
        if status == "completed":
            return s
        if status == "failed":
            print(json.dumps(s, indent=2, ensure_ascii=False))
            sys.exit("The job failed; nothing beyond the reserved credits was charged.")
        time.sleep(every)
