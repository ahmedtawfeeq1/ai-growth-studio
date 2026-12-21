# Voice & Captions Guide

This document defines **how** your brand writes across organic posts, ad copy, carousels, and short-form video scripts. All brand-specific values live in **`config/brand_brain.yaml`**.

## Core Principles (Evidence-Based)
1. **Give value now, never promise it later.** Every post delivers something immediately usable: steps, a decision rule, an exact script/prompt, a checklist, or a concrete insight.
2. **Concrete beats abstract.** Name the real tool, setting, timeframe, and count. Round numbers honestly when exact numbers aren't public.
3. **Hook in the first line.** Use one of four proven openers:
   - A real cost paid or mistake made
   - A real line a customer or teammate said
   - A sharp contrast reveal ("This isn't X; it's Y")
   - A direct qualifying question for your ICP
4. **Match your brand's POV & register** from `config/brand_brain.yaml → voice_and_content` (`speaker_pov`, `dialect_or_register`, `reader_address`).
5. **No repeated formula.** Rotate post structures instead of refilling one template:
   - Use-case story (problem → data → fix → result → lesson)
   - Story / launch announcement
   - Timestamped log or chat transcript
   - Before / after comparison
   - Numbered tactical list
   - Myth vs. fact
   - Single hard question answered
6. **Clean rhythm & formatting:**
   - Short paragraphs (1 idea each) with a blank line between.
   - Keep a single sentence on one line; break lines only for distinct list items.
   - Respect `emoji_policy` in `config/brand_brain.yaml`.
   - Run every draft against `banned_phrases` and `product_truth.never_claim`.

## Ending CTA Block
Read `voice_and_content.signature_ending_block` and `voice_and_content.hashtags` from `config/brand_brain.yaml`. For short-form Reels/Stories/ads, compress to:
`Hook line + 1-sentence value + short CTA + required hashtags`.

## Pre-Delivery Checklist
- [ ] Every factual claim verified against `config/brand_brain.yaml → product_truth`
- [ ] Zero banned phrases, filler words, or translationese
- [ ] Distinct structure from the last 2–3 posts
- [ ] Flag any new number or claim needing human sign-off
- [ ] Output caption inside a code block for easy copy-paste
