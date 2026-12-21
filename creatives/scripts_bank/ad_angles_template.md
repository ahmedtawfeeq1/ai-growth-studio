# Ad Angles Matrix (`creatives/scripts_bank/ad_angles_template.md`)

Map every creative batch to distinct **angle IDs** so ad retrieval engines (e.g., Meta Andromeda, TikTok Smart+) treat each ad as a genuinely distinct concept rather than slight edits of one script.

| Angle ID | Strategic Theme | Hook Pattern (First 1–3s) | Visual Concept | CTA |
| :--- | :--- | :--- | :--- | :--- |
| `E01_CORE_PAIN` | Off-hours / urgent lost opportunity | "Still handling [painful bottleneck] manually after hours?" | Split-screen / time-stamped demo showing instant resolution | Primary CTA |
| `E02_WASTED_SPEND` | Spending budget with leaking conversion | "Paying to get [input]… then losing them at [leak]?" | Overwhelmed messy state vs. structured workflow | Primary CTA |
| `E03_SPEED_ADVANTAGE` | Differentiator + speed / proof metric | "Did you know [verified speed/stat] increases [outcome]?" | Product walkthrough + clean human handoff | Primary CTA |
| `E04_VISIBILITY_CONTROL` | Oversight, QA & founder visibility | "How many [opportunities] slip between 'we'll follow up' and 'forgot'?" | Dashboard / alert / summary report UI | Primary CTA |
| `E05_VERTICAL_PROOF` | Industry-specific proof per ICP | "If you run a [ICP vertical], here is how [fictional brand] fixes [pain]." | Vertical workflow demo with redacted/fictional data | Primary CTA |

## Onboarding Instruction
During `onboarding-setup`, create `creatives/scripts_bank/ad_angles.md` replacing these placeholders with real hooks written in your company's language, voice, and ICP segments from `config/brand_brain.yaml`.
