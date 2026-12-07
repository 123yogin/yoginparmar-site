// Astro strips HTML comments; these two must stay visible in the page source for Yogin.
import { readFileSync, writeFileSync } from 'node:fs';
const f = 'dist/index.html';
let s = readFileSync(f, 'utf8');
const mark = '<section id="offer"';
if (!s.includes(mark)) throw new Error('offer section not found');
s = s.replace(mark, '<!-- PRICES: needs Yogin OK --><!-- AVAILABILITY (Booking Feb 2027): needs Yogin OK -->' + mark);
writeFileSync(f, s);

// Astro inlines the stylesheet and strips its comments; put the Hallmark check stamp back as line 1 of it in every page.
import { readdirSync, statSync } from 'node:fs';
const src = readFileSync('src/styles/global.css', 'utf8');
const stamp = (src.match(/^(?:\/\*[\s\S]*?\*\/\s*)+/) || [''])[0].trim();
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(d + '/' + n).isDirectory() ? walk(d + '/' + n) : [d + '/' + n]));
for (const p of walk('dist').filter((n) => n.endsWith('.html'))) {
  const html = readFileSync(p, 'utf8');
  if (stamp && html.includes('<style>') && !html.includes('<style>/* Hallmark')) writeFileSync(p, html.replace('<style>', '<style>' + stamp + '\n'));
}
