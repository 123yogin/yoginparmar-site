// A tiny pixel desktop with a pixel cat, drawn in code like the real app (no image files).
const CAT = [
  ['.#...#........', '.##.##........', '.#####........', '#o##o#.......#', '######......#.', '.############.', '..##########..', '..##########..', '..#.#....#.#..', '..#.#....#.#..'],
  ['.#...#........', '.##.##........', '.#####........', '#o##o#.......#', '######......#.', '.############.', '..##########..', '..##########..', '...#.#..#.#...', '..#...##...#..'],
];
const SIT = ['.#...#.......', '.##.##.......', '.#####.......', '#o##o#.......', '######.....#.', '.#######...#.', '..########.#.', '..#########..', '..#########..', '..##.##.##...'];
const BLINK = SIT.map((r, j) => (j === 3 ? r.replace(/o/g, '#') : r));

export function startPet(cv, reduced) {
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height, S = W / 80; // one "pixel" = 4 canvas px
  const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * S, y * S, w * S, h * S); };
  // scene, in pixel units (80 x 45)
  const back = { x: 6, y: 9, w: 34, h: 24 };
  const win = { x: 30, y: 20, w: 40, h: 20 };
  let x = win.x + 2, dir = 1, f = 0, sit = 0, blink = 0, last = 0, on = false;

  function windowAt(o, title) {
    px(o.x + 1, o.y + 1, o.w, o.h, 'rgba(0,0,0,.45)');
    px(o.x, o.y, o.w, o.h, '#14171C');
    px(o.x, o.y, o.w, 3, title ? '#2A2E35' : '#1F2329');
    px(o.x + 1, o.y + 1, 1, 1, '#E8590C'); px(o.x + 3, o.y + 1, 1, 1, '#D4FF3A'); px(o.x + 5, o.y + 1, 1, 1, '#5E626A');
  }
  function sprite(rows, sx, sy, flip) {
    rows.forEach((row, j) => [...row].forEach((c, i) => {
      if (c === '.') return;
      const ii = flip ? row.length - 1 - i : i;
      px(sx + ii, sy + j, 1, 1, c === 'o' ? '#D4FF3A' : '#ECEAE3');
    }));
  }
  function draw() {
    // wallpaper: dark with a faint dot grid and a lime horizon glow
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0B0D11'); g.addColorStop(1, '#12160C');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let yy = 5; yy < 45; yy += 4) for (let xx = 2; xx < 80; xx += 4) px(xx, yy, 0.5, 0.5, '#1A1E24');
    // menu bar
    px(0, 0, 80, 3, '#0F1115'); px(2, 1, 6, 1, '#5E626A'); px(10, 1, 4, 1, '#3A3F47'); px(16, 1, 4, 1, '#3A3F47');
    px(70, 1, 1, 1, '#D4FF3A'); px(72, 1, 6, 1, '#5E626A');
    windowAt(back, false);
    for (let k = 0; k < 5; k++) px(back.x + 3, back.y + 6 + k * 3, 22 - (k % 3) * 5, 1, '#23272E');
    windowAt(win, true);
    px(win.x + 3, win.y + 6, 18, 2, '#ECEAE3'); px(win.x + 3, win.y + 10, 26, 1, '#3A3F47'); px(win.x + 3, win.y + 12, 20, 1, '#3A3F47');
    px(win.x + 3, win.y + 15, 8, 2, '#D4FF3A');
    // dock
    px(26, 42, 28, 3, '#111418');
    for (let k = 0; k < 6; k++) px(28 + k * 4, 43, 2, 1, k === 2 ? '#D4FF3A' : '#3A3F47');
    const rows = sit > 0 ? (blink > 0 ? BLINK : SIT) : CAT[f % 2];
    sprite(rows, Math.round(x * 2) / 2, win.y - rows.length, dir < 0);
  }
  function step(now) {
    if (!on) return;
    if (now - last > 120) {
      last = now;
      if (blink > 0) blink--;
      if (sit > 0) { sit--; if (sit === 6) blink = 2; } else {
        x += dir * 0.5; f++;
        if (x > win.x + win.w - 14) { dir = -1; sit = 16; }
        if (x < win.x + 1) { dir = 1; sit = 12; }
      }
      draw();
    }
    requestAnimationFrame(step);
  }
  draw();
  if (reduced) return;
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(step); }).observe(cv);
}
