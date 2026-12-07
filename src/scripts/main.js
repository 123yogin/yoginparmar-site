const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- telemetry: real numbers from this browser ---------- */
const clock = () => {
  const t = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date());
  $$('[data-clock]').forEach((el) => (el.textContent = t));
};
clock(); setInterval(clock, 15000);

const setAll = (sel, v) => $$(sel).forEach((el) => (el.textContent = v));
try {
  new PerformanceObserver((list) => {
    const e = list.getEntries().at(-1);
    if (e) setAll('[data-lcp]', (e.startTime / 1000).toFixed(2) + ' s');
  }).observe({ type: 'largest-contentful-paint', buffered: true });
} catch { setAll('[data-lcp]', 'n/a'); }
const weigh = () => {
  const nav = performance.getEntriesByType('navigation')[0];
  const res = performance.getEntriesByType('resource');
  let bytes = (nav && (nav.transferSize || nav.encodedBodySize)) || 0;
  res.forEach((r) => (bytes += r.transferSize || r.encodedBodySize || 0));
  setAll('[data-kb]', Math.max(1, Math.round(bytes / 1024)) + ' KB');
  setAll('[data-req]', String(res.length + 1));
};
addEventListener('load', () => setTimeout(weigh, 300));
setTimeout(weigh, 4000);
{ // fps, sampled for one second whenever the meter is visible
  const out = $$('[data-fps]');
  if (out.length) {
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      weigh();
      let n = 0; const t0 = performance.now();
      const tick = (t) => { n++; if (t - t0 < 1000) requestAnimationFrame(tick); else setAll('[data-fps]', String(Math.round((n * 1000) / (t - t0)))); };
      requestAnimationFrame(tick);
    });
    out.forEach((o) => io.observe(o));
  }
}

/* ---------- page transitions: ink panel with the next page's name ---------- */
const tp = $('.tp');
const tpName = $('.tp__name');
const tpNo = $('.tp__no');
const EASE = 'cubic-bezier(.87,0,.13,1)';
const leave = (href, name, no) => {
  try { sessionStorage.setItem('tp', JSON.stringify({ name, no })); } catch {}
  if (reduced) { location.href = href; return; }
  tpName.textContent = name; tpNo.textContent = no;
  const an = tp.animate([{ transform: 'translateY(101%)' }, { transform: 'translateY(0)' }], { duration: 600, easing: EASE, fill: 'forwards' });
  [tpNo, tpName].forEach((el, i) => el.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: 250 + i * 50, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }));
  an.onfinish = () => (location.href = href);
};
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-tp]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  if (url.pathname === location.pathname && url.hash) return; // same-page anchor
  e.preventDefault();
  leave(url.href, a.dataset.tp, a.dataset.tpno || '');
});
if (root.classList.contains('tp-in')) {
  try {
    const d = JSON.parse(root.dataset.tp || '{}');
    tpName.textContent = d.name || ''; tpNo.textContent = d.no || '';
    sessionStorage.removeItem('tp');
  } catch {}
  const done = () => root.classList.remove('tp-in');
  if (reduced) done();
  else tp.animate([{ transform: 'none' }, { transform: 'translateY(-101%)' }], { duration: 850, delay: 200, easing: EASE }).onfinish = done;
}
addEventListener('pageshow', (e) => { if (e.persisted) { tp.getAnimations().forEach((x) => x.cancel()); root.classList.remove('tp-in'); } });

/* ---------- phone menu ---------- */
{
  const btn = $('.menuBtn'), menu = $('#menu');
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open)); menu.hidden = !open;
    btn.textContent = open ? '[ Close ]' : '[ Menu ]'; root.classList.toggle('menu-open', open);
    if (open) menu.querySelector('a').focus();
  };
  btn.addEventListener('click', () => set(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
}

/* ---------- before / after: works without the motion bundle ---------- */
$$('[data-ba]').forEach((ba) => {
  const r = $('.ba__range', ba);
  r.addEventListener('input', () => ba.style.setProperty('--x', r.value + '%'));
});

/* ---------- motion bundle (GSAP, ScrollTrigger, Lenis) loads after first paint ---------- */
if (!reduced) {
  const go = () => import('./motion.js');
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  if (document.readyState === 'complete') idle(go, { timeout: 1200 });
  else addEventListener('load', () => idle(go, { timeout: 1200 }));
} else {
  $$('[data-reveal]').forEach((el) => el.classList.add('in'));
}
