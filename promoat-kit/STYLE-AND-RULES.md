# Promoat Brand Style & Rules

Customize this file during `onboarding-setup` from `config/brand_brain.yaml`.

- **Presenter & Consent**: Confirm written consent before photo-mode characters or voice clones.
- **Language & Pronunciation**: Note any exact brand phonetic spellings required for TTS.
- **Product Truth**: Only show real, redacted product screens via `scene_photos` (`role: "product"`). Never let generated frames invent fake UI.
- **Setting**: Optionally pass a clean room/office background (`role: "setting"`).
- **Script Limits**: Hard cap `59.5s` of speech (`~35 words ≈ 15s`, `~60 words ≈ 25s`, `~95 words ≈ 40s`; stay under `~100 words` for non-Latin scripts).
- **Privacy Gate**: Only fictional demo brand data (`config/brand_brain.yaml → privacy_gate.fictional_demo_brand_name`).
