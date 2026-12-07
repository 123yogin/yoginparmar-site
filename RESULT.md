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
