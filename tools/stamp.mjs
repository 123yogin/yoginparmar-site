// Astro inlines/bundles the stylesheet and strips CSS comments; put the Hallmark check stamp back
// as the first lines of the first <style> or linked CSS of every built page, so the stamp ships.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
const src = readFileSync('src/styles/global.css', 'utf8');
const stamp = (src.match(/^(?:\/\*[\s\S]*?\*\/\s*)+/) || [''])[0].trim();
if (!stamp.startsWith('/* Hallmark')) throw new Error('no Hallmark stamp at the top of global.css');
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(d + '/' + n).isDirectory() ? walk(d + '/' + n) : [d + '/' + n]));
let n = 0;
for (const p of walk('dist')) {
  if (p.endsWith('.css')) { const c = readFileSync(p, 'utf8'); if (!c.startsWith('/* Hallmark')) { writeFileSync(p, stamp + '\n' + c); n++; } }
  else if (p.endsWith('.html')) { const h = readFileSync(p, 'utf8'); if (h.includes('<style>') && !h.includes('<style>/* Hallmark')) { writeFileSync(p, h.replace('<style>', '<style>' + stamp + '\n')); n++; } }
}
console.log(`stamp: ${n} files`);
