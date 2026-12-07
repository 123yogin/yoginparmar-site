// A tiny pixel cat drawn in code, like the real app (no image files).
const CAT = [
  ['.#...#........', '.##.##........', '.#####........', '#o##o#.......#', '######......#.', '.############.', '..##########..', '..##########..', '..#.#....#.#..', '..#.#....#.#..'],
  ['.#...#........', '.##.##........', '.#####........', '#o##o#.......#', '######......#.', '.############.', '..##########..', '..##########..', '...#.#..#.#...', '..#...##...#..'],
];
const SIT = ['.#...#.......', '.##.##.......', '.#####.......', '#o##o#.......', '######.....#.', '.#######...#.', '..########.#.', '..#########..', '..#########..', '..##.##.##...'];

export function startPet(cv, reduced) {
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const S = 4, W = cv.width, H = cv.height;
  const winX = 60, winY = 100, winW = 200;
  let x = winX + 10, dir = 1, f = 0, sit = 0, last = 0, on = false;

  function sprite(rows, px, py, flip) {
    rows.forEach((row, j) => [...row].forEach((c, i) => {
      if (c === '.') return;
      ctx.fillStyle = c === 'o' ? '#D4FF3A' : '#ECEAE3';
      const ii = flip ? row.length - 1 - i : i;
      ctx.fillRect(px + ii * S, py + j * S, S, S);
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    // a window the cat lives on
    ctx.fillStyle = '#171A20'; ctx.fillRect(winX, winY, winW, 70);
    ctx.fillStyle = '#2A2E35'; ctx.fillRect(winX, winY, winW, 12);
    ctx.fillStyle = '#5E626A'; [0, 1, 2].forEach((k) => ctx.fillRect(winX + 6 + k * 9, winY + 4, 4, 4));
    ctx.fillStyle = '#2A2E35'; for (let k = 0; k < 4; k++) ctx.fillRect(winX + 12, winY + 22 + k * 11, 90 - k * 18, 4);
    const rows = sit > 0 ? SIT : CAT[f % 2];
    sprite(rows, Math.round(x), winY - rows.length * S, dir < 0);
  }
  function step(now) {
    if (!on) return;
    if (now - last > 140) {
      last = now;
      if (sit > 0) sit--; else {
        x += dir * 4; f++;
        if (x > winX + winW - 14 * S) { dir = -1; sit = 14; }
        if (x < winX) { dir = 1; sit = 10; }
      }
      draw();
    }
    requestAnimationFrame(step);
  }
  draw();
  if (reduced) return;
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(step); }).observe(cv);
}
