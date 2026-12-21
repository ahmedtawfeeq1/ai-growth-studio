#!/usr/bin/env python3
"""Local Arabic / Multilingual ASR CLI powered by Cohere Transcribe models.

Supports:
  - CohereLabs/cohere-transcribe-2.0 (default; 2B, 14 langs, 10 ms word timestamps, verbatim/clean)
  - CohereLabs/cohere-transcribe-2.0-nano (0.5B, same features, faster)
  - CohereLabs/cohere-transcribe-arabic-07-2026 (2B, Arabic/English, gated, no word timestamps)

Usage examples:
  transcribe_cohere.py clip.wav
  transcribe_cohere.py clip.mp4 --timestamps --srt --json --out-dir ./transcripts
  transcribe_cohere.py --batch path/to/takes_*.wav --json --out report.json
  transcribe_cohere.py clip.wav --model 2.0-nano --lang ar --mode clean
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import tempfile
import time
import wave
from pathlib import Path
from typing import Any

MODEL_ALIASES: dict[str, str] = {
    "2.0": "CohereLabs/cohere-transcribe-2.0",
    "cohere-transcribe-2.0": "CohereLabs/cohere-transcribe-2.0",
    "2.0-nano": "CohereLabs/cohere-transcribe-2.0-nano",
    "nano": "CohereLabs/cohere-transcribe-2.0-nano",
    "cohere-transcribe-2.0-nano": "CohereLabs/cohere-transcribe-2.0-nano",
    "arabic-07-2026": "CohereLabs/cohere-transcribe-arabic-07-2026",
    "cohere-transcribe-arabic-07-2026": "CohereLabs/cohere-transcribe-arabic-07-2026",
}

BREAK_PUNCT = (".", "!", "?", "؟", "،", ",", ";", "؛")


def resolve_model_id(name: str) -> str:
    return MODEL_ALIASES.get(name.strip(), name.strip())


def is_16k_mono_pcm16_wav(path: Path) -> bool:
    if path.suffix.lower() != ".wav":
        return False
    try:
        with wave.open(str(path), "rb") as wf:
            return (
                wf.getnchannels() == 1
                and wf.getframerate() == 16000
                and wf.getsampwidth() == 2
            )
    except Exception:
        return False


def get_wav_duration(path: Path) -> float:
    with wave.open(str(path), "rb") as wf:
        frames = wf.getnframes()
        rate = wf.getframerate()
        return frames / float(rate) if rate else 0.0


def ensure_16k_mono_wav(src: Path, tmp_dir: Path, idx: int) -> tuple[Path, float]:
    if is_16k_mono_pcm16_wav(src):
        return src, get_wav_duration(src)
    dst = tmp_dir / f"audio_{idx:04d}.wav"
    cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-i",
        str(src),
        "-vn",
        "-ac",
        "1",
        "-ar",
        "16000",
        "-c:a",
        "pcm_s16le",
        str(dst),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg failed on {src}: {res.stderr.strip()}")
    return dst, get_wav_duration(dst)


def select_device_and_dtype(device_arg: str, dtype_arg: str):
    import torch

    if device_arg == "auto":
        if torch.cuda.is_available():
            device = "cuda"
        elif torch.backends.mps.is_available():
            device = "mps"
        else:
            device = "cpu"
    else:
        device = device_arg

    if dtype_arg == "auto":
        if device in ("cuda", "mps"):
            dtype = torch.bfloat16
        else:
            dtype = torch.float32
    else:
        dtype_map = {
            "fp32": torch.float32,
            "float32": torch.float32,
            "fp16": torch.float16,
            "float16": torch.float16,
            "bf16": torch.bfloat16,
            "bfloat16": torch.bfloat16,
        }
        if dtype_arg not in dtype_map:
            raise ValueError(f"Unsupported --dtype: {dtype_arg}")
        dtype = dtype_map[dtype_arg]

    return device, dtype


def load_engine(model_id: str, device: str, dtype):
    from transformers import AutoModelForSpeechSeq2Seq, AutoProcessor

    processor = AutoProcessor.from_pretrained(model_id)
    model = AutoModelForSpeechSeq2Seq.from_pretrained(model_id, dtype=dtype).to(device)
    model.eval()
    return processor, model


def group_words_into_segments(
    words: list[dict[str, Any]],
    max_words: int = 10,
    max_dur_s: float = 4.0,
    pause_break_s: float = 0.45,
) -> list[dict[str, Any]]:
    if not words:
        return []
    segments: list[dict[str, Any]] = []
    cur: list[dict[str, Any]] = []
    for idx, w in enumerate(words):
        if cur:
            gap = w["start"] - cur[-1]["end"]
            dur = w["end"] - cur[0]["start"]
            prev_ends_punct = cur[-1]["word"].endswith(BREAK_PUNCT)
            remaining = len(words) - idx
            hit_size_limit = (len(cur) >= max_words or dur >= max_dur_s) and remaining > 1
            if gap >= pause_break_s or prev_ends_punct or hit_size_limit:
                segments.append(
                    {
                        "start": cur[0]["start"],
                        "end": cur[-1]["end"],
                        "text": " ".join(x["word"] for x in cur).strip(),
                        "words": cur,
                    }
                )
                cur = []
        cur.append(w)
    if cur:
        segments.append(
            {
                "start": cur[0]["start"],
                "end": cur[-1]["end"],
                "text": " ".join(x["word"] for x in cur).strip(),
                "words": cur,
            }
        )
    return segments


def fmt_ts_srt(sec: float) -> str:
    ms = max(0, int(round(sec * 1000)))
    h, rem = divmod(ms, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def fmt_ts_vtt(sec: float) -> str:
    ms = max(0, int(round(sec * 1000)))
    h, rem = divmod(ms, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d}.{ms:03d}"


def render_srt(segments: list[dict[str, Any]], fallback_text: str, duration_s: float) -> str:
    if not segments:
        return f"1\n{fmt_ts_srt(0.0)} --> {fmt_ts_srt(duration_s)}\n{fallback_text}\n"
    blocks = []
    for i, seg in enumerate(segments, 1):
        blocks.append(f"{i}\n{fmt_ts_srt(seg['start'])} --> {fmt_ts_srt(seg['end'])}\n{seg['text']}\n")
    return "\n".join(blocks)


def render_vtt(segments: list[dict[str, Any]], fallback_text: str, duration_s: float) -> str:
    lines = ["WEBVTT", ""]
    if not segments:
        lines.append(f"{fmt_ts_vtt(0.0)} --> {fmt_ts_vtt(duration_s)}\n{fallback_text}\n")
        return "\n".join(lines)
    for seg in segments:
        lines.append(f"{fmt_ts_vtt(seg['start'])} --> {fmt_ts_vtt(seg['end'])}\n{seg['text']}\n")
    return "\n".join(lines)


def transcribe_v2_batch(
    processor,
    model,
    wav_paths: list[Path],
    durations: list[float],
    lang: str | None,
    mode: str,
    want_timestamps: bool,
    max_new_tokens: int | None,
) -> list[dict[str, Any]]:
    import torch

    t0 = time.perf_counter()
    audio_arg: Any = str(wav_paths[0]) if len(wav_paths) == 1 else [str(p) for p in wav_paths]
    inputs = processor.apply_transcription_request(
        audio_arg,
        language=lang,
        transcript_mode=mode,
    )
    chunk_idx = inputs.get("audio_chunk_index")
    inputs = inputs.to(model.device, dtype=model.dtype)

    gen_kwargs: dict[str, Any] = {}
    if max_new_tokens is not None:
        gen_kwargs["max_new_tokens"] = max_new_tokens

    with torch.inference_mode():
        if want_timestamps:
            outputs = model.generate(**inputs, return_alignment_logits=True, **gen_kwargs)
            sequences = outputs.sequences
        else:
            sequences = model.generate(**inputs, **gen_kwargs)

    if model.device.type == "mps":
        torch.mps.synchronize()
    elif model.device.type == "cuda":
        torch.cuda.synchronize()

    decoded = processor.decode(
        sequences,
        skip_special_tokens=True,
        audio_chunk_index=chunk_idx,
    )
    texts = decoded if isinstance(decoded, list) else [decoded]

    ts_list: list[dict[str, Any]] = []
    if want_timestamps:
        raw_seq_transcripts = processor.decode(sequences, skip_special_tokens=True)
        ts = processor.align_word_timestamps(
            raw_seq_transcripts,
            outputs.alignment_logits,
            inputs["attention_mask"],
            language=lang,
            audio_chunk_index=chunk_idx,
        )
        ts_list = ts if isinstance(ts, list) else [ts]

    elapsed_total = time.perf_counter() - t0
    per_item_elapsed = elapsed_total / max(1, len(wav_paths))

    out: list[dict[str, Any]] = []
    for i, dur_s in enumerate(durations):
        text = texts[i].strip() if i < len(texts) else ""
        rtfx = (dur_s / per_item_elapsed) if per_item_elapsed > 0 else 0.0
        entry: dict[str, Any] = {
            "duration_s": round(dur_s, 3),
            "elapsed_s": round(per_item_elapsed, 3),
            "batch_elapsed_s": round(elapsed_total, 3),
            "batch_size": len(wav_paths),
            "rtfx": round(rtfx, 2),
            "text": text,
            "timestamps_supported": True,
        }
        if want_timestamps and i < len(ts_list):
            words = [
                {
                    "word": ch["text"].strip(),
                    "start": round(float(ch["timestamp"][0]), 3),
                    "end": round(float(ch["timestamp"][1]), 3),
                }
                for ch in ts_list[i].get("chunks", [])
            ]
            entry["words"] = words
            entry["segments"] = group_words_into_segments(words)
        out.append(entry)
    return out


def transcribe_v1_one(
    processor,
    model,
    wav_path: Path,
    duration_s: float,
    lang: str | None,
    max_new_tokens: int | None,
) -> dict[str, Any]:
    import soundfile as sf
    import torch

    t0 = time.perf_counter()
    audio, sr = sf.read(str(wav_path), dtype="float32")
    if audio.ndim > 1:
        audio = audio.mean(axis=1)
    lang_code = lang or "ar"
    inputs = processor(
        audio,
        sampling_rate=sr,
        return_tensors="pt",
        language=lang_code,
    )
    chunk_idx = inputs.get("audio_chunk_index")
    inputs = inputs.to(model.device, dtype=model.dtype)
    gen_kwargs: dict[str, Any] = {"max_new_tokens": max_new_tokens or 256}
    with torch.inference_mode():
        outputs = model.generate(**inputs, **gen_kwargs)
    if model.device.type == "mps":
        torch.mps.synchronize()
    elif model.device.type == "cuda":
        torch.cuda.synchronize()
    decode_kwargs: dict[str, Any] = {"skip_special_tokens": True}
    if chunk_idx is not None:
        decode_kwargs["audio_chunk_index"] = chunk_idx
        decode_kwargs["language"] = lang_code
    decoded = processor.decode(outputs, **decode_kwargs)
    text = (decoded[0] if isinstance(decoded, list) else decoded).strip()
    elapsed_s = time.perf_counter() - t0
    rtfx = (duration_s / elapsed_s) if elapsed_s > 0 else 0.0
    return {
        "duration_s": round(duration_s, 3),
        "elapsed_s": round(elapsed_s, 3),
        "rtfx": round(rtfx, 2),
        "text": text,
        "timestamps_supported": False,
    }


def parse_args() -> argparse.Namespace:
    ap = argparse.ArgumentParser(
        description="Transcribe audio/video locally using Cohere Transcribe models."
    )
    ap.add_argument("inputs", nargs="+", help="One or more audio or video files.")
    ap.add_argument(
        "--model",
        default="2.0",
        help="Model alias (2.0, 2.0-nano, arabic-07-2026) or Hugging Face repo ID (default: 2.0).",
    )
    ap.add_argument(
        "--lang",
        default="ar",
        help="Language code (ar, en, ..., or 'auto' for language detection on 2.0). Default: ar.",
    )
    ap.add_argument(
        "--mode",
        choices=("verbatim", "clean"),
        default="verbatim",
        help="Transcript mode for Cohere Transcribe 2.0 (default: verbatim).",
    )
    ap.add_argument(
        "--timestamps",
        action="store_true",
        help="Compute 10 ms word-level timestamps (Cohere Transcribe 2.0 / 2.0-nano).",
    )
    ap.add_argument("--json", action="store_true", help="Output structured JSON.")
    ap.add_argument("--srt", action="store_true", help="Output SRT subtitles (enables --timestamps).")
    ap.add_argument("--vtt", action="store_true", help="Output WebVTT subtitles (enables --timestamps).")
    ap.add_argument("--batch", action="store_true", help="Treat outputs as a batch list.")
    ap.add_argument(
        "--batch-size",
        type=int,
        default=4,
        help="Batch size for multi-file v2 inference (default: 4).",
    )
    ap.add_argument("--out", help="Write single combined output to this file path.")
    ap.add_argument("--out-dir", help="Write per-file outputs (.txt/.json/.srt/.vtt) to this directory.")
    ap.add_argument(
        "--device",
        choices=("auto", "mps", "cuda", "cpu"),
        default="auto",
        help="Compute device (default: auto).",
    )
    ap.add_argument(
        "--dtype",
        choices=("auto", "bf16", "fp16", "fp32"),
        default="auto",
        help="Model precision (default: auto -> bf16 on MPS/CUDA, fp32 on CPU).",
    )
    ap.add_argument(
        "--max-new-tokens",
        type=int,
        default=None,
        help="Optional override for maximum decoder tokens per chunk.",
    )
    ap.add_argument("--quiet", action="store_true", help="Suppress stderr status logs.")
    return ap.parse_args()


def main() -> int:
    args = parse_args()
    files = [Path(p).expanduser().resolve() for p in args.inputs]
    for f in files:
        if not f.exists():
            print(f"Error: file not found: {f}", file=sys.stderr)
            return 1

    model_id = resolve_model_id(args.model)
    lang = None if args.lang.lower() == "auto" else args.lang
    want_ts = args.timestamps or args.srt or args.vtt
    device, dtype = select_device_and_dtype(args.device, args.dtype)

    if not args.quiet:
        print(
            f"[cohere-asr] loading {model_id} on {device} ({str(dtype).replace('torch.', '')})...",
            file=sys.stderr,
        )

    t_load = time.perf_counter()
    processor, model = load_engine(model_id, device, dtype)
    load_s = time.perf_counter() - t_load
    is_v2 = hasattr(processor, "apply_transcription_request")
    if not args.quiet:
        print(f"[cohere-asr] model ready in {load_s:.2f}s", file=sys.stderr)

    out_dir = Path(args.out_dir).expanduser().resolve() if args.out_dir else None
    if out_dir:
        out_dir.mkdir(parents=True, exist_ok=True)

    results: list[dict[str, Any]] = []
    with tempfile.TemporaryDirectory(prefix="cohere_asr_") as tmp:
        tmp_dir = Path(tmp)
        prepared = [ensure_16k_mono_wav(src, tmp_dir, idx) for idx, src in enumerate(files)]

        if is_v2:
            bs = max(1, args.batch_size)
            for start in range(0, len(files), bs):
                chunk_files = files[start : start + bs]
                chunk_wavs = [p[0] for p in prepared[start : start + bs]]
                chunk_durs = [p[1] for p in prepared[start : start + bs]]
                batch_res = transcribe_v2_batch(
                    processor=processor,
                    model=model,
                    wav_paths=chunk_wavs,
                    durations=chunk_durs,
                    lang=lang,
                    mode=args.mode,
                    want_timestamps=want_ts,
                    max_new_tokens=args.max_new_tokens,
                )
                for src, res in zip(chunk_files, batch_res):
                    entry = {
                        "file": str(src),
                        "name": src.name,
                        "model": model_id,
                        "device": device,
                        "dtype": str(dtype).replace("torch.", ""),
                        "language": args.lang,
                        "mode": args.mode,
                        **res,
                    }
                    results.append(entry)
                    if not args.quiet:
                        print(
                            f"[cohere-asr] {src.name}: {entry['duration_s']:.2f}s audio in {entry['elapsed_s']:.2f}s ({entry['rtfx']:.1f}x RT)",
                            file=sys.stderr,
                        )
        else:
            for src, (wav_path, dur_s) in zip(files, prepared):
                res = transcribe_v1_one(
                    processor=processor,
                    model=model,
                    wav_path=wav_path,
                    duration_s=dur_s,
                    lang=lang,
                    max_new_tokens=args.max_new_tokens,
                )
                entry = {
                    "file": str(src),
                    "name": src.name,
                    "model": model_id,
                    "device": device,
                    "dtype": str(dtype).replace("torch.", ""),
                    "language": args.lang,
                    "mode": args.mode,
                    **res,
                }
                results.append(entry)
                if not args.quiet:
                    print(
                        f"[cohere-asr] {src.name}: {entry['duration_s']:.2f}s audio in {entry['elapsed_s']:.2f}s ({entry['rtfx']:.1f}x RT)",
                        file=sys.stderr,
                    )

        if out_dir:
            for src, entry in zip(files, results):
                stem = src.stem
                (out_dir / f"{stem}.txt").write_text(entry["text"] + "\n", encoding="utf-8")
                if args.json:
                    (out_dir / f"{stem}.json").write_text(
                        json.dumps(entry, ensure_ascii=False, indent=2) + "\n",
                        encoding="utf-8",
                    )
                if args.srt:
                    srt_txt = render_srt(entry.get("segments", []), entry["text"], entry["duration_s"])
                    (out_dir / f"{stem}.srt").write_text(srt_txt, encoding="utf-8")
                if args.vtt:
                    vtt_txt = render_vtt(entry.get("segments", []), entry["text"], entry["duration_s"])
                    (out_dir / f"{stem}.vtt").write_text(vtt_txt, encoding="utf-8")

    # Determine stdout / --out payload
    if args.json:
        payload: Any = (
            {
                "model": model_id,
                "device": device,
                "dtype": str(dtype).replace("torch.", ""),
                "language": args.lang,
                "mode": args.mode,
                "load_s": round(load_s, 3),
                "count": len(results),
                "results": results,
            }
            if (args.batch or len(results) > 1)
            else results[0]
        )
        rendered = json.dumps(payload, ensure_ascii=False, indent=2)
    elif args.srt and not out_dir and len(results) == 1:
        r = results[0]
        rendered = render_srt(r.get("segments", []), r["text"], r["duration_s"]).rstrip("\n")
    elif args.vtt and not out_dir and len(results) == 1:
        r = results[0]
        rendered = render_vtt(r.get("segments", []), r["text"], r["duration_s"]).rstrip("\n")
    else:
        if len(results) == 1 and not args.batch:
            rendered = results[0]["text"]
        else:
            rendered = "\n".join(f"{r['name']}\t{r['text']}" for r in results)

    if args.out:
        out_path = Path(args.out).expanduser().resolve()
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(rendered + "\n", encoding="utf-8")
    elif not out_dir:
        print(rendered)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
