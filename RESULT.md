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

## Hallmark pass (7 Dec 2026)

Hallmark (repo-trials/hallmark, v2.0.0) used only as a strict checklist at **polish** depth: the look, layout and content stay; only what a gate names was fixed. Checks: `sloplint.mjs` static + render tier (1280x800, 1440x900, 1920x1080, 375 full page) on the live preview, the judged gates (gates.md §4–5), and Playwright at 1440x900 and 390x844.

**What the checks found (before):** 58 FAIL, 79 REFLEX, 13 WARN. The main ones:
- Tracked mono capitals on every label, nav item and tag (67), and mono used as decoration (64).
- Eyebrows before every heading: "01 — Noise", "S—01 · …", "P—01", "Send me your URL", the hero kicker (54).
- An italic lime phrase in every heading (38i, 38iii).
- Hand-drawn browser bars with traffic-light dots (47a).
- Middle-dot strings, arrows stuck to the end of link text, decorative dots and a glowing status dot (63, 29).
- Em/en dashes in the copy (19).
- A scroll cue and an "01 / 04" tile count (66).
- `transition: all`, plus animated `width`, `padding` and `margin` (10a/10b).
- Hero sized in `vh` (6a).
- Two sticky elements at `top: 0` (56).
- Reveals hidden until JavaScript runs (62).
- About 20 colour literals outside the tokens (48).
- No `:active` or `:disabled` states (26b).
- Text at 10.5px (75), a 26px "Copy" button (39b) and a URL field edge at 1.47:1 (40).
- The telemetry strip at 1.2:1 over its gradient.
- The container was not capped at 1920 (44d).
- Three text blocks in the hero (58).
- Hover effects on things you can't click (11).

**What I fixed (without changing the direction):**
- Labels now use the body face, a step smaller, in sentence case with no tracking. Mono stays only for measurements and code: the telemetry, URLs and the request path.
- Removed every eyebrow, the hero kicker, the scroll cue and the card counts. Noise now opens with a visible heading, "Most websites are noise."
- The lime italic "unforgettable." stays once, on its own line, as the one signature. Every other heading is plain roman.
- Browser bars are now a plain URL caption, with no dots. Commas replace the middle dots. No arrows are stuck to link text. No dashes in the copy.
- All colours are tokens or `color-mix`. The telemetry strip has a solid background. The URL field edge uses `--dim`.
- The hero uses `svh`. Case cards stick below the fixed header (`--chrome`). The container is capped at 1440, so gutters grow at 1920.
- Hover is only on links and controls, using transform/colour only. Added `:active` and `:disabled`, and the copy button is 44px tall.
- Content shows without JavaScript (reveals are hidden only under `html.js`). Added `scrollbar-color`, `caret-color`, tabular numbers and balanced or pretty wrapping.
- Hero text: headline, plus one sentence ("Redesigns that look like nobody else's, load fast and stay up."), plus the header action.
- Removed "most asked" on the $6,000 plan: no one supplied that claim.
- agy round 1 fixes:
  - Anchor jumps now land the heading below the fixed header.
  - The hero frame is hidden when JavaScript is off.
  - The chapter rail has its backdrop again, and Craft cards are clipped before the rail.
  - The URL field has an instant `outline` focus ring.
  - Re-took the "After" image for the before/after slider.
- agy round 2 nits:
  - The hero caption is hidden when JavaScript is off.
  - The before/after ring shows on keyboard focus only.
  - Not done: a soft fade on the Craft card edge. A mask would also have clipped cards leaving on the left.

**After (source, sloplint):**
- 2 FAIL, 2 REFLEX, 2 WARN, 34 NOTE.
- 26a/26b fire only because Vite imports the CSS from JS, so the linter reads `index.html` without it. Linting the built `dist/index.html` with the CSS inlined clears both.
- 38i is the deliberate hero signature, kept as agreed. The gate's suggested fix (a line break) is applied, but the linter flags any `em` in an `h1`.
- 28a was dismissed: the hidden frame image is never the LCP.
- The 58 word count and the 24b spacing values are notes at polish depth.
- Waived: 47b (one phone frame next to the desktop capture, both real DailyBudget screenshots).

**agy (independent retest):**
- Round 1: **FIX**. 2 blockers (anchor jumps under the header; the no-JS hero overlap), 2 should-fix, 1 nit.
- Round 2: **VERDICT: SHIP**. It confirmed all 5 fixes and passed contrast, reduced motion and no horizontal scroll from 320 to 1920.

**Lighthouse (mobile, live preview, after the final deploy, 3 runs):**
- Performance: 99 / 100 / 99.
- Accessibility: 100.
- Best practices: 100.
- LCP 0.8 s, TBT 70–140 ms, CLS 0.
- SEO is 66 only because pages.dev previews are noindex.
- agy's round 2 medians: performance 99, accessibility 100.
