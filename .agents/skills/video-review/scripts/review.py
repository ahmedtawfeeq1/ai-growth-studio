#!/usr/bin/env python3
"""Make a video reviewable: probe, timestamped frame sheets, loudness, word-timed transcript, pauses.
Usage: python3 -I review.py VIDEO [--out DIR] [--every SEC] [--cols N] [--lang ar] [--engine mlx_whisper|cohere] [--no-transcript]
Local only: ffmpeg + PIL + mlx_whisper (or Cohere Transcribe 2.0 via video-studio/scripts/cohere-asr). Nothing is uploaded."""
import argparse, json, re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw

def run(*a):
    return subprocess.run(a, capture_output=True, text=True)

def find_cohere_asr() -> Path:
    here = Path(__file__).resolve()
    for parent in here.parents:
        candidate = parent / "video-studio" / "scripts" / "cohere-asr"
        if candidate.is_file():
            return candidate
    raise FileNotFoundError("Could not locate video-studio/scripts/cohere-asr relative to review.py")

ap = argparse.ArgumentParser()
ap.add_argument("video"); ap.add_argument("--out"); ap.add_argument("--every", type=float, default=2.0)
ap.add_argument("--cols", type=int, default=6); ap.add_argument("--lang", default="ar")
ap.add_argument("--engine", choices=("mlx_whisper", "cohere"), default="mlx_whisper")
ap.add_argument("--cohere-model", default="2.0")
ap.add_argument("--transcript-mode", choices=("verbatim", "clean"), default="verbatim")
ap.add_argument("--no-transcript", action="store_true"); ap.add_argument("--tile", type=int, default=320)
a = ap.parse_args()
v = Path(a.video).expanduser().resolve()
out = Path(a.out) if a.out else v.with_suffix("").parent / (v.stem + "-review")
(out / "frames").mkdir(parents=True, exist_ok=True)

p = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(v)).stdout)
vs = next(s for s in p["streams"] if s["codec_type"] == "video")
au = next((s for s in p["streams"] if s["codec_type"] == "audio"), None)
dur = float(p["format"]["duration"])
info = {"file": str(v), "duration_s": round(dur, 2), "size": f'{vs["width"]}x{vs["height"]}',
        "fps": vs["r_frame_rate"], "audio": bool(au)}

# frames every N seconds + sheets (max 24 tiles per sheet)
run("ffmpeg", "-v", "error", "-y", "-i", str(v), "-vf", f"fps=1/{a.every},scale={a.tile}:-2", str(out / "frames" / "f_%04d.jpg"))
fs = sorted((out / "frames").glob("f_*.jpg"))
sheets = []
for n in range(0, len(fs), 24):
    ims = [Image.open(f).convert("RGB") for f in fs[n:n+24]]
    w, h = ims[0].size; cols = min(a.cols, len(ims)); rows = (len(ims) + cols - 1) // cols
    g = Image.new("RGB", (cols * (w + 4), rows * (h + 4)), "white"); d = ImageDraw.Draw(g)
    for i, im in enumerate(ims):
        x, y = (i % cols) * (w + 4), (i // cols) * (h + 4); g.paste(im, (x, y))
        d.rectangle((x, y, x + 52, y + 14), fill="black"); d.text((x + 3, y + 2), f"{(n+i)*a.every:.1f}s", fill="white")
    sp = out / f"sheet-{n//24+1:02d}.jpg"; g.save(sp, quality=85); sheets.append(str(sp))
info["frames"] = len(fs); info["sheets"] = sheets

# loudness
if au:
    r = run("ffmpeg", "-nostats", "-i", str(v), "-af", "ebur128=peak=true", "-f", "null", "-")
    m = {k: re.findall(rf"{k}:\s+(-?[\d.]+)", r.stderr) for k in ("I", "Peak")}
    info["loudness_lufs"] = m["I"][-1] if m["I"] else None; info["true_peak_dbfs"] = m["Peak"][-1] if m["Peak"] else None

# transcript + pauses
if au and not a.no_transcript:
    wav = out / "audio.wav"
    run("ffmpeg", "-v", "error", "-y", "-i", str(v), "-ac", "1", "-ar", "16000", str(wav))
    if a.engine == "cohere":
        cohere_bin = find_cohere_asr()
        res = run(
            str(cohere_bin), str(wav),
            "--model", a.cohere_model,
            "--lang", a.lang,
            "--mode", a.transcript_mode,
            "--timestamps", "--json", "--quiet",
        )
        if res.returncode != 0:
            raise RuntimeError(f"cohere-asr failed: {res.stderr.strip()}")
        data = json.loads(res.stdout)
        words = data.get("words", [])
        segments = data.get("segments", [])
        if segments:
            lines = [f'[{s["start"]:.1f}-{s["end"]:.1f}] {s["text"].strip()}' for s in segments]
        else:
            lines = [f'[0.0-{dur:.1f}] {data.get("text", "").strip()}']
        info["transcript_engine"] = f"cohere:{data.get('model', a.cohere_model)}"
    else:
        import mlx_whisper
        t = mlx_whisper.transcribe(str(wav), path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language=a.lang, word_timestamps=True)
        words = [w for s in t["segments"] for w in s.get("words", [])]
        lines = [f'[{s["start"]:.1f}-{s["end"]:.1f}] {s["text"].strip()}' for s in t["segments"]]
        info["transcript_engine"] = "mlx_whisper:whisper-large-v3-turbo"
    pauses = [(round(b["start"] - a_["end"], 2), round(a_["end"], 2)) for a_, b in zip(words, words[1:]) if b["start"] - a_["end"] >= 0.35]
    (out / "transcript.txt").write_text("\n".join(lines), encoding="utf-8")
    (out / "words.json").write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
    info["words"] = len(words); info["pauses_ge_0.35s"] = [{"len_s": l, "at_s": at} for l, at in pauses]
    wav.unlink()
(out / "report.json").write_text(json.dumps(info, ensure_ascii=False, indent=1), encoding="utf-8")
print(json.dumps(info, ensure_ascii=False, indent=1)); print("out:", out)
