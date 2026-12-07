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
uniform vec2 uRes; uniform vec4 uFrame; uniform float uP; uniform float uT;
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
  vec2 q = rot(r) * (aQuad * sz);
  vec2 c = (pos + q) / uRes * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
  vCol = mix(aNCol, aCol, p);
  vA = mix(0.18 + 0.42 * aSeed.w, 1.0, p);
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
const NOISE = ['#3B5BDB', '#8E9399', '#C9CCD1', '#4C6EF5', '#6B7078', '#E8590C'].map(hex);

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

function build(fw, fh, target) {
  const portrait = fh > fw;
  const L = portrait ? PHONE : DESK;
  let area = 0; for (const r of L) area += r[2] * fw * r[3] * fh;
  const tile = Math.max(5, Math.min(16, Math.sqrt(area / target)));
  const R = rand(7);
  const out = { t: [], n: [], s: [], c: [], nc: [] };
  for (const [x, y, w, h, kind] of L) {
    // each block is broken as a unit: shifted, rotated, stretched — a misaligned template
    const bx = R(), by = R() * 0.9 + 0.05, ba = (R() - 0.5) * 1.6, bs = 0.7 + R() * 0.9;
    const cols = Math.max(1, Math.round((w * fw) / tile)), rows = Math.max(1, Math.round((h * fh) / tile));
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const u = (i + 0.5) / cols, v = (j + 0.5) / rows;
      out.t.push(x + u * w, y + v * h);
      let nx, ny;
      if (R() < 0.38) { nx = R(); ny = R(); } else {
        const lx = (u - 0.5) * w * fw * bs, ly = (v - 0.5) * h * fh * bs;
        const c = Math.cos(ba), s = Math.sin(ba);
        nx = bx + (lx * c - ly * s) / innerWidth + (R() - 0.5) * 0.06;
        ny = by + (lx * s + ly * c) / innerHeight + (R() - 0.5) * 0.06;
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

export function createField(canvas, frameEl, { reduced }) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const U = {}; for (const k of ['uRes', 'uFrame', 'uP', 'uT', 'uMouse', 'uTile', 'uMotion']) U[k] = gl.getUniformLocation(prog, k);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const bufs = [1, 2, 3, 4, 5].map(() => gl.createBuffer());
  const sizes = [2, 2, 4, 3, 3];
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let count = 0, tile = 8, frame = [0, 0, 1, 1], w = 0, h = 0, built = '';
  let progress = 0, mouse = [-9999, -9999], visible = true, raf = 0, last = 0, time = 0;
  const mobile = matchMedia('(max-width: 760px)').matches;
  const target = mobile ? 2600 : 6500;

  function layout() {
    const dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2);
    w = innerWidth; h = canvas.clientHeight || innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const r = frameEl.getBoundingClientRect(), pr = canvas.getBoundingClientRect();
    frame = [r.left - pr.left, r.top - pr.top, r.width, r.height];
    const key = `${Math.round(r.width / 40)}x${Math.round(r.height / 40)}`;
    if (key !== built) {
      built = key;
      const d = build(r.width, r.height, target);
      [d.t, d.n, d.s, d.c, d.nc].forEach((arr, i) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, bufs[i]);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(i + 1);
        gl.vertexAttribPointer(i + 1, sizes[i], gl.FLOAT, false, 0, 0);
        gl.vertexAttribDivisor(i + 1, 1);
      });
      count = d.count; tile = d.tile;
    }
  }

  function draw() {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uRes, w, h); gl.uniform4f(U.uFrame, ...frame);
    gl.uniform1f(U.uP, progress); gl.uniform1f(U.uT, time);
    gl.uniform2f(U.uMouse, ...mouse); gl.uniform1f(U.uTile, tile);
    gl.uniform1f(U.uMotion, reduced ? 0 : 1);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  }

  function loop(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; time += dt;
    draw();
    if (!reduced) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };

  layout(); draw();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); draw(); }, 120); });
  addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top]; }, { passive: true });
  document.addEventListener('visibilitychange', kick);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(canvas);
  kick();

  return {
    count: () => count,
    setProgress(p) { progress = p; if (reduced) draw(); },
    relayout() { layout(); draw(); },
  };
}
