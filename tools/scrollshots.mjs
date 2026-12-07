// usage: node tools/scrollshots.mjs <url> <prefix> <w> <h> <n>  — n viewport screenshots while scrolling
import { createRequire } from 'module';
const require = createRequire('/home/ubuntu/hq-testtools/');
const { chromium } = require('playwright');
const [url, prefix, w = '1440', h = '900', n = '5'] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, colorScheme: 'dark', hasTouch: +w < 800, isMobile: +w < 800 });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
for (let i = 0; i < +n; i++) {
  await p.evaluate((i) => window.scrollTo(0, i * innerHeight * 0.9), i);
  await p.waitForTimeout(1400);
  await p.screenshot({ path: `${prefix}-${i}.png` });
}
console.log('errors', JSON.stringify(errs)); await b.close();
