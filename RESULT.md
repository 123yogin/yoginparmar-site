# Direction C — "The Showroom" · result

**Preview:** https://preview-c.yoginparmar.pages.dev (Cloudflare Pages branch `preview-c`; production untouched)
**Code:** branch `dir-C` on github.com/123yogin/yoginparmar-site
**Screenshots:** `~/hq/media/site-references/built-C-desktop.png`, `built-C-phone.png`

## Verdict (agy, gemini-4-hydrogen-high)
- Round 1: **FIX**. 10 bugs (⌘K/anchor jumps, header scrim, stuck cursor label, 7 px overflow on case pages, arrow keys not wrapping, caption lag, intro replaying on back-nav, swipe vs scroll fighting, dropped rapid key presses, blank terminal) plus design notes (SaaS-looking pricing cards, a "most picked" badge that read as invented social proof). Mobile performance 78–80, measured while the VM was busy with the other builders.
- Round 2: **VERDICT: SHIP**. All 11 round-1 items checked and fixed. 0 console errors, 0 px overflow on home and all 6 case pages. agy then listed minor polish (contrast of the price column labels, H.264-only video, terminal clipping on phones, the back pill overlapping the screen, the dial on 390 px, scrim bleed). All of it was applied after round 2 and checked with my own regression run and Lighthouse. agy did not re-test that polish.

## Lighthouse (home)
| Run | Perf | A11y | Best pr. | LCP | TBT | CLS |
|---|---|---|---|---|---|---|
| agy mobile ×3 (median) | 100 (100/100/99) | 100 | 100 | 1.4 s | 90 ms | 0 |
| agy desktop | 99 | 96 → fixed (contrast) | 100 | 0.4 s | 100 ms | 0 |
| final mobile (after polish) | 98 / 94 | 100 | 100 | 1.4–1.5 s | 180–300 ms | 0 |
| final desktop (after polish) | 99 | 100 | 100 | 0.4 s | 110 ms | 0 |

SEO shows 66 on the preview only because Cloudflare adds `x-robots-tag: noindex` to preview branches. The same page scores 100 when served without that header.
Mobile performance drops to about 80–85 when the VM load average is above 7 (other agents running Chromium), so measure on a quiet machine.

## What makes it special
1. The whole first screen is one object you play with: a CSS-3D ring of glowing "screens", one per real project, each playing a live demo drawn in code (a real DailyBudget capture, a typing oci-assume terminal, a pixel cat walking on a window). Scroll, drag, swipe or use ← →; Enter or a click zooms into the case.
2. The site proves the engineering instead of claiming it. A live strip (IST clock, FPS, LCP, page weight) and a "How this page is made" panel show numbers measured in the visitor's own browser. About 160 KB in total, 37 KB of JS before GSAP loads on demand, no WebGL, no trackers.
3. Slot 08 of the ring is empty: "Your site goes here". The ⌘K menu, the phone tab bar and an editorial spec-sheet price list all lead to one ask: send your URL for a free teardown.

## Needs Yogin
- **Prices** (marked `<!-- PRICES: needs Yogin OK -->` in `src/pages/index.astro`): Launch $2,500 (~3 wks), Redesign $7,500 (~8 wks), Showroom $12,000 (~10 wks), Care plan $400/month, free 5-minute video teardown.
- **"Now booking · Q1 2027"** is shown in the hero. Confirm or change the date.
- The clinic case says only "a clinic" (no name, no country), because CONFIRM.md item G is still open.
- Contact is email only (no Cal.com account yet, CONFIRM.md item H).

## Facts used (all checked)
DailyBudget (private repos `dailybudget-android`/`-web` README + live site), the clinic platform (only the confirmed numbers from `~/portfolio-src/case-studies.md`), oci-assume, pixel-pet, the-agency and Blog_Website (public READMEs via `gh`). The oci-assume case page shows the real `docs/demo.gif` from its repo, converted to MP4/WebM. No testimonials, logos, stock people or invented numbers.

## Hallmark pass (7 Dec 2026)

Hallmark (`~/repo-trials/hallmark`, v2.0.0) was used as a strict checklist at **polish** depth. The showroom look, layout and sections are unchanged. No Hallmark theme was applied, and no number, client or quote was added.

**What the checks found (before):** the linter reported 163 FAIL and 85 REFLEX (code, plus render at 375, 1280, 1440 and 1920). The main ones:
- about 140 colour literals outside the tokens
- uppercase tracked labels, and eyebrows ("01 What I make" … "06 Slot 08 is open")
- middle-dot strings, arrows glued to links, em/en dashes
- italic words inside roman headings
- animations on `width` (dial, cursor ring), a focus ring that faded in, the leave transition hiding `main` without `.js` scoping
- traffic-light window chrome drawn in the Pixel Pet screen
- the hero text 36px from the edge at 1920
- no `:active`/`:disabled` states, mono label voice, gradient text
- off-scale spacing

**What I fixed:**
- **Colours:** every colour is now a `:root` token. The Hallmark check stamp is the first line of the CSS, and `tools/stamp.mjs` puts it back after `astro build`, which strips comments.
- **Labels and copy:**
  - Labels are now sentence case and untracked.
  - Eyebrows removed: the process steps use a CSS counter, and "Slot 08 is open" moved into the contact line.
  - Middle dots and glued arrows replaced by commas and plain labels. No dashes left; the metric placeholders are now "…".
- **Headings:** the chrome serif line always sits on its own line, and only in three heads (hero, proof panel, contact). The gradient stops are tokens, waived on the record as the showroom's material.
- **Motion and states:**
  - The dial and cursor ring animate with transform.
  - Focus rings appear instantly.
  - Buttons have `:active` and `:disabled` states.
  - Case links slide with transform instead of padding.
  - Hover was removed from the offer rows, which are not interactive.
- **Layout:** the container edge is capped at 1480px for 1920 screens. The hero section is now just the visible stage; the scroll runway is a wrapper div, so the hero measures one screen. Spacing snapped to the 4px scale. Text uses `text-wrap: balance`/`pretty`, and prices use tabular figures.
- **Screens and controls:**
  - The drawn traffic lights and terminal dots are gone.
  - Glass blur on the telemetry chips and the back pill replaced by solid surfaces.
  - The blog mock no longer uses h4/h5.
  - Buttons are 48–52px tall.
  - Dead CSS removed (old pillars and tiers).
- **Finish review (Hallmark § 6, fresh subagent) said "fix":**
  - Two of the three clipped two-beat slogans rewritten: "Every price is fixed before we start." and "What people ask before they book."
  - The FAQ now sits beside its head on desktop.
  - Repo-style names became Pixel Pet, The Agency and Blog platform.
  - FPS was dropped from the top bar, and the panels show an 8-second median instead of one sample taken mid-turn.
  - The hero line was tightened to "I design and build them, then run the cloud they live on."
- **agy round 1, FIX:**
  1. A ring drag that started on a card was cancelled by native link drag. Fixed with `draggable="false"` and `dragstart` prevented.
  2. The fixed back pill crowded the phone header and covered scrolled case content. It now scrolls with the page.

  Also applied: a shorter card kind, terminal text that fits, quieter Slot 08 static, and © in the sans face.

**After:** 0 FAIL, 0 REFLEX, 0 WARN on the built pages and the rendered home and case pages. The waivers and dismissals are recorded in the stamp:
- 2b: chrome gradient text
- 38iii: the chrome line in three heads
- 29: amber light on the lit screen
- 25: 28ch one-sentence ledes

The layout NOTEs are printed, not rebuilt, as a polish should. Only a redesign would settle them:
- 58: words per screen (the home page is about 950 words)
- 59/77/78/79: case pages have 3 sections, 12px mono `h2` labels, and empty space under the case hero
- 44c: the pinned hero

One linter quirk: run against `src/`, gate 34 says Base.astro lacks `overflow-x: clip`. That is because the CSS is imported in frontmatter. The built pages pass.

**Final verdict:** agy round 2 (gemini-4-hydrogen-high) returned **VERDICT: SHIP**. Both round-1 must-fix items were checked as fixed, with no must-fix items left. It saw 0 console errors and 0 px overflow on home and the 6 case pages. Keyboard focus is visible on every stop, and reduced motion works.

| Lighthouse (agy, home) | Perf | A11y | Best pr. | LCP | TBT | CLS |
|---|---|---|---|---|---|---|
| round 1 mobile ×2 | 91 / 87 | 100 | 100 | 2.4 s | 290–420 ms | 0 |
| round 2 mobile ×2 | 97 / 97 | 100 | 100 | 2.1–2.2 s | 150 ms | 0 |
| round 2 desktop | 100 | 100 | 100 | 0.6 s | 80 ms | 0.032 |

**Open nice-to-haves (agy round 2, not applied):**
- The 1deg rotate in the case-title entrance briefly makes scrollWidth 1447 (clipped, so no scrollbar).
- Slot 08 static shimmers when the card is at a side angle.
- The phone hints use `(hover: none)`, which also matches headless desktop browsers.

**Still structural, if Yogin wants more:** the reviewer noted that the sections below the ring don't reuse the slab language (frame, top bar, dial). Carrying it into prices or process would need a restyle, not a polish.

Commit `49701f9` on `dir-C`. Preview redeployed to `preview-c` only. Screenshots `built-C-desktop.png` and `built-C-phone.png` were updated.
