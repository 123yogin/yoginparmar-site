# yoginparmar-site — direction B "Swiss Editorial"

Astro (static) + GSAP ScrollTrigger + Lenis. Fonts self-hosted (Inter Tight, Instrument Serif, Geist Mono — all OFL).

```sh
npm install
npm run build      # astro build + keeps the "needs Yogin OK" HTML comments
npx --yes wrangler@4.40.0 pages deploy dist --project-name yoginparmar --branch preview-b --commit-dirty=true
```

- `src/data/work.js`: every project fact (checked against GitHub / live sites)
- `src/pages/index.astro`: home; `src/pages/work/[slug].astro`: case pages
- `src/styles/global.css`, `src/scripts/main.js`: design and motion
