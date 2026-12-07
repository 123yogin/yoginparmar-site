import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
const isHome = document.body.dataset.page === 'home';

/* ---------------- smooth scroll ---------------- */
let lenis: Lenis | null = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1, anchors: { offset: 0 }, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollToY = (y: number, immediate = false, duration = 0.9) => {
  if (lenis) lenis.scrollTo(y, { immediate, duration, force: true });
  else window.scrollTo({ top: y, behavior: 'auto' });
};
const scrollToEl = (el: Element) => {
  if (lenis) lenis.scrollTo(el as HTMLElement, { duration: 1.2, force: true });
  else el.scrollIntoView();
};

/* header backdrop once the page has scrolled past the hero */
const markScrolled = () => {
  const lim = isHome ? (($('[data-showroom]') as HTMLElement | null)?.offsetHeight ?? 0) - innerHeight - 10 : 40;
  document.body.classList.toggle('is-scrolled', scrollY > lim);
};
addEventListener('scroll', markScrolled, { passive: true });
markScrolled();

/* start the looping screen demos once the page has settled (keeps first load light) */
const goLive = () => document.body.classList.add('is-live');
addEventListener('load', () => setTimeout(goLive, 1800), { once: true });
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => addEventListener(ev, goLive, { once: true, passive: true }));

/* ---------------- toast + copy ---------------- */
const toast = $('.toast');
let toastT = 0;
const say = (msg: string) => {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('on');
  clearTimeout(toastT);
  toastT = window.setTimeout(() => toast.classList.remove('on'), 1800);
};
const copy = async (text: string) => {
  try { await navigator.clipboard.writeText(text); say('Email copied'); }
  catch { location.href = 'mailto:' + text; }
};
$$('[data-copy]').forEach((b) => b.tagName === 'BUTTON' && b.addEventListener('click', () => copy(b.dataset.copy!)));

/* ---------------- clock (India) ---------------- */
// India has no daylight saving: IST is always UTC+05:30, so no Intl time-zone data is needed.
const ist = () => new Date(Date.now() + 19800000).toISOString().slice(11, 19);
const clocks = $$('[data-clock]');
const tick = () => { const t = ist(); clocks.forEach((c) => { const v = c.closest('.foot') ? t.slice(0, 5) : t; if (c.textContent !== v) c.textContent = v; }); };
tick();
setInterval(tick, 1000);

/* ---------------- live telemetry (real numbers from this browser) ---------------- */
const setTm = (k: string, v: string) => $$(`[data-tm="${k}"]`).forEach((e) => { if (e.textContent !== v) e.textContent = v; });
try {
  new PerformanceObserver((list) => {
    const e = list.getEntries().at(-1);
    if (e) setTm('lcp', (e.startTime / 1000).toFixed(2) + 's');
  }).observe({ type: 'largest-contentful-paint', buffered: true });
} catch { setTm('lcp', 'n/a'); }
const weigh = () => {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  const res = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
  const size = (e: PerformanceResourceTiming) => e.transferSize || e.encodedBodySize || 0;
  const bytes = res.reduce((s, e) => s + size(e), nav ? size(nav) : 0);
  if (bytes > 0) setTm('kb', Math.round(bytes / 1024) + ' KB');
  setTm('req', String(res.length + 1));
};
addEventListener('load', () => { weigh(); setTimeout(weigh, 2500); });
const bars = $$('[data-tm="bars"] i');
let frames = 0, last = performance.now();
const fpsHist: number[] = [];
gsap.ticker.add(() => {
  frames++;
  const now = performance.now();
  if (now - last >= 1000) {
    const fps = Math.min(120, Math.round((frames * 1000) / (now - last)));
    frames = 0; last = now;
    setTm('fps', String(fps));
    fpsHist.push(fps); if (fpsHist.length > bars.length) fpsHist.shift();
    bars.forEach((b, i) => { const v = fpsHist[i - (bars.length - fpsHist.length)]; b.style.transform = `scaleY(${v ? Math.max(0.08, Math.min(1, v / 60)) : 0.08})`; });
  }
});

/* ---------------- command menu ---------------- */
const dlg = $<HTMLDialogElement>('.cmdk');
if (dlg) {
  const input = $<HTMLInputElement>('input', dlg)!;
  const items = $$<HTMLLIElement>('li', dlg);
  let sel = 0;
  const visible = () => items.filter((i) => !i.hidden);
  const mark = () => visible().forEach((it, i) => { it.setAttribute('aria-selected', String(i === sel)); if (i === sel) it.scrollIntoView({ block: 'nearest' }); });
  const open = () => { if (dlg.open) return; dlg.showModal(); input.value = ''; items.forEach((i) => (i.hidden = false)); sel = 0; mark(); input.focus(); lenis?.stop(); };
  const close = () => { if (dlg.open) dlg.close(); };
  dlg.addEventListener('close', () => lenis?.start());
  const run = (it: HTMLElement) => {
    close();
    if (it.dataset.copy) return copy(it.dataset.copy);
    const href = it.dataset.href!;
    if (href.startsWith('#')) { const t = $(href); if (t) scrollToEl(t); return; }
    location.href = href;
  };
  $$('[data-cmdk-open]').forEach((b) => b.addEventListener('click', open));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    items.forEach((i) => (i.hidden = !!q && !i.textContent!.toLowerCase().includes(q)));
    sel = 0; mark();
  });
  dlg.addEventListener('keydown', (e) => {
    const v = visible();
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % v.length; mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + v.length) % v.length; mark(); }
    else if (e.key === 'Enter' && v[sel]) { e.preventDefault(); run(v[sel]); }
  });
  items.forEach((it) => {
    it.addEventListener('click', () => run(it));
    it.addEventListener('pointermove', () => { const i = visible().indexOf(it); if (i !== sel) { sel = i; mark(); } });
  });
  addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); dlg.open ? close() : open(); }
    else if (e.key === '/' && !dlg.open && !(e.target as HTMLElement).closest('input,textarea')) { e.preventDefault(); open(); }
  });
}

/* ---------------- cursor ---------------- */
const cursor = $('.cursor');
const cursorOn = !!cursor && finePointer && !reduce;
let setCursorLabel = (_: string) => {};
if (cursorOn && cursor) {
  const label = $('em', cursor)!;
  const dot = $('.cursor-dot', cursor)!;
  const ring = $('.cursor-ring', cursor)!;
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3' });
  let forced = '';
  setCursorLabel = (t: string) => { forced = t; label.textContent = t; cursor.classList.toggle('is-label', !!t); };
  addEventListener('pointermove', (e) => {
    dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    cursor.classList.add('is-on');
    if (forced) return;
    const t = e.target as HTMLElement;
    const lab = t.closest<HTMLElement>('[data-cursor]');
    if (lab) { label.textContent = lab.dataset.cursor!; cursor.classList.add('is-label'); cursor.classList.remove('is-link'); return; }
    cursor.classList.remove('is-label');
    cursor.classList.toggle('is-link', !!t.closest('a,button,summary,[role=option]'));
  }, { passive: true });
  addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
}

/* ---------------- magnetic buttons + tilt ---------------- */
if (finePointer && !reduce) {
  $$('.magnetic').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.25); y((e.clientY - r.top - r.height / 2) * 0.35); });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });
  $$('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5; gsap.to(el, { rotateY: px * 6, rotateX: -py * 6, transformPerspective: 900, duration: 0.6, ease: 'power3' }); });
    el.addEventListener('pointerleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'power3' }));
  });
}

/* ---------------- reveals ---------------- */
// Cheap reveals: IntersectionObserver + CSS transitions (no per-element ScrollTrigger cost at load).
if (!reduce && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal], .contact-h').forEach((el) => io.observe(el));
  // the word-by-word statement scrub is only built when it comes near
  const lazy = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    lazy.unobserve(e.target);
    const el = e.target as HTMLElement;
    const words = el.textContent!.trim().split(/\s+/);
    el.setAttribute('aria-label', words.join(' '));
    el.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    gsap.fromTo($$('.w', el), { color: '#76767e' }, { color: '#ededef', stagger: 0.08, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  }), { rootMargin: '400px 0px' });
  $$('[data-words]').forEach((el) => lazy.observe(el));
} else {
  $$('[data-reveal], .contact-h').forEach((el) => el.classList.add('in'));
}

/* ---------------- showroom ---------------- */
const show = $('[data-showroom]');
if (show) {
  const stage = $('.stage', show)!;
  const arc = $('[data-arc]', show)!;
  const wraps = $$('.slab-wrap', show);
  const slabs = wraps.map((w) => $<HTMLAnchorElement>('.slab', w)!);
  const N = wraps.length;
  const capI = $('[data-cap-i]')!, capP = $('[data-cap-proof]')!, big = $('[data-bigname]')!;
  const dial = $$('[data-dial]');
  const shades = slabs.map((s) => $('.slab-shade', s)!);
  const names = slabs.map((s) => $('.slab-label b', s)!.textContent!);
  const proofs = slabs.map((s) => s.dataset.proof!);

  let theta = 0.4, R = 1000, lift = 0.12;
  const geom = () => {
    const w = innerWidth;
    if (w < 860) { theta = 0.78; R = w * 0.92; lift = 0.05; }
    else { theta = 0.44; R = Math.max(820, w * 0.62); lift = 0.1; }
  };
  geom();

  // scroll range of the pinned showroom
  let top0 = 0, span = 1;
  const measure = () => { const r = show.getBoundingClientRect(); top0 = r.top + scrollY; span = Math.max(1, show.offsetHeight - innerHeight); };
  measure();
  const yOf = (i: number) => top0 + (Math.max(0, Math.min(N - 1, i)) / (N - 1)) * span;

  let target = 0, cur = 0, active = -1, dragging = false;
  const params = new URLSearchParams(location.search);
  const at = params.has('at') ? Math.max(0, Math.min(N - 1, parseInt(params.get('at')!, 10) || 0)) : -1;

  const st = ScrollTrigger.create({ trigger: show, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { if (!dragging) target = s.progress * (N - 1); }, onRefresh: measure });

  const setActive = (i: number) => {
    if (i === active) return;
    const first = active === -1;
    active = i;
    wraps.forEach((w, j) => w.classList.toggle('is-active', j === i));
    slabs.forEach((s, j) => {
      s.tabIndex = j === i ? 0 : -1;
      s.toggleAttribute('data-cursor', j === i);
      if (j === i) s.dataset.cursor = 'Open'; else delete s.dataset.cursor;
    });
    capI.textContent = String(i + 1).padStart(2, '0');
    dial.forEach((d, j) => d.classList.toggle('on', j === i));
    if (first || reduce) { capP.textContent = proofs[i]; big.textContent = names[i]; return; }
    gsap.timeline()
      .to([capP], { autoAlpha: 0, y: -6, duration: 0.18, ease: 'power2.in' })
      .add(() => { capP.textContent = proofs[i]; })
      .to([capP], { autoAlpha: 1, y: 0, duration: 0.4, ease: 'expo.out' });
    gsap.timeline()
      .to(big, { yPercent: -100, duration: 0.3, ease: 'power3.in' })
      .add(() => { big.textContent = names[i]; })
      .fromTo(big, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' });
  };

  const render = () => {
    for (let i = 0; i < N; i++) {
      let d = i - cur;
      d = ((d % N) + N + N / 2) % N - N / 2; // wrap so the arc always has slabs on both sides
      const ad = Math.abs(d);
      const w = wraps[i];
      if (ad > 3.3) { w.style.visibility = 'hidden'; continue; }
      w.style.visibility = '';
      const a = d * theta;
      const x = Math.sin(a) * R;
      const z = (Math.cos(a) - 1) * R - ad * 40;
      const y = (1 - Math.cos(a)) * R * lift;
      w.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${(a * 57.2958 * 0.92).toFixed(2)}deg) rotateZ(${(d * 1.2).toFixed(2)}deg)`;
      w.style.zIndex = String(100 - Math.round(ad * 10));
      shades[i].style.opacity = String(Math.min(0.82, ad * 0.42));
    }
    setActive(Math.max(0, Math.min(N - 1, Math.round(cur))));
  };

  // entrance: the arc spins into place
  if (at >= 0) { target = cur = at; }
  else if (!reduce && innerWidth > 860) { cur = -0.9; }
  render();
  if (!reduce && at < 0 && innerWidth > 860) gsap.from(arc, { y: 70, duration: 1.4, ease: 'expo.out' });
  if (at >= 0) requestAnimationFrame(() => { measure(); scrollToY(yOf(at), true); target = cur = at; render(); });

  let lastT = performance.now();
  gsap.ticker.add(() => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    const k = reduce ? 1 : 1 - Math.pow(1 - 0.11, dt * 60);
    const diff = target - cur;
    if (Math.abs(diff) < 0.0005) { if (cur !== target) { cur = target; render(); } return; }
    cur += diff * k;
    render();
  });

  // snap to the nearest slab when scrolling stops inside the showroom
  let snapT = 0;
  const maybeSnap = () => {
    clearTimeout(snapT);
    snapT = window.setTimeout(() => {
      if (dragging || !lenis) return;
      const y = scrollY;
      if (y < top0 - 2 || y > top0 + span + 2) return;
      const i = Math.round(target);
      if (Math.abs(target - i) > 0.02) scrollToY(yOf(i), false, 0.7);
    }, 140);
  };
  lenis?.on('scroll', maybeSnap);

  const go = (i: number, focus = false) => {
    i = Math.max(0, Math.min(N - 1, i));
    measure();
    scrollToY(yOf(i), false, 1.0);
    if (!lenis) { target = i; }
    if (focus) slabs[i].focus({ preventScroll: true });
  };

  const openSlab = (i: number) => {
    const a = slabs[i];
    const href = a.getAttribute('href')!;
    if (href.startsWith('#')) { const t = $(href); if (t) scrollToEl(t); return; }
    if (reduce) { location.href = href; return; }
    // zoom into the screen: the slab grows to fill the viewport, the room goes dark, then we navigate
    const r = slabs[i].getBoundingClientRect();
    const k = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.08;
    document.documentElement.classList.add('zooming');
    gsap.to('.stage > :not(.arc), .hud-top, .tabbar', { autoAlpha: 0, duration: 0.25 });
    gsap.to(shades.filter((_, j) => j !== i), { opacity: 1, duration: 0.3 });
    gsap.to(slabs[i], { scale: k, y: innerHeight / 2 - (r.top + r.height / 2), duration: 0.7, ease: 'expo.in', onComplete: () => { location.href = href; } });
  };

  // drag / swipe (horizontal), vertical stays native scroll
  let sx = 0, sy = 0, sIdx = 0, moved = false, axis: '' | 'x' | 'y' = '', vx = 0, lx = 0, lt = 0, pid = -1;
  const per = () => (innerWidth < 860 ? innerWidth * 0.5 : Math.min(420, innerWidth * 0.26));
  stage.style.touchAction = 'pan-y';
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    sx = lx = e.clientX; sy = e.clientY; lt = performance.now(); sIdx = target; moved = false; axis = ''; vx = 0; pid = e.pointerId;
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!axis && Math.hypot(dx, dy) > 6) { axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; if (axis === 'x') { dragging = true; moved = true; stage.setPointerCapture(e.pointerId); if (cursorOn) setCursorLabel('Drag'); } }
    if (axis !== 'x') return;
    const now = performance.now();
    vx = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
    target = Math.max(-0.35, Math.min(N - 0.65, sIdx - dx / per()));
  });
  const end = (e: PointerEvent) => {
    if (e.pointerId !== pid) return;
    pid = -1;
    if (axis === 'x') {
      const fling = -vx * 2.2;
      const i = Math.max(0, Math.min(N - 1, Math.round(target + fling)));
      dragging = false;
      if (cursorOn) setCursorLabel('');
      // move the page scroll to match, without a jump
      measure();
      if (lenis) { lenis.scrollTo(yOf(target), { immediate: true, force: true }); requestAnimationFrame(() => go(i)); }
      else { window.scrollTo(0, yOf(i)); target = i; }
    }
    axis = '';
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

  slabs.forEach((s, i) => {
    s.addEventListener('click', (e) => {
      e.preventDefault();
      if (i !== active) go(i);
      else openSlab(i);
    });
  });

  // keyboard
  const inShowroom = () => { const r = show.getBoundingClientRect(); return r.top <= 1 && r.bottom >= innerHeight - 1; };
  addEventListener('keydown', (e) => {
    if (dlg?.open || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target as HTMLElement;
    if (t.closest('input,textarea')) return;
    const focusInArc = !!t.closest('[data-arc]');
    if (!inShowroom() && !focusInArc) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1, focusInArc); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1, focusInArc); }
    else if (e.key === 'Enter' && !t.closest('a,button,summary')) { e.preventDefault(); openSlab(active); }
  });

  // stage hover cursor hint
  if (cursorOn) {
    stage.addEventListener('pointerenter', () => stage.setAttribute('data-cursor', 'Drag'));
    stage.dataset.cursor = 'Drag';
  }

  addEventListener('resize', () => { geom(); measure(); render(); });
  addEventListener('pageshow', (e) => { if ((e as PageTransitionEvent).persisted) { gsap.set('.stage > *, .hud-top, .tabbar', { clearProps: 'opacity,visibility' }); gsap.set(slabs, { clearProps: 'transform' }); document.documentElement.classList.remove('zooming'); render(); } });
  void st;
}

/* ---------------- case page ---------------- */
const casePage = $('[data-case]');
if (casePage) {
  const back = $<HTMLAnchorElement>('[data-back]')!;
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dlg?.open) leaveTo(back.href); });
  if (!reduce) {
    gsap.to('.case-screen', { scale: 0.94, yPercent: -4, ease: 'none', scrollTrigger: { trigger: '.case-stage', start: 'top 20%', end: 'bottom top', scrub: true } });
  }
}

/* ---------------- leave transition for internal page links ---------------- */
if (!reduce) {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest('a');
    if (!a || a.target || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.protocol.indexOf('http') !== 0) return;
    if (url.pathname === location.pathname && url.hash) return; // same-page anchor: Lenis handles it
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    document.documentElement.classList.add('leaving');
    setTimeout(() => (location.href = url.href), 330);
  });
  addEventListener('pageshow', (e) => { if ((e as PageTransitionEvent).persisted) document.documentElement.classList.remove('leaving'); });
}
const leaveTo = (href: string) => { if (reduce) { location.href = href; return; } document.documentElement.classList.add('leaving'); setTimeout(() => (location.href = href), 330); };
void leaveTo;

addEventListener('load', () => ScrollTrigger.refresh());
