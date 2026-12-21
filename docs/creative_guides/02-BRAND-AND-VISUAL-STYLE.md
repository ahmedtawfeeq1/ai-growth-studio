# Brand & Visual Style Guide

Visual system for static posts, carousels, stories, and ad creatives. Customize tokens in **`config/brand_brain.yaml → visual_identity`** and **`creatives/post_templates/_base.css`**.

## Design Tokens
| Token | CSS Variable | Purpose |
| :--- | :--- | :--- |
| Background | `--bg` | Canvas stage background (dark or light theme) |
| Primary Accent | `--accent` | Headline highlight pill, underlines, key callouts |
| Secondary Accent | `--accent-alt` | Optional pillar/feature accent (use one accent per post) |
| Primary Ink | `--ink` | Headline and high-contrast text |
| Muted Ink | `--ink-muted` | Supporting labels, source lines (use **solid** hex — never alpha on joined scripts like Arabic) |
| Semantic OK / Bad | `--ok` / `--bad` | Positive results vs. problem/drop highlights |

## Typography & Legibility
- **Minimum readable font size** on a `1080px`-wide post: **28 px** (ensures readability on a phone feed).
- Never add letter-spacing to connected scripts (e.g., Arabic).
- Set `dir="rtl"` for RTL languages (Arabic/Hebrew) and `dir="ltr"` for Latin languages.
- Keep Latin numbers inside `direction: ltr` wrappers when mixed with RTL text.

## Safe Margins
- **4:5 Feed (`1080×1350`, rendered @2× = `2160×2700`)**: Keep logos, headlines, and URLs at least **100 px** from top and bottom edges so platform CTA buttons/crops never clip content.
- **9:16 Stories / Reels / TikTok (`1080×1920`)**: Keep critical text and logos clear of the **top 14%** and **bottom 20%**.

## Product Screenshots Rules
- Always display the **whole app window** (scaled down to fit) — never crop UI sentences or scale above native pixels.
- Focus attention with a highlight ring (`box-shadow: 0 0 0 4px var(--accent)`) or callout chip instead of harsh cropping.
- **Privacy Gate**: Only use pre-redacted screens from `creatives/product_screens/` or fictional demo data (`config/brand_brain.yaml → privacy_gate.fictional_demo_brand_name`).

## Do / Don't
- **Do**: One core idea per image, strong hook, generous breathing room, logo top, website bottom.
- **Don't**: Empty centered gradients, stock filler photos, glowing UI boxes, >1 accent per slide, text < 28 px, real customer PII.
