# Static Post & Carousel Production Workflow

1. **Brief (2–3 lines)**: Define the topic, ICP segment, key takeaway, and format (`4:5` feed, `1:1` square, `9:16` story, or carousel slides).
2. **Copy first**: Draft the caption using the `content-creation-engine` skill and `docs/creative_guides/01-VOICE-AND-CAPTIONS.md`. Verify claims against `config/brand_brain.yaml`.
3. **Copy a template** from `creatives/post_templates/`:
   - `stat-card` — One compelling metric + concise takeaway + source line
   - `screen-showcase` — Whole product window + 2–3 highlight chips
   - `notification-on-screen` — Product screen + alert/message overlay card
   - `feature-spotlight` — Feature/character portrait + role + 3 concrete capabilities
4. **Explore 3 directions** for flagship posts (`post.html`, `post-b.html`, `post-c.html`) differing in *concept* (e.g., data visual vs. product-as-proof vs. editorial), not just color swaps.
5. **Render @ 2×**:
   ```bash
   sh scripts/render_post.sh path/to/post.html            # 1080x1350 → 2160x2700 PNG
   sh scripts/render_post.sh path/to/story.html 1080x1920
   sh scripts/render_post.sh path/to/slide-1.html 1080x1080
   ```
6. **Visual QA**: Inspect the rendered PNG at full size and thumbnail size. Check mobile legibility (>= 28 px), safe margins, alignment, and contrast.
7. **Privacy Check**: Confirm every name, phone, email, URL, and footer is fictional demo data or approved public brand info.
8. **Deliver & Track**: Share the PNG, caption (in a code block), first-comment CTA link, and log the creative ID (`CR-xxx`) in `creatives/trackers/creatives.csv`.
