import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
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
const leave = (href, name, no) => {
  try { sessionStorage.setItem('tp', JSON.stringify({ name, no })); } catch {}
  if (reduced) { location.href = href; return; }
  tpName.textContent = name; tpNo.textContent = no;
  gsap.fromTo(tp, { yPercent: 101 }, { yPercent: 0, duration: 0.6, ease: 'expo.inOut', onComplete: () => (location.href = href) });
  gsap.fromTo([tpNo, tpName], { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, delay: 0.25, ease: 'expo.out', stagger: 0.05 });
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
  gsap.to(tp, { yPercent: -101, duration: reduced ? 0 : 0.85, delay: reduced ? 0 : 0.2, ease: 'expo.inOut', onComplete: () => { root.classList.remove('tp-in'); gsap.set(tp, { yPercent: 101 }); } });
}
addEventListener('pageshow', (e) => { if (e.persisted) { gsap.set(tp, { yPercent: 101 }); root.classList.remove('tp-in'); } });

/* ---------- before / after ---------- */
$$('[data-ba]').forEach((ba) => {
  const r = $('.ba__range', ba);
  const set = (v) => ba.style.setProperty('--x', v + '%');
  r.addEventListener('input', () => set(r.value));
  if (!reduced) {
    ScrollTrigger.create({ trigger: ba, start: 'top 75%', once: true, onEnter: () => {
      const o = { v: 82 };
      gsap.fromTo(o, { v: 82 }, { v: 35, duration: 1.6, ease: 'expo.inOut', onUpdate: () => { set(o.v); r.value = o.v; } });
    } });
  }
});

if (!reduced) {
  /* ---------- smooth scroll ---------- */
  const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"], a[href^="/#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const t = document.querySelector(url.hash);
    if (!t) return;
    e.preventDefault();
    lenis.scrollTo(t, { offset: 0, duration: 1.4 });
    history.replaceState(null, '', url.hash);
  });

  /* ---------- hero image: clip-path wipe open as you scroll ---------- */
  $$('[data-hero-media]').forEach((m) => {
    const inner = m.firstElementChild;
    gsap.fromTo(inner, { clipPath: 'inset(0% 22% 0% 22%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: m, start: 'top 95%', end: 'top 15%', scrub: true },
    });
    const img = inner.querySelector('img, video, .cover');
    if (img) gsap.fromTo(img, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---------- hero type: heavy words hold, serif words drift as you leave ---------- */
  const hl = $('.hl--desk');
  if (hl && getComputedStyle(hl).display !== 'none') {
    gsap.to($$('.w.s', hl), { yPercent: -18, ease: 'none', stagger: 0.02, scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=600', scrub: true } });
  }

  /* ---------- statement: words light up as you read ---------- */
  $$('[data-words]').forEach((p) => {
    gsap.to(p.children, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });

  /* ---------- section titles slide in ---------- */
  $$('.sec-title').forEach((t) => {
    gsap.from(t.children, { yPercent: 60, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: t, start: 'top 88%' } });
  });
  $$('.close__t .hl__line').forEach((l, i) => {
    gsap.from(l.children, { yPercent: 70, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: l, start: 'top 92%' } });
  });
  $$('.row').forEach((r) => {
    gsap.from(r, { opacity: 0, y: 30, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 92%' } });
  });

  /* ---------- generic reveal ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal]').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 0.07 + 's'; io.observe(el); });
} else {
  $$('[data-reveal]').forEach((el) => el.classList.add('in'));
}

/* ---------- pointer: cursor, preview, magnetic ---------- */
if (finePointer && !reduced) {
  const cur = $('.cursor');
  const label = $('span', cur);
  const xTo = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' });
  const yTo = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });
  const pv = $('.preview');
  const pxTo = pv && gsap.quickTo(pv, 'x', { duration: 0.6, ease: 'power3' });
  const pyTo = pv && gsap.quickTo(pv, 'y', { duration: 0.6, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    xTo(e.clientX); yTo(e.clientY); cur.classList.add('live');
    if (pv) { pxTo(e.clientX + 28); pyTo(e.clientY - 120); }
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    if (t) { label.textContent = t.dataset.cursor; cur.classList.add('big'); } else cur.classList.remove('big');
  });

  if (pv) {
    const items = $$('.preview__item', pv);
    $$('.row').forEach((row) => {
      row.addEventListener('pointerenter', () => { pv.classList.add('on'); items.forEach((it) => it.classList.toggle('on', it.dataset.pv === row.dataset.row)); });
      row.addEventListener('pointerleave', () => pv.classList.remove('on'));
    });
  }

  $$('[data-magnetic]').forEach((m) => {
    const mx = gsap.quickTo(m, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    const my = gsap.quickTo(m, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    m.addEventListener('pointermove', (e) => {
      const r = m.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.35);
    });
    m.addEventListener('pointerleave', () => { mx(0); my(0); });
  });
}

addEventListener('load', () => ScrollTrigger.refresh());
