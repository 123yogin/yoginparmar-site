// usage: node tools/sections.mjs <url> <prefix> <w> <h>
import { createRequire } from 'module';
const require = createRequire('/home/ubuntu/hq-testtools/');
const { chromium } = require('playwright');
const [url, prefix, w = '1440', h = '900'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, colorScheme: 'dark', hasTouch: +w < 800, isMobile: +w < 800 });
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(1800);
await p.screenshot({ path: `${prefix}-0hero.png` });
// step the showroom
for (const i of [3, 6, 7]) {
  await p.evaluate((i) => { const s = document.querySelector('[data-showroom]'); const span = s.offsetHeight - innerHeight; window.scrollTo(0, s.offsetTop + span * i / 7); }, i);
  await p.waitForTimeout(1600);
  await p.screenshot({ path: `${prefix}-1slab${i}.png` });
}
for (const sel of ['#offer', '#made', '#prices', '.process', '.faq', '#contact']) {
  await p.evaluate((sel) => { const e = document.querySelector(sel); window.scrollTo(0, e.getBoundingClientRect().top + scrollY); }, sel);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${prefix}-2${sel.replace(/[#.]/g, '')}.png` });
}
console.log('errors:', JSON.stringify(errs));
await b.close();
