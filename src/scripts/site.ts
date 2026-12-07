import Lenis from 'lenis';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
const root = document.documentElement;
const isHome = document.body.dataset.page === 'home';
const idle = (fn: () => void) => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200));

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
// GSAP + ScrollTrigger are only needed for the scrubbed effects below the fold, so they load on demand.
let stPromise: Promise<{ gsap: any; ScrollTrigger: any }> | null = null;
const getST = () => (stPromise ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, m]) => {
  g.gsap.registerPlugin(m.ScrollTrigger);
  lenis?.on('scroll', m.ScrollTrigger.update);
  return { gsap: g.gsap, ScrollTrigger: m.ScrollTrigger };
}));

/* one native frame loop drives everything (smooth scroll, arc, cursor, fps meter) */
const subs: ((t: number) => void)[] = [];
const onFrame = (f: (t: number) => void) => subs.push(f);
const loop = (t: number) => { for (const f of subs) f(t); requestAnimationFrame(loop); };
requestAnimationFrame(loop);

/* ---------------- smooth scroll ---------------- */
let lenis: Lenis | null = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1, autoRaf: false });
  onFrame((t) => lenis!.raf(t));
}
const scrollToY = (y: number, immediate = false, duration = 0.9) => {
  if (lenis) lenis.scrollTo(y, { immediate, duration, force: true });
  else window.scrollTo(0, y);
};
// content-visibility keeps first load light; before any jump we render everything so targets are exact
const jumpTo = (sel: string) => {
  const el = $(sel);
  if (!el) return;
  root.classList.add('cv-off');
  requestAnimationFrame(() => {
    lenis?.start();
    const y = el.getBoundingClientRect().top + scrollY;
    scrollToY(y, false, 1.2);
    history.replaceState(null, '', sel);
  });
};
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest('a');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  const href = a.getAttribute('href') || '';
  const hash = href.startsWith('#') ? href : isHome && href.startsWith('/#') ? href.slice(1) : '';
  if (hash.length > 1 && $(hash)) { e.preventDefault(); jumpTo(hash); }
});

/* header scrim once content runs under it */
let scrimAt = 40;
const measureScrim = () => { scrimAt = isHome ? (($('[data-showroom]') as HTMLElement | null)?.offsetHeight ?? 0) - innerHeight - 40 : 40; };
const markScrolled = () => document.body.classList.toggle('is-scrolled', scrollY > scrimAt);
addEventListener('scroll', markScrolled, { passive: true });
addEventListener('resize', measureScrim);
requestAnimationFrame(() => { measureScrim(); markScrolled(); });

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

/* ---------------- page leave transition ---------------- */
const leaveTo = (href: string) => {
  if (reduce) { location.href = href; return; }
  root.classList.add('leaving');
  setTimeout(() => (location.href = href), 330);
};
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as HTMLElement).closest('a');
  if (!a || a.target || a.hasAttribute('download')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !url.protocol.startsWith('http')) return;
  if (url.pathname === location.pathname && (url.hash || url.search === location.search)) return;
  e.preventDefault();
  leaveTo(url.href);
});
addEventListener('pageshow', (e) => { if ((e as PageTransitionEvent).persisted) root.classList.remove('leaving', 'zooming'); });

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
addEventListener('load', () => { weigh(); setTimeout(weigh, 3000); });
const bars = $$('[data-tm="bars"] i');
let frames = 0, last = performance.now(), firstFps = true;
const fpsHist: number[] = [];
onFrame(() => {
  frames++;
  const now = performance.now();
  if (now - last >= (firstFps ? 500 : 1000)) {
    firstFps = false;
    const fps = Math.min(120, Math.round((frames * 1000) / (now - last)));
    frames = 0; last = now;
    fpsHist.push(fps); if (fpsHist.length > Math.max(bars.length, 8)) fpsHist.shift();
    // show the settled median of the last 8 seconds, not one sample taken mid-turn
    const recent = fpsHist.slice(-8).sort((a, b) => a - b);
    setTm('fps', String(recent[recent.length >> 1]));
    if (bars.length) {
      bars.forEach((b, i) => { const v = fpsHist[i - (bars.length - fpsHist.length)]; b.style.transform = `scaleY(${v ? Math.max(0.08, Math.min(1, v / 60)) : 0.08})`; });
    }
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
  const close = () => { if (dlg.open) dlg.close(); lenis?.start(); };
  dlg.addEventListener('close', () => lenis?.start());
  const run = (it: HTMLElement) => {
    close();
    if (it.dataset.copy) { copy(it.dataset.copy); return; }
    const href = it.dataset.href!;
    const hash = href.startsWith('#') ? href : isHome && href.startsWith('/#') ? href.slice(1) : '';
    if (hash.length > 1 && $(hash)) { jumpTo(hash); return; }
    if (href.startsWith('mailto:')) { location.href = href; return; }
    if (href === '/' && isHome) { scrollToY(0, false, 1.2); return; }
    leaveTo(href);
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
  let forced = '', px = -1, py = -1, rxv = 0, ryv = 0;
  onFrame(() => {
    if (px < 0) return;
    rxv += (px - rxv) * 0.2; ryv += (py - ryv) * 0.2;
    dot.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    ring.style.transform = `translate3d(${rxv.toFixed(1)}px, ${ryv.toFixed(1)}px, 0)`;
  });
  setCursorLabel = (t: string) => { forced = t; label.textContent = t; cursor.classList.toggle('is-label', !!t); };
  const classify = (t: Element | null) => {
    if (forced || !t) return;
    const lab = (t as HTMLElement).closest<HTMLElement>('[data-cursor]');
    if (lab) { label.textContent = lab.dataset.cursor!; cursor.classList.add('is-label'); cursor.classList.remove('is-link'); return; }
    cursor.classList.remove('is-label');
    cursor.classList.toggle('is-link', !!(t as HTMLElement).closest('a,button,summary,[role=option]'));
  };
  addEventListener('pointermove', (e) => {
    if (px < 0) { rxv = e.clientX; ryv = e.clientY; }
    px = e.clientX; py = e.clientY;
    cursor.classList.add('is-on');
    classify(e.target as Element);
  }, { passive: true });
  // the page can move under a still pointer (wheel, keys): re-check what is under it
  let pending = false;
  addEventListener('scroll', () => {
    if (pending || px < 0) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; classify(document.elementFromPoint(px, py)); });
  }, { passive: true });
  addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  root.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
}

/* ---------------- magnetic buttons + tilt ---------------- */
if (finePointer && !reduce) {
  idle(() => {
    $$('.magnetic').forEach((el) => {
      el.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px)`; });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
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
  // the word-by-word statement scrub (ScrollTrigger) is only built when it comes near
  const lazy = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    lazy.unobserve(e.target);
    const el = e.target as HTMLElement;
    const words = el.textContent!.trim().split(/\s+/);
    el.setAttribute('aria-label', words.join(' '));
    el.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    getST().then(({ gsap }) => {
      gsap.fromTo($$('.w', el), { color: '#76767e' }, { color: '#ededef', stagger: 0.08, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
    });
  }), { rootMargin: '500px 0px' });
  $$('[data-words]').forEach((el) => lazy.observe(el));
} else {
  $$('[data-reveal], .contact-h').forEach((el) => el.classList.add('in'));
}

/* ---------------- videos play only while visible ---------------- */
$$<HTMLVideoElement>('video[data-autoplay]').forEach((v) => {
  if (reduce) { v.controls = true; return; }
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { v.play().catch(() => {}); } else v.pause(); }, { threshold: 0.25 }).observe(v);
});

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
  const wrapD = (d: number) => ((d % N) + N + N / 2) % N - N / 2;

  let theta = 0.4, R = 1000, lift = 0.12, maxD = 3.3;
  const geom = () => {
    const w = innerWidth;
    if (w < 860) { theta = 0.78; R = w * 0.92; lift = 0.05; maxD = 1.75; } // phones only ever show ~3 slabs
    else { theta = 0.44; R = Math.max(820, w * 0.62); lift = 0.1; maxD = 3.3; }
  };
  geom();

  // scroll range of the pinned showroom (measured on load/resize only)
  let top0 = 0, span = 1;
  const measure = () => { top0 = show.offsetTop; span = Math.max(1, show.offsetHeight - innerHeight); };
  const yOf = (i: number) => top0 + (Math.max(0, Math.min(N - 1, i)) / (N - 1)) * span;
  const progIdx = () => Math.max(0, Math.min(1, (scrollY - top0) / span)) * (N - 1);

  let target = 0, cur = 0, active = -1, goal = 0, dragging = false;
  let drivingTo: number | null = null; // while we scroll on purpose, the scroll position does not steer the arc
  const params = new URLSearchParams(location.search);
  const at = params.has('at') ? Math.max(0, Math.min(N - 1, parseInt(params.get('at')!, 10) || 0)) : -1;

  const onScroll = () => {
    if (dragging) return;
    if (drivingTo !== null) {
      if (Math.abs(scrollY - yOf(drivingTo)) < 3) drivingTo = null;
      else return;
    }
    target = progIdx();
    goal = Math.round(target);
  };

  const setActive = (i: number) => {
    if (i === active) return;
    const first = active === -1;
    active = i;
    wraps.forEach((w, j) => w.classList.toggle('is-active', j === i));
    slabs.forEach((s, j) => {
      s.tabIndex = j === i ? 0 : -1;
      if (j === i) s.dataset.cursor = 'Open'; else delete s.dataset.cursor;
    });
    capI.textContent = String(i + 1).padStart(2, '0');
    dial.forEach((d, j) => d.classList.toggle('on', j === i));
    capP.textContent = proofs[i];
    big.textContent = names[i];
    if (first || reduce) return;
    [capP, big].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    capP.animate([{ opacity: 0.2, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: EASE });
    big.animate([{ opacity: 0, transform: 'translateY(60%)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: EASE });
  };

  const render = () => {
    for (let i = 0; i < N; i++) {
      const d = wrapD(i - cur); // wrap so the arc always has slabs on both sides
      const ad = Math.abs(d);
      const w = wraps[i];
      if (ad > maxD) { w.style.visibility = 'hidden'; continue; }
      w.style.visibility = '';
      w.removeAttribute('data-far');
      const a = d * theta;
      const x = Math.sin(a) * R;
      const z = (Math.cos(a) - 1) * R - ad * 40;
      const y = (1 - Math.cos(a)) * R * lift;
      w.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${(a * 57.2958 * 0.92).toFixed(2)}deg) rotateZ(${(d * 1.2).toFixed(2)}deg)`;
      w.style.zIndex = String(100 - Math.round(ad * 10));
      shades[i].style.opacity = String(Math.min(0.82, ad * 0.42));
    }
    setActive((((Math.round(cur) % N) + N) % N));
  };

  // first frame: read layout once, then write
  requestAnimationFrame(() => {
    measure();
    if (at >= 0) { scrollToY(yOf(at), true); target = cur = goal = at; drivingTo = null; }
    else target = goal = Math.round(progIdx());
    render();
  });
  if (at < 0 && !reduce && innerWidth > 860) {
    cur = -0.9; // entrance: the arc swings into place
    arc.animate([{ transform: 'translateY(70px)' }, { transform: 'none' }], { duration: 1400, easing: EASE });
  }
  render();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('load', () => { measure(); measureScrim(); });

  let lastT = performance.now();
  onFrame(() => {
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
  addEventListener('scroll', () => {
    clearTimeout(snapT);
    snapT = window.setTimeout(() => {
      if (dragging || drivingTo !== null || !lenis) return;
      const y = scrollY;
      if (y < top0 - 2 || y > top0 + span + 2) return;
      const i = Math.round(target);
      if (Math.abs(target - i) > 0.02) go(i);
    }, 160);
  }, { passive: true });

  // go to slab i; wraps the short way round the ring (the ring is circular, the scroll is not)
  const go = (i: number, focus = false) => {
    i = ((i % N) + N) % N;
    const a = Math.max(0, active);
    cur = a + wrapD(cur - a); // same picture, expressed near the active slot
    const dest = a + wrapD(i - a); // the short way round
    goal = i;
    if (dest !== i) {
      // crossing the seam: shift cur by a full turn (same picture), jump the scroll, then animate the short way
      cur += i - dest;
      drivingTo = null;
      scrollToY(yOf(i), true);
      target = i;
    } else {
      target = i;
      drivingTo = i;
      scrollToY(yOf(i), false, 0.9);
      if (!lenis) drivingTo = null;
    }
    if (focus) slabs[i].focus({ preventScroll: true });
  };

  const openSlab = (i: number) => {
    const href = slabs[i].getAttribute('href')!;
    if (href.startsWith('#')) { jumpTo(href); return; }
    if (reduce) { location.href = href; return; }
    // zoom into the screen: the slab grows to fill the viewport, the room goes dark, then we navigate
    const r = slabs[i].getBoundingClientRect();
    const k = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.08;
    root.classList.add('zooming');
    const fade = { duration: 260, fill: 'forwards' as FillMode };
    $$('.stage > :not(.arc), .hud-top, .tabbar').forEach((el) => el.animate([{ opacity: 0 }], fade));
    shades.forEach((sh, j) => { if (j !== i) sh.animate([{ opacity: 1 }], fade); });
    const dy = innerHeight / 2 - (r.top + r.height / 2);
    const z = slabs[i].animate([{ transform: 'none' }, { transform: `translateY(${dy}px) scale(${k})` }], { duration: 700, easing: 'cubic-bezier(0.7, 0, 0.84, 0)', fill: 'forwards' });
    z.onfinish = () => { location.href = href; };
  };

  // drag / swipe (horizontal); vertical stays native scroll
  let sx = 0, sy = 0, sCur = 0, moved = false, axis: '' | 'x' | 'y' = '', vx = 0, lx = 0, lt = 0, pid = -1;
  const per = () => (innerWidth < 860 ? innerWidth * 0.55 : Math.min(420, innerWidth * 0.26));
  stage.style.touchAction = 'pan-y';
  stage.addEventListener('dragstart', (e) => e.preventDefault());
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    sx = lx = e.clientX; sy = e.clientY; lt = performance.now(); sCur = cur; moved = false; axis = ''; vx = 0; pid = e.pointerId;
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!axis && Math.hypot(dx, dy) > 6) {
      axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (axis === 'x') { dragging = true; moved = true; drivingTo = null; stage.setPointerCapture(e.pointerId); if (cursorOn) setCursorLabel('Drag'); }
    }
    if (axis !== 'x') return;
    const now = performance.now();
    vx = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
    target = sCur - dx / per(); // free spin, the ring wraps
  });
  const end = (e: PointerEvent) => {
    if (e.pointerId !== pid) return;
    pid = -1;
    if (axis === 'x') {
      dragging = false;
      if (cursorOn) setCursorLabel('');
      const landing = Math.round(target - Math.max(-1.5, Math.min(1.5, vx * 1.1)));
      const i = ((landing % N) + N) % N;
      // keep the picture continuous: express cur relative to the landing slot, then sync the scroll
      const shift = landing - i;
      cur -= shift;
      target = i;
      drivingTo = i;
      scrollToY(yOf(i), false, 0.7);
      if (!lenis) drivingTo = null;
      goal = i;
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

  // keyboard: ← → spin (wrapping), Enter opens
  const inShowroom = () => scrollY >= top0 - 2 && scrollY <= top0 + span + 2;
  addEventListener('keydown', (e) => {
    if (dlg?.open || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target as HTMLElement;
    if (t.closest('input,textarea')) return;
    const focusInArc = !!t.closest('[data-arc]');
    if (!inShowroom() && !focusInArc) return;
    const base = drivingTo !== null ? goal : active;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(base + 1, focusInArc); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(base - 1, focusInArc); }
    else if (e.key === 'Enter' && !t.closest('a,button,summary')) { e.preventDefault(); openSlab(active); }
  });

  if (cursorOn) stage.dataset.cursor = 'Drag';

  addEventListener('resize', () => { geom(); measure(); render(); });
  addEventListener('pageshow', (e) => {
    if (!(e as PageTransitionEvent).persisted) return;
    document.getAnimations().forEach((a) => { if (!(a instanceof CSSAnimation) && !(a instanceof CSSTransition)) a.cancel(); });
    render();
  });
}

/* ---------------- case page ---------------- */
const casePage = $('[data-case]');
if (casePage) {
  const back = $<HTMLAnchorElement>('[data-back]')!;
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dlg?.open) leaveTo(back.href); });
  if (!reduce) {
    idle(() => getST().then(({ gsap }) => {
      gsap.to('.case-screen', { scale: 0.94, yPercent: -4, ease: 'none', scrollTrigger: { trigger: '.case-stage', start: 'top 20%', end: 'bottom top', scrub: true } });
    }));
  }
}

/* arriving with a #hash (e.g. from a case page): jump precisely once everything can be measured */
if (isHome && location.hash.length > 1) addEventListener('load', () => jumpTo(location.hash));
