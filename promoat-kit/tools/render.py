#!/usr/bin/env python3
"""Quote, confirm, queue and poll one Promoat video.

    export PROMOAT_KEY="pmat_..."
    python3 tools/render.py 07-scripts/bodies/example-reel-15s.json

Fills __CHARACTER_ID__ / __VOICE_ID__ from tools/ids.json and re-uploads any
__FILE_URL_<name>__ placeholder mapped in tools/photo_map.json so bodies never
carry expired 24-hour upload links.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from promoat_kit import KIT, call, load_ids, new_key, upload, wait_for  # noqa: E402

PHOTO_MAP_PATH = os.path.join(KIT, "tools", "photo_map.json")


def load_photo_map():
    if not os.path.exists(PHOTO_MAP_PATH):
        return {}
    with open(PHOTO_MAP_PATH, encoding="utf-8") as f:
        return json.load(f)


def fill(node, ids, photo_map, cache):
    if isinstance(node, dict):
        return {k: fill(v, ids, photo_map, cache) for k, v in node.items()}
    if isinstance(node, list):
        return [fill(v, ids, photo_map, cache) for v in node]
    if isinstance(node, str):
        if node == "__CHARACTER_ID__":
            return ids["character_id"]
        if node == "__VOICE_ID__":
            return ids["voice_id"]
        if node.startswith("__FILE_URL_") and node.endswith("__"):
            name = node[len("__FILE_URL_"):-2]
            if name not in photo_map:
                sys.exit(f"Unknown placeholder {node}; add '{name}' to promoat-kit/tools/photo_map.json")
            if name not in cache:
                print(f"Uploading {photo_map[name]}…")
                cache[name] = upload(os.path.join(KIT, photo_map[name]))
            return cache[name]
    return node


def main():
    if len(sys.argv) < 2:
        sys.exit("usage: python3 tools/render.py 07-scripts/bodies/<name>.json")
    path = sys.argv[1]
    if not os.path.isabs(path) and not os.path.exists(path):
        path = os.path.join(KIT, path)
    with open(path, encoding="utf-8") as f:
        body = json.load(f)

    ids = load_ids()
    photo_map = load_photo_map()
    body = fill(body, ids, photo_map, {})

    est = call("POST", "/videos/estimate", body)
    print(f"\nQuote: {est.get('credits_required')} credits  "
          f"(balance {est.get('credits_balance')}, "
          f"~{est.get('estimated_seconds')}s of speech, {est.get('resolution')})")
    for line in est.get("lines") or []:
        print(f"  {line.get('kind')}: {line.get('credits')}")
    for w in est.get("warnings") or []:
        print(f"  warning: {w}")

    if not est.get("sufficient_credits"):
        sys.exit("Not enough credits. Top up at platform.promoat.ai/partner/plans")

    if input("\nQueue it? [y/N] ").strip().lower() not in ("y", "yes"):
        print("Nothing charged.")
        return

    body["expected_credits"] = est["credits_required"]
    job = call("POST", "/videos", body, headers={"Idempotency-Key": new_key()})
    wf = job["workflow_id"]
    print(f"Queued {wf} — reserved {job.get('credits_reserved')} credits. Polling…")

    done = wait_for(wf)
    print("\nDone.")
    print(f"  video:  {done.get('video_url')}")
    if done.get("poster_url"):
        print(f"  poster: {done.get('poster_url')}")
    print(f"  credits used: {done.get('credits_consumed')}")
    for w in done.get("warnings") or []:
        print(f"  warning: {w}")


if __name__ == "__main__":
    main()
