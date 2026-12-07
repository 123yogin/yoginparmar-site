import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

{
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
    lenis.scrollTo(t, { offset: -56, duration: 1.4 });
    history.replaceState(null, '', url.hash);
  });

  /* ---------- hero image: clip-path wipe open as you scroll ---------- */
  $$('[data-hero-media]').forEach((m) => {
    const inner = m.firstElementChild;
    // Home hero only: the image starts narrow and opens as you scroll. Case pages are never cropped.
    if (m.classList.contains('hero__media')) {
      gsap.fromTo(inner, { clipPath: innerWidth > 900 ? 'inset(0% 22% 0% 22%)' : 'inset(0% 8% 0% 8%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: m, start: 'top 95%', end: 'top 15%', scrub: true },
      });
    }
    const img = m.querySelector('img');
    if (img) gsap.fromTo(img, { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---------- hero type: heavy words hold, serif words drift as you leave ---------- */
  const hl = $('.hl--desk');
  if (hl && getComputedStyle(hl).display !== 'none') {
    gsap.to($$('.w.s', hl), { yPercent: -18, ease: 'none', stagger: 0.02, scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=600', scrub: true } });
  }

  /* ---------- statement: words light up as you read ---------- */
  $$('[data-words]').forEach((p) => {
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
    gsap.to(p.children, { color: ink, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } });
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
  // Content is visible until this runs; anything already on screen stays put, the rest fades in once.
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal]').forEach((el, i) => {
    if (el.getBoundingClientRect().top < innerHeight) { el.classList.add('in'); return; }
    el.style.transitionDelay = (i % 4) * 0.07 + 's'; io.observe(el);
  });
  document.documentElement.classList.add('rv');
}

/* ---------- before / after: one slow sweep the first time it is seen ---------- */
$$('[data-ba]').forEach((ba) => {
  const r = $('.ba__range', ba);
  ScrollTrigger.create({ trigger: ba, start: 'top 75%', once: true, onEnter: () => {
    const o = { v: 82 };
    gsap.to(o, { v: 52, duration: 1.6, ease: 'expo.inOut', onUpdate: () => { ba.style.setProperty('--x', o.v + '%'); r.value = o.v; } });
  } });
});

/* ---------- pointer: cursor, preview, magnetic ---------- */
if (finePointer) {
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
    cur.classList.toggle('inv', !!e.target.closest('.teardown, .btn--red, .btn--ink, .pill'));
  });

  if (pv) {
    const items = $$('.preview__item', pv);
    $$('.row').forEach((row) => {
      row.addEventListener('pointerenter', () => { pv.classList.add('on'); items.forEach((it) => it.classList.toggle('on', it.dataset.pv === row.dataset.row)); });
      row.addEventListener('pointerleave', () => pv.classList.remove('on'));
    });
  }

  $$('[data-magnetic]').forEach((m) => {
    const mx = gsap.quickTo(m, 'x', { duration: 0.5, ease: 'power3.out' });
    const my = gsap.quickTo(m, 'y', { duration: 0.5, ease: 'power3.out' });
    m.addEventListener('pointermove', (e) => {
      const r = m.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.35);
    });
    m.addEventListener('pointerleave', () => { mx(0); my(0); });
  });
}

ScrollTrigger.refresh();
addEventListener('load', () => ScrollTrigger.refresh());
