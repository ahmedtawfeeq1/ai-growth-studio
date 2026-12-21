# Promoat Starter Kit (`promoat-kit/`)

Self-contained kit for creating vertical `9:16` talking-head, multi-scene, podcast, and freeform AI videos with the Promoat Partner API (`https://platform.promoat.ai`).

## Quick Start (Once Per Brand / Presenter)
1. Put **1–3 clear photos** of your consented presenter in `01-selfies/` (`.jpg`/`.png`/`.webp`).
2. Optionally copy `01-selfies/EDIT-NOTE.example.txt` → `01-selfies/EDIT-NOTE.txt` and edit styling notes.
3. Put **25+ seconds of clean speech** in `02-voice/` (`.mp3`/`.wav`/`.m4a`, mono, normalized to `-16 LUFS`).
4. Optional: put redacted product shots in `03-product-shots/`, a background/room photo in `04-setting/`, brand logo files in `05-brand/`, and copy `tools/photo_map.example.json` → `tools/photo_map.json`.
5. Run setup:
   ```bash
   export PROMOAT_KEY="pmat_..."   # never paste in chat
   cd promoat-kit
   python3 tools/setup.py --name "Presenter Name" --lang en
   ```
   Open the printed `sheet_image_url` and play the voice `preview_url` before spending video credits.

## Render a Video (Quote-First)
```bash
python3 tools/render.py 07-scripts/bodies/example-reel-15s.json
```
`render.py` fills `__CHARACTER_ID__`, `__VOICE_ID__`, and any `__FILE_URL_<name>__` placeholders from `tools/photo_map.json`, prints the credit quote, waits for your `y`, then queues and polls until complete.

## Hard Rules
- Never paste `PROMOAT_KEY` in chat or commit `.env` / `tools/ids.json`.
- Always confirm credit quotes before paid calls (`POST /videos/estimate` or `dry_run: true`).
- Only use consented presenter likenesses and fictional/redacted product screens.
- Use `presenter-promoat-pipeline` + `promoat` skills for full agent workflows.
