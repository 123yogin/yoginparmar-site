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

  let lcp = 0;
  try {
    new PerformanceObserver((l) => {
      const e = l.getEntries().at(-1); if (!e) return;
      lcp = e.startTime;
      const s = (lcp / 1000).toFixed(2) + 's';
      set('lcp', s); set('lcp2', s); set('lcp-big', (lcp / 1000).toFixed(1) + ' s');
    }).observe({ type: 'largest-contentful-paint', buffered: true });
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
