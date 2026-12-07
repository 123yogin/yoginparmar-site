// Noise -> Signal particle field. Raw WebGL2, no 3D library.
// Every particle is a fragment of a website layout. At progress 0 they float as a
// broken, generic page; at progress 1 they snap into a crisp page inside the frame.

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aQuad;
layout(location=1) in vec2 aTarget;
layout(location=2) in vec2 aNoise;
layout(location=3) in vec4 aSeed;
layout(location=4) in vec3 aCol;
layout(location=5) in vec3 aNCol;
uniform vec2 uRes; uniform vec4 uFrame; uniform float uP; uniform float uT; uniform vec4 uSafe; uniform vec4 uSafe2;
uniform vec2 uMouse; uniform float uTile; uniform float uMotion;
out vec3 vCol; out float vA;
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
void main(){
  float d = aSeed.x * 0.55;
  float p = clamp((uP - d) / 0.45, 0.0, 1.0);
  p = p < 0.5 ? 4.0*p*p*p : 1.0 - pow(-2.0*p + 2.0, 3.0) / 2.0;
  float t = uT * uMotion;
  vec2 n = aNoise * uRes;
  n += vec2(sin(t*0.31 + aSeed.y*6.283), cos(t*0.27 + aSeed.z*6.283)) * (10.0 + 22.0*aSeed.w);
  vec2 dm = n - uMouse; float f = exp(-dot(dm,dm) / (150.0*150.0));
  n += normalize(dm + 0.001) * f * 70.0 * uMotion;
  vec2 tp = uFrame.xy + aTarget * uFrame.zw;
  vec2 pos = mix(n, tp, p);
  float r = mix(aSeed.y * 6.283 + t * 0.25 * (aSeed.z - 0.5), 0.0, p);
  float sz = uTile * mix(0.35 + aSeed.w * 1.4, 0.84, p);
  // noise state: many fragments are stretched into bars, like torn lines of text and buttons
  float stretch = aSeed.y > 0.55 ? 1.0 + aSeed.z * 4.0 : 1.0;
  vec2 q = rot(r) * (aQuad * sz * vec2(mix(stretch, 1.0, p), mix(aSeed.y > 0.55 ? 0.55 : 1.0, 1.0, p)));
  vec2 c = (pos + q) / uRes * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
  vCol = mix(aNCol, aCol, p);
  vA = mix(0.16 + 0.44 * aSeed.w, 1.0, p);
  // keep the copy readable: fragments fade where the headline and small print sit
  vec2 s1 = step(uSafe.xy, pos) * step(pos, uSafe.xy + uSafe.zw);
  vec2 s2 = step(uSafe2.xy, pos) * step(pos, uSafe2.xy + uSafe2.zw);
  float safe = max(s1.x * s1.y, s2.x * s2.y);
  vA *= mix(1.0, 0.12, safe * (1.0 - p));
}`;

const FS = `#version 300 es
precision mediump float;
in vec3 vCol; in float vA; out vec4 o;
void main(){ o = vec4(vCol * vA, vA); }`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const C = {
  ink: hex('#ECEAE3'), mute: hex('#5E626A'), lime: hex('#D4FF3A'),
  card: hex('#171A20'), line: hex('#2A2E35'),
};
const NOISE = ['#3B5BDB', '#8E9399', '#C9CCD1', '#4C6EF5', '#6B7078', '#5C6470', '#B5532A'].map(hex);

// [x, y, w, h, kind] in frame-normalised units, y down.
const DESK = [
  [0.04, 0.05, 0.07, 0.03, 'ink'], [0.50, 0.06, 0.07, 0.016, 'mute'], [0.59, 0.06, 0.07, 0.016, 'mute'],
  [0.68, 0.06, 0.07, 0.016, 'mute'], [0.83, 0.04, 0.13, 0.05, 'lime'],
  [0.04, 0.17, 0.50, 0.075, 'ink'], [0.04, 0.265, 0.42, 0.075, 'ink'], [0.04, 0.36, 0.30, 0.075, 'lime'],
  [0.04, 0.475, 0.38, 0.016, 'mute'], [0.04, 0.505, 0.30, 0.016, 'mute'],
  [0.04, 0.565, 0.13, 0.055, 'lime'], [0.185, 0.565, 0.11, 0.055, 'line'],
  [0.60, 0.16, 0.36, 0.46, 'img'],
  [0.04, 0.70, 0.285, 0.24, 'card'], [0.3575, 0.70, 0.285, 0.24, 'card'], [0.675, 0.70, 0.285, 0.24, 'card'],
  [0.06, 0.74, 0.12, 0.02, 'ink'], [0.3775, 0.74, 0.12, 0.02, 'ink'], [0.695, 0.74, 0.12, 0.02, 'ink'],
  [0.06, 0.79, 0.22, 0.012, 'mute'], [0.3775, 0.79, 0.22, 0.012, 'mute'], [0.695, 0.79, 0.22, 0.012, 'mute'],
];
const PHONE = [
  [0.06, 0.035, 0.22, 0.03, 'ink'], [0.74, 0.03, 0.20, 0.04, 'lime'],
  [0.06, 0.11, 0.86, 0.055, 'ink'], [0.06, 0.18, 0.70, 0.055, 'ink'], [0.06, 0.25, 0.52, 0.055, 'lime'],
  [0.06, 0.335, 0.82, 0.012, 'mute'], [0.06, 0.358, 0.62, 0.012, 'mute'],
  [0.06, 0.40, 0.42, 0.045, 'lime'],
  [0.06, 0.49, 0.88, 0.29, 'img'],
  [0.06, 0.81, 0.42, 0.16, 'card'], [0.52, 0.81, 0.42, 0.16, 'card'],
  [0.09, 0.835, 0.2, 0.016, 'ink'], [0.55, 0.835, 0.2, 0.016, 'ink'],
];

function rand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function build(fw, fh, target, vw, vh) {
  const portrait = fh > fw;
  const L = portrait ? PHONE : DESK;
  let area = 0; for (const r of L) area += r[2] * fw * r[3] * fh;
  const tile = Math.max(5, Math.min(16, Math.sqrt(area / target)));
  const R = rand(7);
  const out = { t: [], n: [], s: [], c: [], nc: [] };
  for (const [x, y, w, h, kind] of L) {
    // each block is broken as a unit: shifted, rotated, stretched — a misaligned template
    const bx = 0.28 + R() * 0.72, by = 0.2 + R() * 0.75, ba = (R() - 0.5) * 1.6, bs = 0.7 + R() * 0.9;
    const cols = Math.max(1, Math.round((w * fw) / tile)), rows = Math.max(1, Math.round((h * fh) / tile));
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const u = (i + 0.5) / cols, v = (j + 0.5) / rows;
      out.t.push(x + u * w, y + v * h);
      let nx, ny;
      if (R() < 0.38) { nx = R() < 0.7 ? 0.3 + R() * 0.7 : R(); ny = 0.12 + R() * 0.88; } else {
        const lx = (u - 0.5) * w * fw * bs, ly = (v - 0.5) * h * fh * bs;
        const c = Math.cos(ba), s = Math.sin(ba);
        nx = bx + (lx * c - ly * s) / vw + (R() - 0.5) * 0.06;
        ny = by + (lx * s + ly * c) / vh + (R() - 0.5) * 0.06;
      }
      out.n.push(nx, ny);
      out.s.push(R() * 0.6 + u * 0.25 + v * 0.15, R(), R(), R());
      let col = C[kind] || C.ink;
      if (kind === 'img') {
        const g = Math.max(0, 1 - Math.hypot(u - 0.68, v - 0.38) * 1.5);
        const base = [0.07, 0.085, 0.06];
        col = base.map((b, k) => b + (C.lime[k] - b) * (g * g * 0.95 + (j % 3 === 0 ? 0.04 : 0)));
      } else if (kind === 'card') {
        col = (i === 0 || j === 0 || i === cols - 1 || j === rows - 1) ? C.line : C.card;
      }
      out.c.push(...col);
      out.nc.push(...NOISE[(R() * NOISE.length) | 0]);
    }
  }
  return { ...out, tile, count: out.t.length / 2 };
}

// Renderer core. Runs in a Web Worker on an OffscreenCanvas when the browser allows it
// (so the main thread never waits on the GPU), or inline as a fallback.
export function makeRenderer(canvas, { reduced, mobile }) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  // No GPU (software rasteriser): keep the idea, drop the cost.
  let soft = false;
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const r = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    soft = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(r));
  } catch { /* ignore */ }
  const still = reduced || soft;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const U = {}; for (const k of ['uRes', 'uFrame', 'uP', 'uT', 'uMouse', 'uTile', 'uMotion', 'uSafe', 'uSafe2']) U[k] = gl.getUniformLocation(prog, k);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const bufs = [1, 2, 3, 4, 5].map(() => gl.createBuffer());
  const sizes = [2, 2, 4, 3, 3];
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const raf = (typeof requestAnimationFrame === 'function') ? requestAnimationFrame.bind(self) : (f) => setTimeout(() => f(performance.now()), 16);
  let safe1 = [0, 0, 0, 0], safe2 = [0, 0, 0, 0];
  let count = 0, tile = 8, frame = [0, 0, 1, 1], w = 1, h = 1, built = '';
  let progress = 0, mouse = [-9999, -9999], visible = true, running = false, last = 0, time = 0, pending = false;
  const target = soft ? 1400 : mobile ? 2600 : 6500;

  function draw() {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uRes, w, h); gl.uniform4f(U.uFrame, ...frame);
    gl.uniform1f(U.uP, progress); gl.uniform1f(U.uT, time);
    gl.uniform2f(U.uMouse, ...mouse); gl.uniform1f(U.uTile, tile);
    gl.uniform1f(U.uMotion, still ? 0 : 1);
    gl.uniform4f(U.uSafe, ...safe1); gl.uniform4f(U.uSafe2, ...safe2);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  }
  function loop(now) {
    if (!visible || still) { running = false; return; }
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; time += dt;
    draw(); raf(loop);
  }
  const kick = () => { if (!running && visible && !still) { running = true; last = 0; raf(loop); } };
  const redraw = () => { if (still && !pending) { pending = true; raf(() => { pending = false; draw(); }); } };

  return {
    soft,
    resize({ vw, vh, dpr, rect, safeA, safeB }) {
      safe1 = safeA || [0, 0, 0, 0]; safe2 = safeB || [0, 0, 0, 0];
      dpr = soft ? Math.min(dpr, 1) : Math.min(dpr, mobile ? 1.5 : 2);
      w = vw; h = vh;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      frame = rect;
      const key = `${Math.round(rect[2] / 40)}x${Math.round(rect[3] / 40)}`;
      if (key !== built) {
        built = key;
        const d = build(rect[2], rect[3], target, vw, vh);
        [d.t, d.n, d.s, d.c, d.nc].forEach((arr, i) => {
          gl.bindBuffer(gl.ARRAY_BUFFER, bufs[i]);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
          gl.enableVertexAttribArray(i + 1);
          gl.vertexAttribPointer(i + 1, sizes[i], gl.FLOAT, false, 0, 0);
          gl.vertexAttribDivisor(i + 1, 1);
        });
        count = d.count; tile = d.tile;
      }
      draw(); kick();
      return count;
    },
    progress(p) { progress = p; redraw(); },
    mouse(x, y) { mouse = [x, y]; },
    visible(v) { visible = v; if (v) { kick(); redraw(); } },
  };
}

// Main-thread wrapper: same interface whether the renderer lives in a worker or not.
export function createField(canvas, frameEl, { reduced, onCount }) {
  const mobile = matchMedia('(max-width: 760px)').matches;
  const measure = () => {
    const r = frameEl.getBoundingClientRect(), pr = canvas.getBoundingClientRect();
    const box = (sel, pad) => { const el = document.querySelector(sel); if (!el || !el.offsetParent) return [0, 0, 0, 0]; const b = el.getBoundingClientRect(); return [b.left - pr.left - pad, b.top - pr.top - pad, b.width + pad * 2, b.height + pad * 2]; };
    return { vw: pr.width || innerWidth, vh: pr.height || innerHeight, dpr: devicePixelRatio || 1, rect: [r.left - pr.left, r.top - pr.top, r.width, r.height], safeA: box('.hero-copy .h1', 24), safeB: box('.hero-copy .hero-sub', 16) };
  };
  let send;
  if (canvas.transferControlToOffscreen && typeof Worker === 'function') {
    const off = canvas.transferControlToOffscreen();
    const wk = new Worker(new URL('./field.worker.js', import.meta.url), { type: 'module' });
    wk.onmessage = (e) => { if (e.data.count) onCount && onCount(e.data.count); };
    wk.postMessage({ type: 'init', canvas: off, reduced, mobile, size: measure() }, [off]);
    send = (type, data) => wk.postMessage({ type, data });
  } else {
    const r = makeRenderer(canvas, { reduced, mobile });
    if (!r) return null;
    onCount && onCount(r.resize(measure()));
    send = (type, data) => {
      if (type === 'resize') r.resize(data); else if (type === 'progress') r.progress(data);
      else if (type === 'mouse') r.mouse(...data); else if (type === 'visible') r.visible(data);
    };
  }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => send('resize', measure()), 150); });
  if (!reduced) {
    let mx = 0, my = 0, q = false;
    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (!q) { q = true; requestAnimationFrame(() => { q = false; const r = canvas.getBoundingClientRect(); send('mouse', [mx - r.left, my - r.top]); }); }
    }, { passive: true });
  }
  let vis = true;
  const setVis = () => send('visible', vis && !document.hidden);
  document.addEventListener('visibilitychange', setVis);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; setVis(); }).observe(canvas);
  let lastP = -1;
  return { setProgress(p) { if (p !== lastP) { lastP = p; send('progress', p); } } };
}
