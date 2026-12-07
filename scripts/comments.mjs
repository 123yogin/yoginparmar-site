// Astro strips HTML comments; these two must stay visible in the page source for Yogin.
import { readFileSync, writeFileSync } from 'node:fs';
const f = 'dist/index.html';
let s = readFileSync(f, 'utf8');
const mark = '<section id="offer"';
if (!s.includes(mark)) throw new Error('offer section not found');
s = s.replace(mark, '<!-- PRICES: needs Yogin OK --><!-- AVAILABILITY (Booking Feb 2027): needs Yogin OK -->' + mark);
writeFileSync(f, s);
