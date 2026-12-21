#!/usr/bin/env python3
"""Fish Audio cloned voiceover helper for video-studio (stdlib only).

Resolves FISH_API_KEY from:
  1. $FISH_API_KEY environment variable
  2. <repo_root>/.env
Never prints or logs the API key.

Examples:
  python3 video-studio/scripts/fish_vo.py --list-voices
  python3 video-studio/scripts/fish_vo.py --text "Hello world" out/vo.mp3
  python3 video-studio/scripts/fish_vo.py script.txt out/vo.mp3 --lang en --loudnorm --transcribe
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
STUDIO_DIR = SCRIPT_DIR.parent
REPO_ROOT = STUDIO_DIR.parent
VOICE_CONFIG_PATH = STUDIO_DIR / "config" / "voice.json"
TRANSCRIBE_SCRIPT = SCRIPT_DIR / "transcribe_footage.sh"


def load_voice_config() -> dict:
    if VOICE_CONFIG_PATH.is_file():
        return json.loads(VOICE_CONFIG_PATH.read_text(encoding="utf-8"))
    return {}


def read_key_from_dotenv(env_path: Path) -> str | None:
    if not env_path.is_file():
        return None
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[len("export ") :].strip()
        if line.startswith("FISH_API_KEY="):
            val = line.split("=", 1)[1].strip().strip('"').strip("'")
            if val:
                return val
    return None


def resolve_api_key() -> tuple[str, str]:
    env_val = os.environ.get("FISH_API_KEY", "").strip()
    if env_val:
        return env_val, "env:FISH_API_KEY"
    for candidate in (REPO_ROOT / ".env",):
        val = read_key_from_dotenv(candidate)
        if val:
            return val, str(candidate.relative_to(REPO_ROOT))
    sys.exit(
        "Error: FISH_API_KEY not found. Set FISH_API_KEY in your environment or .env."
    )


def resolve_voice_id(cli_voice: str | None, config: dict) -> str | None:
    if cli_voice:
        return cli_voice.strip()
    env_voice = os.environ.get("FISH_VOICE_ID", "").strip()
    if env_voice:
        return env_voice
    cfg_voice = str(config.get("default_voice_id", "")).strip()
    return cfg_voice or None


def http_request(req: urllib.request.Request) -> bytes:
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            return resp.read()
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")[:300]
        hint = ""
        if exc.code == 401:
            hint = " (invalid or expired FISH_API_KEY)"
        elif exc.code == 402:
            hint = " (no credit on account; retry with --model s3-pro-free)"
        elif exc.code == 403:
            hint = " (API key missing required scope)"
        elif exc.code == 429:
            hint = " (rate limit reached; wait and retry)"
        sys.exit(f"Fish Audio HTTP {exc.code}{hint}: {body}")


def infer_format(out_path: Path, explicit_fmt: str | None) -> str:
    if explicit_fmt:
        return explicit_fmt
    ext = out_path.suffix.lower().lstrip(".")
    if ext in {"mp3", "wav", "opus"}:
        return ext
    return "mp3"


def run_loudnorm(src_path: Path, dst_path: Path, audio_format: str) -> None:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        sys.exit("Error: ffmpeg not found on PATH (required for --loudnorm).")
    cmd = [
        ffmpeg,
        "-y",
        "-v",
        "error",
        "-i",
        str(src_path),
        "-af",
        "loudnorm=I=-14:TP=-1.5:LRA=11",
    ]
    if audio_format == "mp3":
        cmd += ["-c:a", "libmp3lame", "-b:a", "192k"]
    elif audio_format == "opus":
        cmd += ["-c:a", "libopus", "-b:a", "96k"]
    elif audio_format == "wav":
        cmd += ["-c:a", "pcm_s16le"]
    cmd.append(str(dst_path))
    subprocess.run(cmd, check=True)


def parse_args() -> argparse.Namespace:
    ap = argparse.ArgumentParser(
        description="Generate cloned voiceovers with Fish Audio for video-studio."
    )
    ap.add_argument(
        "script_file",
        nargs="?",
        help="Path to UTF-8 text script file (omit when using --text).",
    )
    ap.add_argument(
        "out_file",
        nargs="?",
        help="Output audio path (e.g. out/vo.mp3 or out/vo.wav).",
    )
    ap.add_argument("--text", help="Inline script text instead of a script file.")
    ap.add_argument("--voice", help="Fish Audio reference voice model ID.")
    ap.add_argument(
        "--model",
        choices=["s3-pro-free", "s3-pro"],
        help="Fish Audio TTS model (defaults to config/voice.json or s3-pro-free).",
    )
    ap.add_argument(
        "--lang",
        default="auto",
        help="Language hint: auto, ar, en, etc. (default: auto).",
    )
    ap.add_argument("--speed", type=float, help="Speech speed (0.5 to 2.0).")
    ap.add_argument("--temp", type=float, help="Sampling temperature.")
    ap.add_argument(
        "--format",
        dest="audio_format",
        choices=["mp3", "wav", "opus"],
        help="Audio format (default: inferred from output extension, else mp3).",
    )
    ap.add_argument(
        "--no-loudnorm-api",
        action="store_true",
        help="Disable Fish API prosody.normalize_loudness.",
    )
    ap.add_argument(
        "--loudnorm",
        action="store_true",
        help="Normalize saved audio to -14 LUFS using ffmpeg.",
    )
    ap.add_argument(
        "--transcribe",
        action="store_true",
        help="Run transcribe_footage.sh after generation to produce .srt/.vtt/.json.",
    )
    ap.add_argument(
        "--list-voices",
        action="store_true",
        help="List your Fish Audio voice models (read-only) and exit.",
    )
    return ap.parse_args()


def main() -> None:
    args = parse_args()
    config = load_voice_config()
    api_key, key_source = resolve_api_key()
    default_voice = resolve_voice_id(None, config)
    headers = {"Authorization": f"Bearer {api_key}"}

    if args.list_voices:
        req = urllib.request.Request(
            "https://api.fish.audio/model?self=true&page_size=50",
            headers=headers,
        )
        data = json.loads(http_request(req).decode("utf-8"))
        items = data.get("items", [])
        print(f"Fish Audio key source: {key_source}")
        if not items:
            print("No custom voice models found on this account.")
            return
        for item in items:
            vid = item.get("_id") or item.get("id") or ""
            marker = " [default]" if default_voice and vid == default_voice else ""
            print(
                f"{vid} | {item.get('title', '')} | {item.get('state', '')} | "
                f"{item.get('visibility', '')}{marker}"
            )
        return

    script_file = args.script_file
    out_file = args.out_file
    if args.text and script_file and not out_file:
        out_file = script_file
        script_file = None

    if not out_file or not (args.text or script_file):
        sys.exit(
            "Error: provide SCRIPT_FILE and OUT_FILE, or --text '...' OUT_FILE "
            "(or use --list-voices)."
        )

    if args.text is not None:
        text = args.text.strip()
    else:
        script_path = Path(script_file)
        if not script_path.is_file():
            sys.exit(f"Error: script file not found: {script_path}")
        text = script_path.read_text(encoding="utf-8").strip()

    if not text:
        sys.exit("Error: script text is empty.")

    out_path = Path(out_file)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    voice_id = resolve_voice_id(args.voice, config)
    model = args.model or str(config.get("default_model", "s3-pro-free"))
    audio_format = infer_format(out_path, args.audio_format)

    body: dict = {"text": text, "format": audio_format}
    if args.lang and args.lang != "auto":
        body["language"] = args.lang
    if voice_id:
        body["reference_id"] = voice_id
    if args.speed is not None or args.no_loudnorm_api:
        body["prosody"] = {
            "speed": args.speed if args.speed is not None else 1.0,
            "normalize_loudness": not args.no_loudnorm_api,
        }
    if args.temp is not None:
        body["temperature"] = args.temp

    tts_headers = {
        **headers,
        "Content-Type": "application/json",
        "model": model,
    }
    req = urllib.request.Request(
        "https://api.fish.audio/v1/tts",
        data=json.dumps(body).encode("utf-8"),
        headers=tts_headers,
    )
    audio_bytes = http_request(req)

    if args.loudnorm:
        with tempfile.NamedTemporaryFile(
            suffix=f".{audio_format}", delete=False
        ) as tmp_file:
            tmp_path = Path(tmp_file.name)
            tmp_file.write(audio_bytes)
        try:
            run_loudnorm(tmp_path, out_path, audio_format)
        finally:
            tmp_path.unlink(missing_ok=True)
    else:
        out_path.write_bytes(audio_bytes)

    size_bytes = out_path.stat().st_size
    voice_label = voice_id or "(account default)"
    print(
        f"Saved {out_path} ({size_bytes} bytes, model={model}, voice={voice_label}, "
        f"format={audio_format}, loudnorm={args.loudnorm}, key={key_source})"
    )

    if args.transcribe:
        if not TRANSCRIBE_SCRIPT.is_file():
            sys.exit(f"Error: transcribe script missing: {TRANSCRIBE_SCRIPT}")
        transcript_dir = out_path.parent / "transcripts"
        subprocess.run(
            [str(TRANSCRIBE_SCRIPT), str(out_path), str(transcript_dir), args.lang],
            check=True,
        )


if __name__ == "__main__":
    main()
