// regression checks for agy round-1 bugs
import { createRequire } from 'module';
const require = createRequire('/home/ubuntu/hq-testtools/');
const { chromium } = require('playwright');
const base = process.argv[2].replace(/\/$/, '');
const b = await chromium.launch();
const out = (...a) => console.log(...a);
const errs = [];
{ // desktop
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  const top = async (sel) => p.evaluate((s) => Math.round(document.querySelector(s).getBoundingClientRect().top), sel);
  await p.keyboard.press('Control+k'); await p.waitForTimeout(300); await p.keyboard.type('prices'); await p.keyboard.press('Enter'); await p.waitForTimeout(2200);
  out('1 cmdk→prices: #prices top =', await top('#prices'));
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1500);
  await p.click('.nav a[href="#prices"]'); await p.waitForTimeout(2500);
  out('2 nav Prices: #prices top =', await top('#prices'), '| scrim on:', await p.evaluate(() => document.body.classList.contains('is-scrolled')));
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1500);
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(1500);
  out('7 ← from 01 →', await p.textContent('[data-cap-i]'), '| caption:', (await p.textContent('[data-cap-proof]')).slice(0, 30));
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1500);
  out('7 → from 08 →', await p.textContent('[data-cap-i]'));
  for (let i = 0; i < 6; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150); }
  await p.waitForTimeout(2000);
  out('rapid 6× → from 01 →', await p.textContent('[data-cap-i]'), '| caption matches:', (await p.textContent('[data-cap-proof]')) === (await p.getAttribute('.is-active .slab', 'data-proof')));
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1500);
  await p.mouse.wheel(0, 300); await p.waitForTimeout(1200);
  out('8 wheel: active', await p.textContent('[data-cap-i]'), 'caption ok:', (await p.textContent('[data-cap-proof]')) === (await p.getAttribute('.is-active .slab', 'data-proof')));
  // cursor stale
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1200);
  await p.mouse.move(720, 540); await p.waitForTimeout(400);
  const lab1 = await p.evaluate(() => document.querySelector('.cursor').className);
  await p.mouse.wheel(0, 6000); await p.waitForTimeout(2500);
  out('5 cursor before/after scroll:', lab1, '→', await p.evaluate(() => document.querySelector('.cursor').className));
  // case overflow + esc
  await p.goto(base + '/work/clinic-platform/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  out('6 case scrollWidth', await p.evaluate(() => document.documentElement.scrollWidth));
  await p.keyboard.press('Escape'); await p.waitForURL('**/?at=1'); await p.waitForTimeout(500);
  out('9 back: url', p.url(), 'intro anim:', await p.evaluate(() => getComputedStyle(document.querySelector('.intro-l > *')).animationName), 'active', await p.textContent('[data-cap-i]'));
  await p.goto(base + '/work/oci-assume/', { waitUntil: 'networkidle' }); await p.evaluate(() => document.querySelector('.case-media').scrollIntoView()); await p.waitForTimeout(1500);
  out('video playing:', await p.evaluate(() => !document.querySelector('video').paused));
}
{ // phone
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  const cdp = await ctx.newCDPSession(p);
  const swipe = async (x0, x1) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: 470 }] });
    for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / 10, y: 472 }] }); await p.waitForTimeout(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await swipe(320, 120); await p.waitForTimeout(1500);
  await swipe(320, 120); await p.waitForTimeout(1500);
  out('10 phone after 2 swipes: active', await p.textContent('[data-cap-i]'), 'scrollY', await p.evaluate(() => Math.round(scrollY)));
  await p.mouse.wheel(0, 120); await p.waitForTimeout(1200);
  out('10 phone after small scroll: active', await p.textContent('[data-cap-i]'));
  await p.tap('.tabbar a[href="#prices"]'); await p.waitForTimeout(2500);
  out('3 tab Prices: #prices top =', await p.evaluate(() => Math.round(document.querySelector('#prices').getBoundingClientRect().top)));
  await p.screenshot({ path: '/tmp/cshots/s2-phone-prices.png' });
}
out('errors', JSON.stringify(errs));
await b.close();
