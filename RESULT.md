# Direction B — "Swiss Editorial" · RESULT

**URL:** https://preview-b.yoginparmar.pages.dev  (branch `dir-B` of 123yogin/yoginparmar-site; preview branch `preview-b` only, production untouched)
**agy verdict:** round 1 `VERDICT: FIX` (6 must-fix items, all fixed) → round 2 `VERDICT: SHIP` (no must-fix). Reports: /tmp/agyB/round1.txt, round2.txt
**Lighthouse mobile (home):** Performance 91–96 · Accessibility 100 · Best practices 100 · SEO 69 (only because Cloudflare adds `noindex` to preview URLs; production will not have it). CLS 0, LCP ~2.0 s on throttled mobile.
**Screens:** ~/hq/media/site-references/built-B-desktop.png, built-B-phone.png

## What makes it special
1. The hero is a poster: one sentence in a thin serif and a black grotesk, every line sized so it fills the width exactly, desktop and phone ("STOP" in signal red).
2. Proof on the page itself: a live telemetry strip (IST clock, this page's real LCP and weight measured in your browser), a "Redesign lab" where client zero is Yogin's own rejected site (drag before/after), and a proof line written on every project.
3. Studio craft without WebGL: Lenis + GSAP ScrollTrigger (loaded after first paint), ink-panel page transitions with the next project's name, cursor-following previews on the numbered work index, magnetic buttons; full reduced-motion support.

## Needs Yogin's OK (marked in the HTML source)
- `<!-- PRICES: needs Yogin OK -->`: Landing page $2,500 (2–3 wks) · Website redesign $7,500 (6–8 wks, up to 8 pages, 2 weeks of fixes) · Care $400/month (up to 4 h of changes) · free 5-minute video teardown as the first step.
- `<!-- AVAILABILITY ... -->`: "Booking Feb '27" in the top strip and close section is a placeholder.
- Contact is a prefilled mailto (no cal.com link exists yet; adding one is a one-line change).
- Clinic case study is shown unnamed as "a veterinary practice"; only confirmed facts are used (nothing marked [confirm]).

## Hallmark pass (7 Dec 2026)

Hallmark (repo-trials/hallmark, v2.0.0) used as a strict checklist at **polish** depth: look, layout and content kept; no Hallmark theme. Linter: `sloplint.mjs --genre editorial --render` on the build and the live preview (phone 375/390, desktop 1280/1440/1920).

**What the checks found (before):** 26 FAIL, 53 REFLEX, 8 WARN. Floor: em/en dashes in copy and codes (Y—01), "lorem ipsum" and "all in one place" in copy, middle-dot meta strings, arrows glued to link text, decorative status dots, the hero eyebrow "( Independent designer · frontend engineer )", ordinal eyebrows on the process steps, tracked uppercase mono labels everywhere, 5 colour literals outside tokens, bare `1fr` image tracks, cursor animating width/height/margin, scroll reveals hidden at rest if the script failed, no CSS stamp, and at 1920 the content running edge to edge (no container) with the hero taller than the screen. Reflex/warn: no `:active`/`:disabled`, elastic (overshoot) easing on magnetic buttons, 48-square counting grid on the Pixel Pet cover, red word twice (STOP and "you?"), 4 font weights, dark media box with no text colour, no `text-wrap: balance`. Also found by eye: "(06)" used for two different things, top strip crowding at 1280, phone headline 2px too wide, Lab "after" image out of date.

**What I fixed:** every one of the above. Labels now sentence case, untracked (mono kept for codes and measurements). Codes are Y/01, P/01, Y/P. Section number prefixes and step numbers removed; the hero role moved into the location block. Light sections cap at 1600px, dark bands stay full bleed and pad to the same line; the DailyBudget image moved into its own section (same look) so the hero is one screen at 1920. Cursor is transform/opacity only; reveals hide only once motion.js runs (`.js.rv`), anything already on screen stays visible. Tokens added (--grey-m, --paper-3, --ink-soft, --term). `minmax(0,1fr)` everywhere. `:active`, `:disabled`, `caret-color`, `scrollbar-color`; hover fills only under `@media (hover: hover)`; link hovers on paper use --red-ink (5.15:1). Red appears once in the hero. The stamp is put back into the built pages by `scripts/comments.mjs` (Astro strips CSS comments).
On the record in the stamp: waived 38iii (serif/black-grotesk mix in display heads is this direction's signature); dismissed 25 (step captions), F20 (close lockup), 44c (Poster hero).

**After:** sloplint on the build and live preview: **0 FAIL, 0 REFLEX, 0 WARN**, 1 waived, 155 notes. Notes printed, not rebuilt (polish keeps the layout): 11 sections (6 to 9 advised), about 1,100 visible words and 249 words on one screen in the engineering band (80 advised), 10-word h1 (7 advised), case-page section labels are small mono. A full redesign would be needed to settle those.

**Independent retest (agy, gemini-4-hydrogen-high), round 1: `VERDICT: SHIP`**, no must-fix. Linter re-run by agy: 0 FAIL / 0 REFLEX. 0 overflow, 0 broken images, 0 console errors, slider/FAQ/menu/focus/reduced-motion all OK, contrast all AA. **Lighthouse mobile: Performance 92 (second run 87), Accessibility 100, Best practices 100**, SEO 69 (preview noindex only). Report: /tmp/agyB3/round1.txt. Three of its nice-to-haves applied after (touch hover gating, red fringe on the red button, Y/P label); still open: menu overlay leaves a 40px dark band over the top strip at scroll 0 on phone, and the typographic covers would be better as real screenshots when Yogin has them.
