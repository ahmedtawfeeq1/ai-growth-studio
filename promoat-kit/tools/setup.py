#!/usr/bin/env python3
"""Create a character and voice clone on Promoat, once.

    export PROMOAT_KEY="pmat_..."
    python3 tools/setup.py --name "Presenter Name" --lang en

Uploads up to 3 photos from 01-selfies/ and voice clips from 02-voice/,
creates a photo-mode character and a cloned voice, and writes ids to tools/ids.json.
Free: a character costs nothing, the first voice clone on an account is free.
"""
import argparse
import glob
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from promoat_kit import KIT, call, load_ids, save_ids, upload  # noqa: E402


def find_files(folder, exts):
    files = []
    for ext in exts:
        files.extend(glob.glob(os.path.join(folder, f"*.{ext}")))
        files.extend(glob.glob(os.path.join(folder, f"*.{ext.upper()}")))
    return sorted(set(files))


def main():
    ap = argparse.ArgumentParser(description="Promoat one-time character + voice setup")
    ap.add_argument("--name", default="Brand Presenter", help="Character display name")
    ap.add_argument("--voice-name", default=None, help="Voice clone display name (defaults to '<name> voice')")
    ap.add_argument("--lang", default="en", help="Preview language code (e.g., en, ar, es)")
    args = ap.parse_args()

    selfies = find_files(os.path.join(KIT, "01-selfies"), ("jpg", "jpeg", "png", "webp"))[:3]
    samples = find_files(os.path.join(KIT, "02-voice"), ("mp3", "wav", "m4a", "ogg"))[:25]
    edit_note_path = os.path.join(KIT, "01-selfies", "EDIT-NOTE.txt")
    edit_note = (
        open(edit_note_path, encoding="utf-8").read().strip()[:500]
        if os.path.exists(edit_note_path)
        else "Natural studio lighting, clean smart-casual attire, realistic skin texture, exact likeness."
    )

    if not selfies:
        sys.exit("No photos found in promoat-kit/01-selfies/ (.jpg/.jpeg/.png/.webp).")
    if not samples:
        sys.exit("No audio clips found in promoat-kit/02-voice/ (.mp3/.wav/.m4a/.ogg).")

    ids = {}
    if os.path.exists(os.path.join(KIT, "tools", "ids.json")):
        ids = load_ids()
        if ids.get("character_id") and ids.get("voice_id"):
            print(f"Already set up: character {ids['character_id']}, voice {ids['voice_id']}")
            print("Delete tools/ids.json if you want to recreate them.")
            return

    bal = call("GET", "/usage/summary")
    print(f"Balance: {bal.get('credits_balance')} credits")

    print(f"Uploading {len(selfies)} selfie(s)…")
    selfie_urls = [upload(p) for p in selfies]

    print("Creating character (free)…")
    ch = call("POST", "/characters", {
        "name": args.name,
        "selfie_image_urls": selfie_urls,
        "edit_instructions": edit_note,
    })
    ids["character_id"] = ch["character_id"]
    ids["sheet_image_url"] = ch.get("sheet_image_url")
    save_ids(ids)
    print(f"  character_id: {ch['character_id']}")
    print(f"  sheet: {ch.get('sheet_image_url')}")
    print("  -> Open the sheet and inspect the face BEFORE spending on a video.")

    print(f"Uploading {len(samples)} voice clip(s)…")
    sample_urls = [upload(p) for p in samples]

    print("Cloning voice (free the first time per account)…")
    vo = call("POST", "/voices", {
        "name": args.voice_name or f"{args.name} voice",
        "sample_urls": sample_urls,
        "preview_language": args.lang,
    })
    ids["voice_id"] = vo["voice_id"]
    ids["voice_preview_url"] = vo.get("preview_url")
    save_ids(ids)
    print(f"  voice_id: {vo['voice_id']}  ({vo.get('credits_charged')} credits)")
    print(f"  preview: {vo.get('preview_url')}")
    for w in vo.get("warnings") or []:
        print(f"  warning: {w}")

    print("\nDone. tools/ids.json written. Next:")
    print("  python3 tools/render.py 07-scripts/bodies/<your-script>.json")


if __name__ == "__main__":
    main()
