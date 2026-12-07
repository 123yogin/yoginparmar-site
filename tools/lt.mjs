// usage: node tools/lt.mjs <url>  — mobile viewport, 4x CPU throttle, sums long tasks (>50ms) over 7s
import { createRequire } from 'module';
const require = createRequire('/home/ubuntu/hq-testtools/');
const { chromium } = require('playwright');
const url = process.argv[2];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.addInitScript(() => { window.__lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true }); });
await p.goto(url, { waitUntil: 'load' });
await p.waitForTimeout(7000);
const lt = await p.evaluate(() => window.__lt);
const tbt = lt.reduce((s, [, d]) => s + Math.max(0, d - 50), 0);
console.log('TBT~', tbt, 'tasks', JSON.stringify(lt));
await b.close();
