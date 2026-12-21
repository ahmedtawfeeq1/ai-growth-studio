#!/usr/bin/env python3
"""Spend-guarded HeyGen v3 runner for AI presenter videos.

Reads HEYGEN_API_KEY silently from env or repo .env (never prints secrets).
Stdlib + curl + ffprobe only.

Subcommands:
  status
  looks
  estimate --audio <file> [--engine ...] [--resolution ...] [--service-tier ...]
  generate --audio <file> --out <out.mp4> --max-usd <cap> --yes [options]
"""
import argparse
import datetime
import json
import math
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONFIG_PATH = ROOT / "video-studio" / "config" / "heygen.json"


def load_config():
    return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))


def load_key():
    k = os.environ.get("HEYGEN_API_KEY", "").strip()
    if k:
        return k
    for env_path in (ROOT / ".env",):
        if env_path.exists():
            for line in env_path.read_text(encoding="utf-8").splitlines():
                s = line.strip()
                if s and not s.startswith("#") and "=" in s:
                    ek, ev = s.split("=", 1)
                    if ek.strip() == "HEYGEN_API_KEY":
                        val = ev.strip().strip('"').strip("'")
                        if val:
                            return val
    sys.exit("HEYGEN_API_KEY not found in env or .env (never paste it in chat).")


def api_req(method, url, key, body=None, headers=None, timeout=60):
    hdrs = {
        "x-api-key": key,
        "Accept": "application/json",
        "User-Agent": "ai-growth-studio/1.0",
    }
    data = None
    if body is not None:
        data = json.dumps(body).encode("utf-8")
        hdrs["Content-Type"] = "application/json"
    if headers:
        hdrs.update(headers)
    req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.loads(r.read().decode("utf-8") or "{}"), dict(r.headers)
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="replace")
        try:
            parsed = json.loads(raw)
        except Exception:
            parsed = {"raw": raw}
        return e.code, parsed, dict(e.headers)


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=nw=1:nk=1", str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def calc_cost(cfg, dur_s: float, engine: str, resolution: str, service_tier: str) -> float:
    rate = cfg["rates_usd_per_sec"][engine][resolution]
    mult = cfg.get("fast_multiplier", 2.0) if service_tier == "fast" else 1.0
    # Conservative ceil to whole second (matches HeyGen billing floor safety)
    return round(math.ceil(dur_s * 100.0) / 100.0 * rate * mult, 4)


def resolve_look_id(cfg, value: str | None) -> str | None:
    if not value:
        return None
    looks = cfg["looks"]
    if value in looks:
        entry = looks[value]
        return entry["id"] if isinstance(entry, dict) else entry
    return value


def upload_asset(cfg, key, file_path: Path, idem_key: str) -> dict:
    url = cfg["api_base"].rstrip("/") + "/assets"
    cmd = [
        "curl", "-sS", "-X", "POST", url,
        "-H", f"x-api-key: {key}",
        "-H", f"Idempotency-Key: {idem_key}-asset",
        "-F", f"file=@{file_path}",
    ]
    raw = subprocess.check_output(cmd, text=True)
    data = json.loads(raw)
    if "data" not in data or "asset_id" not in data["data"]:
        sys.exit(f"Asset upload failed: {json.dumps(data, indent=2)}")
    return data["data"]


def cmd_status(cfg, key, _args):
    code, body, _ = api_req("GET", cfg["api_base"] + "/users/me", key)
    if code != 200:
        sys.exit(f"GET /users/me -> HTTP {code}: {json.dumps(body, indent=2)}")
    d = body.get("data", {})
    w = d.get("wallet", {})
    print(json.dumps({
        "email": d.get("email"),
        "name": f"{d.get('first_name', '')} {d.get('last_name', '')}".strip(),
        "billing_type": d.get("billing_type"),
        "currency": w.get("currency"),
        "remaining_balance": w.get("remaining_balance"),
        "auto_reload": (w.get("auto_reload") or {}).get("enabled"),
    }, indent=2))


def cmd_looks(cfg, key, _args):
    gid = cfg.get("avatar_group_id", "").strip()
    if not gid:
        sys.exit("avatar_group_id is empty in video-studio/config/heygen.json. Run onboarding-setup or set it first.")
    url = f"{cfg['api_base']}/avatars/looks?group_id={gid}&ownership=private"
    code, body, _ = api_req("GET", url, key)
    if code != 200:
        sys.exit(f"GET /avatars/looks -> HTTP {code}: {json.dumps(body, indent=2)}")
    for i, lk in enumerate(body.get("data", []), 1):
        print(
            f"{i}. id={lk['id']} | type={lk.get('avatar_type')} | "
            f"name={lk.get('name')} | {lk.get('image_width')}x{lk.get('image_height')} "
            f"({lk.get('preferred_orientation')}) | engines={lk.get('supported_api_engines')}"
        )


def cmd_estimate(cfg, key, args):
    audio_path = Path(args.audio)
    if not audio_path.exists():
        sys.exit(f"Audio file not found: {audio_path}")
    dur = probe_duration(audio_path)
    code, body, _ = api_req("GET", cfg["api_base"] + "/users/me", key)
    bal = float(((body.get("data") or {}).get("wallet") or {}).get("remaining_balance", 0.0)) if code == 200 else None

    rows = []
    for eng in (["heygen-avatar-6-turbo", "heygen-avatar-6"] if not args.engine else [args.engine]):
        est = calc_cost(cfg, dur, eng, args.resolution, args.service_tier)
        rows.append({
            "engine": eng,
            "resolution": args.resolution,
            "service_tier": args.service_tier,
            "duration_s": round(dur, 3),
            "estimated_usd": round(est, 2),
            "remaining_balance_usd": bal,
            "sufficient_balance": (bal >= est) if bal is not None else None,
        })
    print(json.dumps({"audio": str(audio_path), "estimates": rows, "spend_usd": 0.0}, indent=2))


def cmd_generate(cfg, key, args):
    if not args.yes:
        sys.exit("Refusing to spend USD without explicit --yes flag. Run `estimate` first.")
    audio_path = Path(args.audio)
    if not audio_path.exists():
        sys.exit(f"Audio file not found: {audio_path}")
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    meta_path = out_path.with_suffix(".meta.json")

    dur = probe_duration(audio_path)
    est = calc_cost(cfg, dur, args.engine, args.resolution, args.service_tier)
    code, me_body, _ = api_req("GET", cfg["api_base"] + "/users/me", key)
    if code != 200:
        sys.exit(f"Pre-flight GET /users/me failed: HTTP {code}")
    bal = float(((me_body.get("data") or {}).get("wallet") or {}).get("remaining_balance", 0.0))

    print(f"Pre-flight: dur={dur:.2f}s | engine={args.engine} | res={args.resolution} | tier={args.service_tier}")
    print(f"Estimated USD: ${est:.2f} | Cap: ${args.max_usd:.2f} | Wallet: ${bal:.2f}")
    if est > args.max_usd + 1e-6:
        sys.exit(f"ABORTED BEFORE SPEND: est ${est:.2f} > --max-usd ${args.max_usd:.2f}")
    if est > bal + 1e-6:
        sys.exit(f"ABORTED BEFORE SPEND: est ${est:.2f} > wallet balance ${bal:.2f}")

    look_id = resolve_look_id(cfg, args.look)
    ref_id = resolve_look_id(cfg, args.reference_look) if args.reference_look and args.reference_look != "none" else None
    idem_key = str(uuid.uuid4())

    print("Uploading audio via POST /v3/assets...")
    asset = upload_asset(cfg, key, audio_path, idem_key)
    asset_id = asset["asset_id"]
    print(f"Uploaded asset_id={asset_id}")

    engine_obj = {
        "type": args.engine,
        "motion_expressiveness": args.expressiveness,
    }
    if ref_id and ref_id != look_id:
        engine_obj["reference_look_id"] = ref_id

    payload = {
        "type": "avatar",
        "avatar_id": look_id,
        "audio_asset_id": asset_id,
        "engine": engine_obj,
        "resolution": args.resolution,
        "aspect_ratio": args.aspect_ratio,
        "service_tier": args.service_tier,
    }
    if args.motion_prompt:
        payload["motion_prompt"] = args.motion_prompt
    if args.title:
        payload["title"] = args.title

    meta = {
        "idempotency_key": idem_key,
        "created_at": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
        "audio_path": str(audio_path),
        "audio_duration_s": round(dur, 3),
        "estimated_usd": round(est, 4),
        "max_usd": args.max_usd,
        "wallet_before_usd": bal,
        "asset": asset,
        "payload": payload,
    }
    meta_path.write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")

    print("Submitting POST /v3/videos...")
    code, resp, _ = api_req(
        "POST", cfg["api_base"] + "/videos", key,
        body=payload, headers={"Idempotency-Key": idem_key},
    )
    meta["create_http_status"] = code
    meta["create_response"] = resp
    meta_path.write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    if code not in (200, 201, 202):
        sys.exit(f"POST /v3/videos -> HTTP {code}: {json.dumps(resp, indent=2)}")

    video_id = (resp.get("data") or {}).get("video_id")
    if not video_id:
        sys.exit(f"Missing video_id in response: {json.dumps(resp, indent=2)}")
    meta["video_id"] = video_id
    meta_path.write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Queued video_id={video_id}. Polling GET /v3/videos/{video_id} ...")

    t0 = time.time()
    while True:
        time.sleep(10)
        elapsed = int(time.time() - t0)
        code, st_body, hdrs = api_req("GET", f"{cfg['api_base']}/videos/{video_id}", key)
        if code == 429:
            wait = int(hdrs.get("Retry-After", "15"))
            print(f"[{elapsed:3d}s] HTTP 429 — sleeping {wait}s", flush=True)
            time.sleep(wait)
            continue
        if code != 200:
            print(f"[{elapsed:3d}s] poll HTTP {code}: {json.dumps(st_body)[:200]}", flush=True)
            if elapsed > 900:
                sys.exit("Timed out polling video status.")
            continue
        d = st_body.get("data") or {}
        status = d.get("status")
        print(f"[{elapsed:3d}s] status={status}", flush=True)
        if status in ("completed", "failed", "cancelled", "canceled"):
            meta["final_status"] = st_body
            break
        if elapsed > 900:
            meta["final_status"] = st_body
            meta_path.write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
            sys.exit(f"TIMEOUT waiting for {video_id}")

    meta_path.write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    final_d = (meta["final_status"].get("data") or {})
    if final_d.get("status") != "completed":
        sys.exit(f"Video did not complete: {json.dumps(meta['final_status'], indent=2)}")

    video_url = final_d.get("video_url")
    if not video_url:
        sys.exit(f"No video_url in completed payload: {json.dumps(meta['final_status'], indent=2)}")
    subprocess.check_call(["curl", "-fsSL", "-o", str(out_path), video_url])
    print(f"Downloaded {out_path} ({out_path.stat().st_size} bytes)")

    code, after_body, _ = api_req("GET", cfg["api_base"] + "/users/me", key)
    if code == 200:
        bal_after = float(((after_body.get("data") or {}).get("wallet") or {}).get("remaining_balance", 0.0))
        meta["wallet_after_usd"] = bal_after
        meta["actual_usd_spent"] = round(bal - bal_after, 4)
        print(f"Wallet after: ${bal_after:.2f} (spent: ${bal - bal_after:.2f})")
    meta_path.write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")


def main():
    cfg = load_config()
    defs = cfg["defaults"]

    ap = argparse.ArgumentParser(description="AI Growth Studio spend-guarded HeyGen v3 runner")
    sub = ap.add_subparsers(dest="cmd", required=True)

    sub.add_parser("status", help="Check HeyGen wallet balance (FREE)")
    sub.add_parser("looks", help="List configured avatar group looks & engines (FREE)")

    pe = sub.add_parser("estimate", help="Estimate USD cost from audio file duration (FREE)")
    pe.add_argument("--audio", required=True)
    pe.add_argument("--engine", choices=["heygen-avatar-6-turbo", "heygen-avatar-6"], default=None)
    pe.add_argument("--resolution", choices=["1080p", "2k"], default=defs["resolution"])
    pe.add_argument("--service-tier", choices=["default", "fast"], default=defs["service_tier"])

    pg = sub.add_parser("generate", help="Upload audio and generate HeyGen Avatar 6 video (SPENDS USD)")
    pg.add_argument("--audio", required=True)
    pg.add_argument("--out", required=True)
    pg.add_argument("--max-usd", type=float, required=True)
    pg.add_argument("--yes", action="store_true", help="Explicit confirmation to spend wallet balance")
    pg.add_argument("--look", default=defs["look"])
    pg.add_argument("--reference-look", default=defs["reference_look"])
    pg.add_argument("--engine", choices=["heygen-avatar-6-turbo", "heygen-avatar-6"], default=defs["engine"])
    pg.add_argument("--expressiveness", choices=["less", "default"], default=defs["motion_expressiveness"])
    pg.add_argument("--resolution", choices=["1080p", "2k"], default=defs["resolution"])
    pg.add_argument("--aspect-ratio", default=defs["aspect_ratio"])
    pg.add_argument("--service-tier", choices=["default", "fast"], default=defs["service_tier"])
    pg.add_argument("--motion-prompt", default=None)
    pg.add_argument("--title", default=None)

    args = ap.parse_args()
    key = load_key()
    if args.cmd == "status":
        cmd_status(cfg, key, args)
    elif args.cmd == "looks":
        cmd_looks(cfg, key, args)
    elif args.cmd == "estimate":
        cmd_estimate(cfg, key, args)
    elif args.cmd == "generate":
        cmd_generate(cfg, key, args)


if __name__ == "__main__":
    main()
