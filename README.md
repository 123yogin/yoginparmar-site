# yoginparmar-site · direction A "Noise to Signal"

Vite static site. Dark, one signal colour, raw WebGL2 hero (no 3D library), GSAP ScrollTrigger + Lenis.

```sh
npm ci && npm run build    # writes dist/
```

- `index.html`: every word on the page
- `src/field.js`: the hero particle field (noise -> signal)
- `src/telemetry.js`: live numbers (LCP, FPS, weight) measured in the visitor's browser
- `src/main.js`: scroll, transitions, cursor, before/after slider
- Prices section is marked `<!-- PRICES: needs Yogin OK -->`
