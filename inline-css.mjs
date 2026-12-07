// Post-build: inline the (small) stylesheet so first paint does not wait for a CSS request.
import fs from 'node:fs';
const f = 'dist/index.html';
let html = fs.readFileSync(f, 'utf8');
html = html.replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/, (m, href) => `<style>${fs.readFileSync('dist' + href, 'utf8')}</style>`);
fs.writeFileSync(f, html);
