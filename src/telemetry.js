// Live numbers about this page, measured in the visitor's browser.
export function startTelemetry() {
  const els = {};
  document.querySelectorAll('[data-t]').forEach((e) => (els[e.dataset.t] = els[e.dataset.t] || []).push(e));
  const set = (k, v) => (els[k] || []).forEach((e) => { if (e.textContent !== v) e.textContent = v; });

  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const tick = () => { const s = fmt.format(new Date()); set('clock', s); set('clock2', s.slice(0, 5)); };
  tick(); setInterval(tick, 1000);

  let frames = 0, t0 = performance.now();
  const loop = (now) => {
    frames++;
    if (now - t0 >= 1000) {
      const fps = Math.round((frames * 1000) / (now - t0));
      set('fps', String(Math.min(fps, 240))); set('fps2', String(Math.min(fps, 240)));
      frames = 0; t0 = now;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // LCP is final at the first input or scroll (the Web Vitals rule), so stop listening then.
  let lcp = 0, po = null, done = false;
  const show = (list) => {
    const e = list.at(-1); if (!e) return;
    lcp = e.startTime;
    const v = (lcp / 1000).toFixed(2) + 's';
    set('lcp', v); set('lcp2', v); set('lcp-big', (lcp / 1000).toFixed(1) + ' s');
  };
  const finish = () => { if (done || !po) return; show(po.takeRecords()); done = true; po.disconnect(); };
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach((t) => addEventListener(t, finish, { once: true, passive: true, capture: true }));
  try {
    po = new PerformanceObserver((l) => {
      if (!done) show(l.getEntries());
    });
    po.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch { /* older browsers */ }

  const weigh = () => {
    const all = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')];
    let bytes = 0;
    for (const e of all) bytes += e.transferSize || e.encodedBodySize || 0;
    if (!bytes) return;
    const kb = Math.round(bytes / 1024) + ' KB';
    set('kb', kb); set('kb2', kb);
    set('req', String(all.length)); set('req2', String(all.length));
  };
  addEventListener('load', () => { weigh(); setTimeout(weigh, 2500); setTimeout(weigh, 8000); });
  return { set };
}
