import { createRequire } from 'module';
const require = createRequire('/home/ubuntu/hq-testtools/');
const { chromium } = require('playwright');
const base = process.argv[2];
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(base, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1500);
console.log('after → active:', await p.textContent('[data-cap-i]'), '| scrollY', await p.evaluate(() => Math.round(scrollY)));
await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1500);
console.log('after →→ active:', await p.textContent('[data-cap-i]'));
await p.keyboard.press('Control+k'); await p.waitForTimeout(500);
console.log('cmdk open:', await p.evaluate(() => document.querySelector('.cmdk').open));
await p.screenshot({ path: '/tmp/cshots/smoke-cmdk.png' });
await p.keyboard.type('pixel'); await p.keyboard.press('Enter'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(800);
console.log('url after cmdk:', p.url());
await p.keyboard.press('Escape'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(1500);
console.log('back url:', p.url(), 'active:', await p.textContent('[data-cap-i]'));
// click active slab opens case
await p.click('.is-active .slab'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(800);
console.log('click active →', p.url());
await p.screenshot({ path: '/tmp/cshots/smoke-case.png' });
// drag test
await p.goto(base, { waitUntil: 'networkidle' }); await p.waitForTimeout(1000);
await p.mouse.move(900, 500); await p.mouse.down(); await p.mouse.move(600, 505, { steps: 12 }); await p.mouse.up(); await p.waitForTimeout(1800);
console.log('after drag left active:', await p.textContent('[data-cap-i]'));
console.log('errors', JSON.stringify(errs));
await b.close();
