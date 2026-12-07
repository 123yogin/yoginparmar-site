import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createField } from './field.js';
import { startTelemetry } from './telemetry.js';
import { startPet } from './pet.js';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;

const tele = startTelemetry();

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- hero: noise -> signal ---------- */
const hero = $('.hero');
const frame = $('.hero-frame');
let field = null;
const startField = () => {
  try {
    field = createField($('.field'), frame, { reduced, onCount: (c) => { const n = c.toLocaleString('en-US'); tele.set('count', n); tele.set('count2', n); } });
  } catch (e) { field = null; }
  if (!field) { frame.style.setProperty('--fo', 1); frame.style.setProperty('--io', 1); return; }
  field.setProgress(heroP);
};
let heroP = 0;

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const seg = (p, a, b) => clamp01((p - a) / (b - a));
if (!reduced) {
  const copy = $('.hero-copy'), foot = $('.hero-foot');
  ScrollTrigger.create({
    trigger: hero, start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate(self) {
      const p = self.progress;
      heroP = seg(p, 0.04, 0.72);
      field && field.setProgress(heroP);
      const c = seg(p, 0, 0.3);
      copy.style.transform = `translate3d(0,${-c * 22}vh,0)`;
      copy.style.opacity = 1 - c * 1.1;
      hero.style.setProperty('--veil', 1 - seg(p, 0.05, 0.4));
      if (foot) foot.style.opacity = 1 - seg(p, 0, 0.1);
      frame.style.setProperty('--fo', seg(p, 0.5, 0.72));
      hero.style.setProperty('--glow', seg(p, 0.3, 0.7) * (1 - 0.6 * seg(p, 0.85, 1)));
      frame.style.setProperty('--io', seg(p, 0.8, 0.95));
      hero.style.setProperty('--eo', seg(p, 0.7, 0.8) * (1 - seg(p, 0.95, 1)));
      $('.hero-end').style.opacity = seg(p, 0.7, 0.8) * (1 - seg(p, 0.96, 1));
    },
  });
}

const topEl = $('.top');
const topBg = () => topEl.classList.toggle('solid', scrollY > 20);
addEventListener('scroll', topBg, { passive: true }); topBg();

/* phone tab bar follows the chapter you are in */
const tabs = $$('.tabbar a');
[['#signal', 0], ['#prices', 1], ['#teardown', 2]].forEach(([sel, i]) => {
  ScrollTrigger.create({ trigger: sel, start: 'top 60%', end: 'bottom 40%',
    onToggle: (st) => tabs[i] && tabs[i].classList.toggle('on', st.isActive) });
});

/* ---------- scanline wipe between chapters ---------- */
const wipe = $('.wipe');
wipe.innerHTML = '<i></i>'.repeat(14);
const bars = wipe.children;
let wiping = false;
$$('[data-go]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  const t = $(id);
  if (!t) return;
  e.preventDefault();
  const land = () => {
    /* land the heading just under the fixed header, not the section edge */
    const top = id === '#top';
    const anchor = top ? t : (t.querySelector('h2') || t);
    const off = top ? 0 : -(topEl.getBoundingClientRect().bottom + 32);
    if (lenis) lenis.scrollTo(anchor, { immediate: true, force: true, offset: off }); else scrollTo(0, anchor.getBoundingClientRect().top + scrollY + off);
    t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
    history.replaceState(null, '', id === '#top' ? location.pathname : id);
  };
  if (reduced || wiping) return land();
  wiping = true;
  gsap.timeline({ onComplete: () => { wiping = false; } })
    .set(bars, { transformOrigin: 'left' })
    .to(bars, { scaleX: 1, duration: 0.42, ease: 'expo.in', stagger: { each: 0.018, from: 'random' } })
    .add(() => { land(); ScrollTrigger.update(); })
    .set(bars, { transformOrigin: 'right' })
    .to(bars, { scaleX: 0, duration: 0.5, ease: 'expo.out', stagger: { each: 0.018, from: 'random' } }, '+=0.06');
}));

/* ---------- cursor ---------- */
if (fine && !reduced) {
  root.classList.add('has-cursor');
  const cur = $('.cursor'), lab = $('.cursor-l');
  const qx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
  const qy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', (e) => { qx(e.clientX); qy(e.clientY); cur.classList.add('on'); }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.remove('on'));
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    if (t) { lab.textContent = t.dataset.cursor; cur.classList.add('big'); } else cur.classList.remove('big');
  });
  /* magnetic buttons */
  $$('.mag').forEach((m) => {
    const mx = gsap.quickTo(m, 'x', { duration: 0.5, ease: 'power3' }), my = gsap.quickTo(m, 'y', { duration: 0.5, ease: 'power3' });
    m.addEventListener('pointermove', (e) => { const r = m.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.4); });
    m.addEventListener('pointerleave', () => { mx(0); my(0); });
  });
}

/* ---------- text scramble on hover (noise -> signal, small) ---------- */
const GL = '!<>-_/[]{}=+*^?#01';
$$('.scr').forEach((el) => {
  const final = el.textContent; let raf = 0;
  const host = el.closest('a,button') || el;
  host.addEventListener('pointerenter', () => {
    if (reduced) return;
    cancelAnimationFrame(raf); const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 420);
      const n = Math.floor(k * final.length);
      el.textContent = final.slice(0, n) + [...final.slice(n)].map((c) => (c === ' ' ? ' ' : GL[(Math.random() * GL.length) | 0])).join('');
      if (k < 1) raf = requestAnimationFrame(step); else el.textContent = final;
    };
    raf = requestAnimationFrame(step);
  });
});

/* ---------- teardown form + copy ---------- */
$('.url-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const url = $('#url').value.trim();
  if (!url) { $('.form-note').textContent = 'Type your website address first.'; $('#url').focus(); return; }
  const s = encodeURIComponent('Teardown request: ' + url);
  const b = encodeURIComponent(`Hi Yogin,\n\nPlease send me a 5-minute teardown of ${url}.\n\nWhat I want the site to do better:\n\n`);
  $('.form-note').textContent = 'Opening your mail app with the address filled in. If nothing opens, copy the email below.';
  location.href = `mailto:yoginparmar.work@gmail.com?subject=${s}&body=${b}`;
});
$$('.copy').forEach((b) => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = 'Select it'; }
  setTimeout(() => { b.textContent = 'Copy'; }, 1800);
}));

/* ---------- below the fold: set up after load, in small tasks so the page stays responsive ---------- */
function below() {
/* ---------- 01 noise: words resolve ---------- */
$$('[data-resolve]').forEach((el) => {
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
  if (reduced) return;
  gsap.to(el.querySelectorAll('.w'), {
    color: '#ECEAE3', filter: 'blur(0px)', ease: 'none', stagger: 0.05,
    scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 42%', scrub: 0.4 },
  });
});

if (!reduced) {
  /* generic reveals */
  // plain IntersectionObserver + CSS: no layout reads at start-up
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const t = e.target; t.classList.add('in'); io.unobserve(t); setTimeout(() => { t.style.transitionDelay = ''; }, 1400); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.big, .ch-lede, .symptoms li, .plan, .cell, .rows li, .close-h, .close-sub, .url-form').forEach((el, i) => {
    el.classList.add('rv'); el.style.transitionDelay = (i % 4) * 0.06 + 's'; io.observe(el);
  });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 1101px)', () => {
    /* cases stack: the one underneath sinks back as the next slides over it */
    const cases = $$('.case');
    cases.forEach((c, i) => {
      const next = cases[i + 1];
      if (!next) return;
      gsap.to(c, { scale: 0.94, '--shade': 0.82, transformOrigin: '50% 0%', ease: 'none',
        scrollTrigger: { trigger: next, start: 'top 55%', end: 'top 5%', scrub: true } });
    });
  });
  mm.add('(min-width: 761px)', () => {
    /* craft: horizontal track */
    const track = $('.steps');
    const dist = () => Math.max(0, track.scrollWidth - track.clientWidth + 40);
    gsap.to(track, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.craft', pin: true, start: 'top top', end: () => '+=' + dist(), scrub: 0.8, invalidateOnRefresh: true } });
  });

  /* case visuals drift */
  $$('.case-vis').forEach((v) => gsap.fromTo(v, { y: 60 }, { y: -40, ease: 'none', scrollTrigger: { trigger: v, start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* counters */
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count, pre = el.textContent.startsWith('~') ? '~' : '';
    if (!end) return;
    const o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true,
      onEnter: () => gsap.to(o, { v: end, duration: 1.6, ease: 'expo.out', onUpdate: () => { el.textContent = pre + Math.round(o.v); } }) });
  });
}

/* header gets a backing once we leave the hero */
}
function later() {
/* ---------- chapter index ---------- */
const idx = $$('.index a');
['top', 'noise', 'signal', 'craft', 'live', 'hire'].forEach((id, i) => {
  ScrollTrigger.create({ trigger: '#' + id, start: 'top 50%', end: 'bottom 50%',
    onToggle: (s) => { if (s.isActive) { idx.forEach((a, j) => a.classList.toggle('on', i === j)); $('.index').classList.toggle('over', id === 'craft'); } } });
});

/* ---------- before / after ---------- */
$$('.ba').forEach((ba) => {
  const r = $('.ba-range', ba);
  const set = () => ba.style.setProperty('--x', r.value + '%');
  r.addEventListener('input', set); set();
  if (!reduced) ScrollTrigger.create({ trigger: ba, start: 'top 70%', once: true, onEnter: () => {
    const o = { v: 92 };
    gsap.to(o, { v: 50, duration: 1.6, ease: 'expo.inOut', onUpdate: () => { r.value = o.v; set(); } });
  } });
});

/* ---------- pet ---------- */
startPet($('.pet'), reduced);

}
const nap = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const idle = () => new Promise((r) => ('requestIdleCallback' in window ? requestIdleCallback(r, { timeout: 1200 }) : setTimeout(r, 200)));
async function boot() {
  await nap(); below();
  await nap(); later();
  await nap(); ScrollTrigger.refresh();
  await idle(); startField();
}
if (document.readyState === 'complete') boot(); else addEventListener('load', boot, { once: true });
