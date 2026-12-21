---
name: content-creation-engine
description: Write high-performing social posts, captions, ad copy, use-case stories, launches, tutorials, and video scripts calibrated to the company's voice, language, POV, and CTAs in config/brand_brain.yaml.
---

# Content Creation Engine

Company-agnostic copywriting engine combining evidence-based storytelling rules with your brand's voice config.

## Load First
1. `config/brand_brain.yaml` (`company`, `voice_and_content`, `product_truth`, `icp_segments`, `privacy_gate`)
2. `docs/creative_guides/01-VOICE-AND-CAPTIONS.md`
3. `references/post-types.md` and `references/voice-calibration-template.md`
4. Your last 2–3 published captions (to avoid repeating structures or openings)

## Evidence-Based Rules
1. **Give value now, never promise it later.** Every post delivers something usable immediately: concrete steps, a decision rule, an exact sentence/prompt to copy, a checklist, or real data.
2. **High-performing openers:**
   - A real cost paid or mistake learned
   - A real line a customer or teammate said
   - A sharp contrast reveal ("This isn't X; it's Y")
   - A direct qualifying question for the target ICP
3. **Concrete details win.** Name the real tool, setting, timeframe, and count. Round numbers honestly when exact figures aren't public.
4. **Calibrated POV.** Follow `voice_and_content.speaker_pov` (`we` for team results, `i` for founder observations) and `dialect_or_register`.
5. **Admit real limits/trade-offs.** Credibility beats hype; include the boundary or lesson in one crisp quoted line.
6. **Value first, CTA after.** Deliver the insight/resource before appending `voice_and_content.signature_ending_block`.
7. **Zero-formula rule.** Vary post shapes across consecutive posts (story, timestamped log, chat transcript, before/after, checklist, myth vs. fact, single Q&A). Only the ending block stays consistent.
8. **Ban list pass.** Check against `voice_and_content.banned_phrases` and strip translationese, filler openers, generic buzzwords, stacked triads, and unverified claims (`product_truth.never_claim`).

## Output Format
- Deliver the finished copy inside a fenced code block for one-click copy-paste.
- Add a short-form version (`hook + 1 sentence + short CTA + hashtags`) when requested for Reels, Stories, or paid ads.
- Flag any number, quote, or product claim that still needs human approval.
