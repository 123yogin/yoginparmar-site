// usage: node tools/shot.mjs <url> <out.png> <w> <h> [fullPage] [waitMs]
import { createRequire } from 'module';
const require = createRequire('/home/ubuntu/hq-testtools/');
const { chromium } = require('playwright');
const [url, out, w = '1440', h = '900', full = '0', wait = '1500'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, colorScheme: 'dark' });
const p = await ctx.newPage();
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(+wait);
await p.screenshot({ path: out, fullPage: full === '1' });
await b.close();
