// hand-move.js: hand.js for moving pictures. The bend belongs to the character, not to the paper, and only the pen line changes from drawing to drawing (BOIL).
// Draws like a hand. Separate pen strokes with pressure, hatching, marker colour that misses the line, paper.
let BOIL = 0; const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return h; };
let c = document.getElementById('c').getContext('2d', { willReadFrequently: true }), INK = '#1a1413', TAU = Math.PI * 2;
let seed = 1; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = (a, b) => a + (b - a) * rnd(), wave = () => { const a = [...Array(5)].map(() => [rnd() * TAU, .5 + rnd()]); return u => a.reduce((s, [p, k], i) => s + Math.sin(u * k * (i + 1) * .021 + p) / (i + 1.3), 0) / 1.7; };
/** No hand draws a perfect curve or two equal halves: the whole sheet is bent a little */
const bend = (x, y) => [11 * Math.sin(y * .0113 + x * .0031 + 1) + 6 * Math.sin(x * .021 - y * .013) + 2.6 * Math.sin(y * .061 + x * .043), 9 * Math.sin(x * .0097 + 2.2) + 6 * Math.sin(x * .019 + y * .017 + .7) + 2.6 * Math.sin(x * .067 - y * .038)];
const local = (x, y) => { const [a, b] = bend(x, y); return [x + a, y + b]; };
function patch(c) { for (const [n, k] of [['arc', 0], ['ellipse', 0], ['fillRect', 0], ['moveTo', 0], ['lineTo', 0], ['fillText', 1], ['strokeText', 1]]) { const f = c[n].bind(c); c['_' + n] = f; c[n] = (...a) => { [a[k], a[k + 1]] = local(a[k], a[k + 1]); return f(...a); }; } return c; }
patch(c);
const el = d => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); return e; };
const kept = new Map(), points = d => { let p = kept.get(d); if (!p) { p = measure(d); kept.set(d, p); if (kept.size > 4000) kept.clear(); } return p; };
const measure = (d, step = 4) => d.match(/M[^M]+/g).map(q => { const e = el(q), L = e.getTotalLength(), n = Math.max(4, Math.round(L / step)); return { closed: /Z\s*$/i.test(q), L, pts: [...Array(n + 1)].map((_, i) => { const p = e.getPointAtLength(L * i / n); return local(p.x, p.y); }) }; });
const area = (ps, dx = 0, dy = 0) => { const p = new Path2D(); for (const q of ps) { q.pts.forEach(([x, y], i) => i ? p.lineTo(x + dx, y + dy) : p.moveTo(x + dx, y + dy)); p.closePath(); } return p; };
/** One stroke of a fountain pen: lands, presses, lifts. The edge is not clean */
function stroke(pts, w, col = INK, a = 1) {
  const n = pts.length - 1; if (n < 1) return; const k = wave(), j1 = wave(), j2 = wave(), peak = R(.25, .6), left = [], right = []; let s = 0;
  for (let i = 0; i <= n; i++) { const [x, y] = pts[i], q = pts[Math.min(n, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1; s += l / 2; const u = i / n, press = u < peak ? .45 + .55 * Math.sin(u / peak * Math.PI / 2) : .18 + .82 * Math.cos((u - peak) / (1 - peak) * Math.PI / 2) ** .7, h = Math.max(.55, w * .5 * press * (1 + .38 * k(s * 1.7)) + R(-.35, .35)), jx = j1(s * 2) * 1.1, jy = j2(s * 2) * 1.1; left.push([x - dy / l * h + jx, y + dx / l * h + jy]); right.push([x + dy / l * h + jx, y - dx / l * h + jy]); }
  c.save(); c.globalAlpha *= a; c.fillStyle = col; c.beginPath(); [...left, ...right.reverse()].forEach((p, i) => i ? c._lineTo(...p) : c._moveTo(...p)); c.closePath(); c.fill(); c.restore();
}
function pen(d, w = 5, col = INK) {
  seed = hash(d.slice(0, 26)) + BOIL * 7919;
  for (const { pts, L, closed } of points(d)) {
    const n = pts.length - 1; if (L < 90) { stroke(pts, w * 1.15, col); continue; }
    let i = 0; while (i < n) { // long outlines are made of several strokes. They cross a bit, or leave a small gap
      let m = Math.min(n, i + Math.round(R(45, 105))); if (n - m < 14) m = n; const over = m < n ? Math.round(R(-1, 6)) : closed ? 3 : 0, run = pts.slice(i, m + 1); for (let k = 1; k <= over; k++) { const p = closed ? pts[(m + k) % n] : pts[Math.min(n, m + k)]; run.push(p); }
      const ox = R(-1.3, 1.3), oy = R(-1.3, 1.3); stroke(run.map(([x, y]) => [x + ox, y + oy]), w * R(1.05, 1.4), col);
      if (w > 4.4 && rnd() < .55) { const a = Math.floor(R(0, run.length * .5)), z = Math.floor(R(run.length * .6, run.length)), g = R(-5, 5), h = R(-4, 4); stroke(run.slice(a, z).map(([x, y], q, t) => [x + g * (.4 + .6 * q / t.length), y + h]), w * .42, col, .8); } // searching line
      i = m;
    }
  }
}
/** Marker colour: bands of strokes, darker where they cross, and it does not reach the line everywhere */
function marker(path, fill, box, k = 1) {
  c.save(); c.clip(path); c.fillStyle = fill; c._fillRect(box[0] - 9, box[1] - 9, box[2] - box[0] + 18, box[3] - box[1] + 18);
  const w = box[2] - box[0], h = box[3] - box[1], D = Math.hypot(w, h), gap = Math.min(30, 9 + D / 24); c.translate((box[0] + box[2]) / 2, (box[1] + box[3]) / 2); c.rotate(-.95 + R(-.12, .12)); c.lineCap = 'butt';
  for (let y = -D / 2; y < D / 2; y += gap * R(.7, 1.05)) { c.strokeStyle = rnd() < .62 ? `rgba(70,25,10,${R(.02, .085) * k})` : `rgba(255,250,235,${R(.03, .12) * k})`; c.lineWidth = gap * R(.55, 1.35); c.beginPath(); c._moveTo(-D / 2, y); c.quadraticCurveTo(0, y + R(-9, 9), D / 2, y + R(-7, 7)); c.stroke(); }
  c.restore();
}
/** Hatching: short pen lines that grow from the outline into the shape, on the side away from the light */
function hatch(ps, w, long) {
  for (const { pts, L } of ps) { if (L < 420) continue; let A = 0; pts.forEach(([x, y], i) => { const q = pts[(i + 1) % pts.length]; A += x * q[1] - q[0] * y; }); const s = A > 0 ? 1 : -1, grow = wave();
    for (let i = 1; i < pts.length - 1; i += 2) { const a = pts[i - 1], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * s, ny = (b[0] - a[0]) / l * s, shade = -nx * .8 - ny * .62; if (shade < .16 || rnd() < .1) continue; // the light comes from the upper left
      const len = long * shade * (.55 + .5 * grow(i * 9)) * R(.55, 1.25); if (len < 7) continue; const [x, y] = pts[i], tx = -.42, ty = .5, dx = nx * .8 + tx * .5, dy = ny * .8 - ty * .45; stroke([0, .25, .5, .75, 1].map(u => [x + dx * len * u + 5 * u * u, y + dy * len * u + R(-.4, .4)]), w * R(.7, 1.2), INK, .82); } }
}
function flat(d, fill, w = 5, inside) {
  seed = hash(d.slice(0, 26)); const ps = points(d), xs = ps.flatMap(p => p.pts.map(q => q[0])), ys = ps.flatMap(p => p.pts.map(q => q[1])), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], big = Math.max(box[2] - box[0], box[3] - box[1]), off = big > 150 ? 1 : .3;
  c.save(); if (big > 60) marker(area(ps, R(-5, 1) * off, R(-4, 2) * off), fill, box, big > 150 ? 1 : .6); else { c.fillStyle = fill; c.fill(area(ps)); } c.restore();
  if (inside) { c.save(); c.clip(area(ps)); inside(); c.restore(); } if (big > 170 && w) hatch(ps, 2.1, Math.min(78, big * .13)); if (w) pen(d, w);
}
const blob = d => { seed = hash(d); const ps = points(d), f = c.fillStyle, xs = ps.flatMap(p => p.pts.map(q => q[0])), ys = ps.flatMap(p => p.pts.map(q => q[1])); if (Math.max(...xs) - Math.min(...xs) > 90) marker(area(ps), f, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], .8); else c.fill(area(ps)); };
const O = (x, y, a, b = a) => `M${x - a} ${y} A${a} ${b} 0 1 1 ${x + a} ${y} A${a} ${b} 0 1 1 ${x - a} ${y} Z`;
const drop = (x, y, s = 1) => pen(`M${x} ${y - 15 * s} C ${x + 3 * s} ${y - 6 * s} ${x + 9 * s} ${y} ${x + 8 * s} ${y + 7 * s} C ${x + 6 * s} ${y + 15 * s} ${x - 7 * s} ${y + 14 * s} ${x - 7 * s} ${y + 6 * s} C ${x - 7 * s} ${y} ${x - 3 * s} ${y - 6 * s} ${x - 1} ${y - 12 * s}`, 3.4);
const hairs = (x, y, n, s, dx, dy) => { for (let i = 0; i < n * 3; i++) { seed = hash('h' + x + y + i); const a = x + (rnd() - .5) * s * 1.5, b = y + (rnd() - .5) * s * 1.3; pen(`M${a} ${b} q ${dx} ${dy * .4} ${dx * R(.4, 1.6)} ${dy * R(.7, 1.6)}`, 2.7); } };
/** Tooth of the paper: grain that stays, ink that skips on it */
let GRAIN; function tooth(c, k) {
  const W = 1920, im = c.getImageData(0, 0, W, 1080), a = im.data; if (!GRAIN) { seed = 99; const g = new Float32Array(W * 1080); for (let i = 0; i < g.length; i++) g[i] = rnd() - .5; GRAIN = new Float32Array(g.length); for (let i = W; i < g.length - W; i++) GRAIN[i] = (g[i] * 2 + g[i - 1] + g[i + 1] + g[i - W] + g[i + W]) * 7.5; }
  const off = k * 191 * 7, n = GRAIN.length; for (let i = 0; i < n; i++) { const g = GRAIN[(i + off) % n], j = i * 4, v = a[j] + a[j + 1] + a[j + 2] < 190 ? Math.max(0, g) * 2.1 : g; a[j] += v; a[j + 1] += v; a[j + 2] += v; } c.putImageData(im, 0, 0);
}
