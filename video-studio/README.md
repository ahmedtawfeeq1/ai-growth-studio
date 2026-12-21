# Video Studio (`video-studio/`)

Company-agnostic motion-graphics, footage-overlay, cloned-voiceover, and spend-guarded AI presenter studio.

## Folder Layout
```text
video-studio/
├── config/
│   ├── heygen.json           # Your HeyGen v3 avatar group, looks & defaults (no secrets)
│   └── voice.json            # Your Fish Audio default voice ID & model (no secrets)
├── scripts/
│   ├── hf.sh                 # Invokes HyperFrames CLI under Node >= 22
│   ├── fish_vo.py            # Cloned VO CLI (Fish Audio -> optional -14 LUFS -> Whisper)
│   ├── heygen_v3.py          # Spend-guarded HeyGen v3 runner (status / looks / estimate / generate)
│   ├── probe_footage.sh      # JSON metadata probe (resolution, fps, duration, codecs, audio)
│   ├── transcribe_footage.sh # Local Whisper or Cohere ASR -> .srt, .vtt, .json
│   └── cohere-asr / transcribe_cohere.py
├── templates/
│   ├── promo-ui/             # 1920x1080 HyperFrames SaaS UI promo starter
│   └── footage-overlay/      # 1920x1080 HyperFrames overlay starter
└── projects/                 # Copy a template here for each new video
```

## Quick Commands

### 1. Voiceover (Fish Audio)
```bash
# List your Fish Audio voice models (free, read-only)
python3 video-studio/scripts/fish_vo.py --list-voices

# Generate -14 LUFS normalized VO + Whisper timestamps
python3 video-studio/scripts/fish_vo.py \
  script.txt video-studio/projects/my-video/assets/vo.mp3 \
  --lang en --model s3-pro-free --loudnorm --transcribe
```

### 2. HeyGen v3 Presenter (Spend-Guarded)
```bash
# Check wallet balance & list avatar looks (FREE)
python3 video-studio/scripts/heygen_v3.py status
python3 video-studio/scripts/heygen_v3.py looks

# Estimate exact USD cost before spending (FREE)
python3 video-studio/scripts/heygen_v3.py estimate --audio path/to/vo.mp3

# Render ONLY after explicit human approval of --max-usd
python3 video-studio/scripts/heygen_v3.py generate \
  --audio path/to/vo.mp3 --out video-studio/projects/my-video/out/presenter.mp4 \
  --max-usd 3.00 --yes
```

### 3. Local Motion Graphics & Footage Overlays (HyperFrames, $0)
```bash
cp -R video-studio/templates/promo-ui video-studio/projects/my-launch
cd video-studio/projects/my-launch
../../scripts/hf.sh preview        # Interactive Studio preview
../../scripts/hf.sh check --json   # Validate render contract
../../scripts/hf.sh snapshot --at 2.5
../../scripts/hf.sh render -o out/my-launch.mp4
```

### 4. Local Footage Inspection & Transcription
```bash
./video-studio/scripts/probe_footage.sh path/to/clip.mp4
./video-studio/scripts/transcribe_footage.sh path/to/clip.mp4 out/transcripts auto
```

See `docs/video_guides/VIDEO_PRODUCTION_PLAYBOOK.md` for choosing between HeyGen, Promoat, Cinetic v3, HyperFrames, Remotion, Motion-Reel, and Paper-Video.
