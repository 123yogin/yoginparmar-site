// Makes every hero line fill the width exactly. Each line's font-size is 100cqw * --k;
// this measures the words as rendered and corrects --k. Run against `astro preview` on :4391,
// then rebuild:  node scripts/fit.mjs && npm run build
import { chromium } from '/home/ubuntu/hq-testtools/node_modules/playwright/index.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const file = new URL('../src/data/fit.json', import.meta.url);
const fit = JSON.parse(readFileSync(file, 'utf8'));
const b = await chromium.launch();
for (const [key, w, h] of [['desk', 1440, 900], ['phone', 390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto('http://localhost:4391/', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  fit[key] = await p.evaluate((key) => {
    const box = document.querySelector('.hl--' + key);
    const W = box.getBoundingClientRect().width;
    return [...box.querySelectorAll('.hl__line')].map((l) => {
      const kids = [...l.children];
      const gap = parseFloat(getComputedStyle(l).columnGap) || 0;
      const natural = kids.reduce((s, c) => s + c.getBoundingClientRect().width, 0) + gap * (kids.length - 1);
      const k = parseFloat(getComputedStyle(l).getPropertyValue('--k'));
      return +((k * W) / natural * 0.996).toFixed(5);
    });
  }, key);
  await p.close();
}
writeFileSync(file, JSON.stringify(fit) + '\n');
console.log(fit);
await b.close();
