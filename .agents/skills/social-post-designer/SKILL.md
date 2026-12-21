---
name: social-post-designer
description: Create branded social posts, carousels, and stories (HTML/CSS rendered to 2x PNG via headless Chrome) using creatives/post_templates/, brand tokens from config/brand_brain.yaml, and redacted product screenshots.
---

# Social Post Designer

## Source of Truth
- Brand colors, fonts, direction (`ltr`/`rtl`), logos, privacy rules: `config/brand_brain.yaml`
- Visual system & safe margins: `docs/creative_guides/02-BRAND-AND-VISUAL-STYLE.md`
- Production workflow: `docs/creative_guides/03-POST-WORKFLOW.md`
- Reusable templates: `creatives/post_templates/` (`stat-card`, `screen-showcase`, `notification-on-screen`, `feature-spotlight`)
- Renderer: `scripts/render_post.sh`

## Workflow
1. Write the 2–3 line brief (topic, ICP, format: `4:5` feed, `1:1` square, `9:16` story, or carousel).
2. Draft the caption first using `content-creation-engine` and verify all claims against `config/brand_brain.yaml`.
3. Copy the closest HTML template from `creatives/post_templates/`. For flagship posts, generate **3 distinct visual directions** (`post.html`, `post-b.html`, `post-c.html`) differing in concept, not just colors.
4. Render at 2×:
   ```bash
   sh scripts/render_post.sh path/to/post.html            # 1080x1350 -> 2160x2700
   sh scripts/render_post.sh path/to/story.html 1080x1920
   sh scripts/render_post.sh path/to/slide-1.html 1080x1080
   ```
5. Inspect rendered PNGs visually: minimum `28px` text on `1080px` width, whole app windows (never cropped), solid muted hex colors on connected scripts (e.g., Arabic), and safe margins (`100px` top/bottom on `4:5`; `14%` top / `20%` bottom on `9:16`).
6. Run the privacy gate (no real customer PII, emails, phones, webhook URLs, or unredacted footers).
7. Deliver PNG(s), caption in a code block, CTA link for the first comment, and log `CR-xxx` in `creatives/trackers/creatives.csv`.
