#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

ENGINE="whisper"
COHERE_MODEL="2.0"
COHERE_MODE="verbatim"
POSITIONAL=()

while [ $# -gt 0 ]; do
  case "$1" in
    --engine)
      ENGINE="${2:?Missing value for --engine}"
      shift 2
      ;;
    --model)
      COHERE_MODEL="${2:?Missing value for --model}"
      shift 2
      ;;
    --mode)
      COHERE_MODE="${2:?Missing value for --mode}"
      shift 2
      ;;
    -h|--help)
      echo "Usage: $0 [--engine whisper|cohere] [--model 2.0|2.0-nano|arabic-07-2026] [--mode verbatim|clean] <video_path> [output_dir] [lang]" >&2
      exit 0
      ;;
    --)
      shift
      while [ $# -gt 0 ]; do POSITIONAL+=("$1"); shift; done
      ;;
    -*)
      echo "Error: unknown option: $1" >&2
      exit 1
      ;;
    *)
      POSITIONAL+=("$1")
      shift
      ;;
  esac
done

if [ ${#POSITIONAL[@]} -lt 1 ]; then
  echo "Usage: $0 [--engine whisper|cohere] [--model 2.0|2.0-nano|arabic-07-2026] [--mode verbatim|clean] <video_path> [output_dir] [lang]" >&2
  exit 1
fi

VIDEO_PATH="${POSITIONAL[0]}"
if [ ! -f "$VIDEO_PATH" ]; then
  echo "Error: file not found: $VIDEO_PATH" >&2
  exit 1
fi

VIDEO_DIR="$(cd "$(dirname "$VIDEO_PATH")" && pwd)"
BASE_NAME="$(basename "$VIDEO_PATH")"
STEM="${BASE_NAME%.*}"
OUT_DIR="${POSITIONAL[1]:-$VIDEO_DIR/transcripts}"
LANG_CODE="${POSITIONAL[2]:-auto}"

mkdir -p "$OUT_DIR"
OUT_PREFIX="$OUT_DIR/$STEM"

if [ "$ENGINE" = "cohere" ]; then
  "$SCRIPT_DIR/cohere-asr" "$VIDEO_PATH" \
    --model "$COHERE_MODEL" \
    --lang "$LANG_CODE" \
    --mode "$COHERE_MODE" \
    --timestamps \
    --srt --vtt --json \
    --out-dir "$OUT_DIR"

  echo "Transcripts generated (engine=cohere, model=$COHERE_MODEL):"
  for ext in txt srt vtt json; do
    if [ -f "${OUT_PREFIX}.${ext}" ]; then
      echo "  ${OUT_PREFIX}.${ext}"
    fi
  done
  exit 0
elif [ "$ENGINE" != "whisper" ]; then
  echo "Error: unsupported --engine '$ENGINE' (expected: whisper or cohere)" >&2
  exit 1
fi

MODEL_PATH="${WHISPER_MODEL:-$HOME/.cache/whisper-cpp/ggml-small.bin}"

if [ ! -f "$MODEL_PATH" ]; then
  echo "Error: Whisper model not found at $MODEL_PATH" >&2
  exit 1
fi

if command -v whisper-cli >/dev/null 2>&1; then
  WHISPER_BIN="whisper-cli"
elif command -v whisper-cpp >/dev/null 2>&1; then
  WHISPER_BIN="whisper-cpp"
else
  echo "Error: whisper-cli / whisper-cpp not found. Install via: brew install whisper-cpp" >&2
  exit 1
fi

TMP_WAV="$(mktemp -t whisper_audio_XXXXXX).wav"
trap 'rm -f "$TMP_WAV"' EXIT

ffmpeg -y -v error -i "$VIDEO_PATH" -vn -ac 1 -ar 16000 -c:a pcm_s16le "$TMP_WAV"

JSON_FLAG="-ojf"
if ! "$WHISPER_BIN" --help 2>&1 | grep -q -- "-ojf"; then
  JSON_FLAG="-oj"
fi

"$WHISPER_BIN" -m "$MODEL_PATH" -l "$LANG_CODE" -osrt -ovtt "$JSON_FLAG" -of "$OUT_PREFIX" -f "$TMP_WAV"

echo "Transcripts generated:"
for ext in srt vtt json; do
  if [ -f "${OUT_PREFIX}.${ext}" ]; then
    echo "  ${OUT_PREFIX}.${ext}"
  fi
done
