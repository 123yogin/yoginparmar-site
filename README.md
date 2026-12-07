# yoginparmar-site · direction C "The Showroom"

Yogin Parmar's portfolio: the whole home page is one object you play with — a CSS-3D arc of
glowing "screens", one per project, each playing a live demo drawn in HTML/CSS.

```sh
npm install
npm run build      # static site in dist/
```

- `src/data/work.ts` — every case-study fact (checked against GitHub / case-study notes)
- `src/components/Screen.astro` — the animated screen inside each slab
- `src/pages/index.astro` — showroom, offer, "how this page is made", prices, process, FAQ, contact
- `src/pages/work/[slug].astro` — case pages (cross-document view transition from the slab)
- `src/scripts/site.ts` — Lenis, GSAP ScrollTrigger, showroom physics, ⌘K menu, cursor, live telemetry
- `tools/` — screenshot helpers (Playwright from ~/hq-testtools)

Prices are a proposal: see the `<!-- PRICES: needs Yogin OK -->` comment in index.astro.
