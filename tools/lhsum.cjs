// usage: node tools/lhsum.cjs report.json
const r = require(require('path').resolve(process.argv[2]));
for (const [k, v] of Object.entries(r.categories)) console.log(k, Math.round(v.score * 100));
for (const a of ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index']) console.log(a, r.audits[a].displayValue);
console.log(JSON.stringify(r.audits['mainthread-work-breakdown'].details.items.map((i) => [i.group, Math.round(i.duration)])));
const lt = r.audits['long-tasks']?.details?.items || [];
console.log('long tasks', lt.length, JSON.stringify(lt.slice(0, 8).map((t) => [String(t.url).slice(-20), Math.round(t.startTime), Math.round(t.duration)])));
if (r.categories.accessibility) {
  const acc = r.categories.accessibility.auditRefs.map((x) => r.audits[x.id]).filter((a) => a.score === 0);
  console.log('a11y fails:', acc.map((a) => a.id + ' ' + (a.details?.items || []).slice(0, 2).map((i) => i.node?.snippet).join(' | ')).join('\n'));
}
