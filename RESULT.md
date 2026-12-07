# Direction A — "Noise to Signal"

- **Preview:** https://preview-a.yoginparmar.pages.dev
- **Branch:** `dir-A` on github.com/123yogin/yoginparmar-site (pushed)
- **Screens:** `~/hq/media/site-references/built-A-desktop.png`, `built-A-phone.png` (taken in headless Chromium without a GPU, so the hero shows its lighter, still mode with ~1,400 larger fragments; on a real laptop/phone it animates with ~6,500)

## agy verdict
- Round 1: FIX (8 bugs + TBT 1,030 ms in its run)
- Round 2: FIX (7 of 9 confirmed fixed; header bleed, late text resolve, hero clutter left)
- Round 3: **FIX** — all 7 round-2 items confirmed fixed; 2 small bugs left: (1) phone hero caption overlapping the assembled frame, (2) chapter rail hidden/unclickable during Craft.
  Both were fixed after round 3 and checked by me with Playwright (phone caption sits between frame bottom 712 px and tab bar 780 px; rail stays visible and clicks through to 04 Live). The 3-round limit was reached, so agy has **not** re-checked these two fixes and never gave SHIP.

## Lighthouse (mobile, live preview)
- My final 3 runs after the last deploy: performance 92 / 99 / 99, accessibility 100, best practices 100, SEO 66 (only failing audit is `is-crawlable`: pages.dev preview branches are noindex). LCP 0.8 s, CLS 0, TBT 110–350 ms.
- agy round 3 (6 runs): median performance 98, accessibility 100.

## What makes it special
1. The hero *is* the pitch: ~6,500 fragments of a broken, generic web page drift as noise and snap into a crisp site as you scroll, then the frame becomes the first real case (DailyBudget). It's about 200 lines of raw WebGL2, with no 3D library, rendered in a Web Worker (OffscreenCanvas), so the page never blocks.
2. Proof instead of claims: a live telemetry strip and an "04 Live" panel measure this page's real LCP, FPS, weight and requests in the visitor's browser, and an old/new drag slider shows Yogin's own site rebuilt.
3. Built to sell redesigns: a one-signal-colour cinematic look, four real cases one per screen, fixed prices shown openly (marked `<!-- PRICES: needs Yogin OK -->`: $2,500 landing / $6,000 redesign / $12,000 signature, + $300/month care), and a "send your URL → free 5-minute video teardown" form.

## Needs Yogin
- Prices (section is marked `<!-- PRICES: needs Yogin OK -->`).
- The "free 5-minute video teardown" offer and "Taking new projects" status are promises he must be happy to keep.
- No booking link (no cal.com account yet); contact is email + the teardown form (opens the mail app).
