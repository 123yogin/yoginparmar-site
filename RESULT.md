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
