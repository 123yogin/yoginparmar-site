import { makeRenderer } from './field.js';
let r = null;
self.onmessage = (e) => {
  const m = e.data;
  if (m.type === 'init') {
    try { r = makeRenderer(m.canvas, { reduced: m.reduced, mobile: m.mobile }); } catch { r = null; }
    if (!r) { self.postMessage({ failed: true }); return; }
    self.postMessage({ count: r.resize(m.size) });
    return;
  }
  if (!r) return;
  if (m.type === 'resize') self.postMessage({ count: r.resize(m.data) });
  else if (m.type === 'progress') r.progress(m.data);
  else if (m.type === 'mouse') r.mouse(m.data[0], m.data[1]);
  else if (m.type === 'visible') r.visible(m.data);
};
