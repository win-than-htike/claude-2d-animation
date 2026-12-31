// art.js: all drawings of "Little Light": the robot, the bird, the forest, the weather. No image files.
const W = 1920, H = 1080, TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t, a = 0, b = 1) => { const u = clamp((t - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };
const out = (t, a, b) => 1 - Math.pow(1 - clamp((t - a) / (b - a)), 3);
const dip = (t, at, w) => Math.exp(-(((t - at) / w) ** 2));
const settle = (t, at, amp = 1, freq = 13, damp = 5) => t < at ? 0 : amp * Math.exp(-damp * (t - at)) * Math.sin(freq * (t - at));
function keys(t, ...k) { // keys(t, [time, value], ...): eased, never swings past a key
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return mix(k[i - 1][1], k[i][1], ease(t, k[i - 1][0], k[i][0]));
  return k[k.length - 1][1];
}
function rng(seed) { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a = 1) => `rgba(${hex(h).join(',')},${a})`;
const blend = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(mix(v, q[i], clamp(t))).toString(16).padStart(2, '0')).join(''); };
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
const cache = {};
const once = (key, make) => cache[key] ??= make();

// ---------- light: L = side the light comes from (-1 moon left, +1 sun right) ----------
const NIGHT = { L: -1, ink: '#0a0f1f', rim: '#d3e8fb', metal: '#5b7f90', metalD: '#324a60', iron: '#3c5568', ironD: '#21303f', panel: '#1f3a66', panelD: '#14264a', cell: '#6f98c9',
  snow: '#dbe8f8', snowD: '#8fa9d4', back: '#59667e', backD: '#39445c', breast: '#cc6a38', breastD: '#8e4630', belly: '#d9dcdf', bellyD: '#8f9bb3' };
const DAWN = { L: 1, ink: '#1a1a2c', rim: '#ffe6b8', metal: '#86aaa9', metalD: '#56708a', iron: '#5f7786', ironD: '#3a4a60', panel: '#35609c', panelD: '#254478', cell: '#b9d8f0',
  snow: '#fff1de', snowD: '#a9b4da', back: '#77809a', backD: '#525c7a', breast: '#e98043', breastD: '#b35a3a', belly: '#f6ece0', bellyD: '#b4b4c8' };

/** Flat colour, one shadow on the dark side, thin rim on the light side, doubled ink line. */
function paint(c, path, fill, dark, pal, o = {}) {
  const { sh = 16, rim = 3, ink = 3.4, rimA = .8 } = o, L = pal.L;
  c.fillStyle = fill; c.fill(path);
  c.save(); c.clip(path);
  const cut = (dx, dy) => { const p = new Path2D(); p.rect(-3000, -3000, 6000, 6000); p.addPath(path, new DOMMatrix().translate(dx, dy)); return p; };
  if (sh) { c.fillStyle = dark; c.fill(cut(L * sh, -sh * .55), 'evenodd'); }
  if (rim) { c.fillStyle = rgba(pal.rim, rimA); c.fill(cut(-L * rim, rim * .7), 'evenodd'); }
  c.restore();
  if (ink) inkLine(c, path, pal, ink);
}
function inkLine(c, path, pal, w = 3) {
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = pal.ink; c.lineWidth = w; c.stroke(path);
  c.save(); c.translate(w * .55, -w * .45); c.rotate(.0035); c.globalAlpha *= .5; c.lineWidth = w * .36; c.stroke(path); c.restore();
}
function glow(c, x, y, r, color, a) {
  if (a <= .003) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [p, k] of [[0, 1], [.15, .62], [.35, .3], [.65, .08], [1, 0]]) g.addColorStop(p, rgba(color, a * k));
  c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
}
const P2 = (...d) => new Path2D(d.join(' '));
function round(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
function oval(x, y, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; }

// ---------- limbs ----------
function joint(a, b, l1, l2, side) { // two-bone: where is the elbow or knee
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .5) || 1;
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), n = Math.hypot(dx, dy) || 1;
  return [a[0] + dx / n * k - dy / n * h * side, a[1] + dy / n * k + dx / n * h * side];
}
function pipe(c, pts, w, pal, fill, dark) { // bent tube with ink, shadow and rim
  const p = new Path2D(); p.moveTo(...pts[0]);
  const [a, m, b] = pts, r = .34;
  p.lineTo(mix(m[0], a[0], r), mix(m[1], a[1], r)); p.quadraticCurveTo(...m, mix(m[0], b[0], r), mix(m[1], b[1], r)); p.lineTo(...b);
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = pal.ink; c.lineWidth = w + 6.5; c.stroke(p);
  c.strokeStyle = dark; c.lineWidth = w; c.stroke(p);
  c.translate(pal.L * w * .13, -w * .06); c.strokeStyle = fill; c.lineWidth = w * .66; c.stroke(p);
  c.translate(pal.L * w * .26, -w * .04); c.strokeStyle = rgba(pal.rim, .6); c.lineWidth = 1.9; c.stroke(p);
  c.restore();
}

// ---------- the bird. Origin: between the feet. About 62 wide, looks to `dir` ----------
function bird(c, B, pal) {
  const b = { x: 0, y: 0, s: 1, dir: 1, rot: 0, wing: 0, eye: 1, head: 0, hx: 0, hy: 0, puff: 0, legs: 1, beak: 0, asleep: 0, frost: 0, ...B };
  c.save(); c.translate(b.x, b.y); c.scale(b.dir * b.s, b.s); c.rotate(b.rot);
  const pa = { ...pal, L: pal.L * b.dir }, ln = 2.3, lift = b.legs ? 11 : 0;
  if (b.legs) { c.strokeStyle = pal.ink; c.lineWidth = 2.4; c.lineCap = 'round'; for (const x of [-3, 7]) { c.stroke(P2(`M${x} ${-lift - 3} L${x + 1} -1 M${x + 1} -1 l7 1 M${x + 1} -1 l-5 1`)); } }
  c.translate(0, -lift); const k = 1 + b.puff * .13; c.scale(k, k);
  const wing = far => {
    c.save(); c.translate(-6, -25); c.rotate(b.wing * (far ? .85 : 1)); if (far) c.translate(6, -3);
    const open = clamp(Math.abs(b.wing) * 1.4), l = mix(29, 46, open), w = mix(11, 15, open);
    const q = P2(`M9 -5 C 2 ${-w} ${-l * .6} ${-w * .7} ${-l} ${4 + open * 2} C ${-l * .75} ${w * .8} ${-l * .3} ${w} 2 ${w * .75} C 10 ${w * .5} 13 0 9 -5 Z`);
    paint(c, q, far ? pal.backD : pal.back, pal.backD, pa, { sh: 5, rim: 1.6, ink: ln });
    c.strokeStyle = rgba(pal.ink, .55); c.lineWidth = 1.3; c.stroke(P2(`M${-l * .8} 5 Q ${-l * .4} 5 -2 3 M${-l * .62} ${w * .55} Q ${-l * .3} ${w * .6} 0 7`));
    c.restore();
  };
  if (Math.abs(b.wing) > .25) wing(true);
  paint(c, P2('M-20 -20 L-47 -25 L-49 -18 L-43 -15 L-22 -10 Z'), pal.backD, pal.backD, pa, { sh: 0, rim: 1.4, ink: ln });
  const body = P2('M-26 -20 C-24 -38 2 -43 18 -33 C 29 -25 27 -8 13 -2 C 2 2 -14 1 -22 -8 C-26 -12 -27 -16 -26 -20 Z');
  paint(c, body, pal.belly, pal.bellyD, pa, { sh: 6, rim: 0, ink: 0 });
  c.save(); c.clip(body);
  c.fillStyle = pal.back; c.fill(P2('M-30 -14 C-18 -14 -8 -22 4 -40 L-30 -48 Z'));
  c.fillStyle = pal.breast; c.fill(oval(21, -23, 16, 17)); c.fillStyle = pal.breastD; c.fill(P2('M9 -11 Q 21 -9 32 -19 L34 -4 L14 -4 Z'));
  c.restore(); paint(c, body, 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', pa, { sh: 0, rim: 1.8, ink: ln });
  // head
  c.save(); c.translate(13 + b.hx, -36 + b.hy); c.rotate(b.head);
  paint(c, P2(`M13 -6 L${26} ${-3 - b.beak * 4} L13 ${0} Z`), '#d9a24a', '#a87636', pa, { sh: 0, rim: 0, ink: 1.8 });
  if (b.beak > .05) paint(c, P2(`M12 -1 L${23} ${2 + b.beak * 6} L11 4 Z`), '#a87636', '#a87636', pa, { sh: 0, rim: 0, ink: 1.6 });
  const head = oval(1, -5, 16.5, 15.5);
  paint(c, head, pal.back, pal.backD, pa, { sh: 5, rim: 1.8, ink: 0 });
  c.save(); c.clip(head); c.fillStyle = pal.breast; c.fill(oval(13, 4, 13, 12.5)); c.fillStyle = pal.breastD; c.fill(P2('M3 8 Q 11 10 22 2 L20 18 L4 18 Z')); c.restore();
  inkLine(c, head, pal, ln);
  if (b.eye > .12) { c.fillStyle = '#0b0d16'; c.fill(oval(7, -6, 3.5, 4 * b.eye)); c.fillStyle = '#fff'; c.fill(oval(8.3, -7.6 * Math.min(1, b.eye + .2), 1.25, 1.25)); }
  else { c.strokeStyle = pal.ink; c.lineWidth = 2.1; c.lineCap = 'round'; c.stroke(P2('M3 -6 Q 7 -2.6 11 -6')); }
  c.restore();
  if (Math.abs(b.wing) <= .25 || true) wing(false);
  if (b.frost > 0) { c.globalAlpha = b.frost; paint(c, P2('M-30 -30 Q-22 -42 -8 -42 Q 2 -44 6 -40 Q -4 -36 -12 -33 Q-20 -28 -30 -30 Z'), pal.snow, pal.snowD, pa, { sh: 3, rim: 0, ink: 1.5 }); c.globalAlpha = 1; }
  c.restore();
}

// ---------- the robot. Origin: the ground between its feet. About 430 high ----------
const HIP = -84, THIGH = 40, SHIN = 40, ARM = 78;
const REST = { x: 0, y: 0, s: 1, hip: [0, HIP], lean: 0, head: 0, hx: 0, hy: 0, look: [0, 0], open: 1, worry: 0, happy: 0, life: 1, light: 1, lamps: [1, 1, 1], door: 0,
  feet: [[-34, 0, 0], [38, 0, 0]], hands: [[-104, -112], [104, -112]], grip: 0, panelSnow: 0, bodySnow: 0, inside: null, glint: -1, elbows: [1, -1] };
const chest = P => bodyPoint(P, 10, -88);
function bodyPoint(P, x, y) { const c = Math.cos(P.lean), s = Math.sin(P.lean); return [P.hip[0] + x * c - y * s, P.hip[1] + x * s + y * c]; }
function headPoint(P, x, y) { const a = P.head, c = Math.cos(a), s = Math.sin(a); return bodyPoint(P, 4 + P.hx + x * c - y * s, -178 + P.hy + x * s + y * c); }

function snowCap(c, x0, x1, y, h, pal, seed, ink = 2.4) { // a lump of snow lying on an edge
  if (h < 1.2) return;
  const r = rng(seed), n = 6, w = x1 - x0; let d = `M${x0 - 3} ${y + 3} `;
  let px = x0 - 3, py = y - h * .3;
  for (let i = 1; i <= n; i++) { const u = i / n, nx = x0 + w * u + (i == n ? 3 : 0), top = y - h * (.35 + .75 * Math.sin(Math.PI * clamp(u * .92 + .04)) * (.8 + .35 * r())); d += `Q ${px + w / n * .1} ${top - 3} ${(px + nx) / 2} ${top} `; px = nx; py = top; }
  d += `Q ${x1 + 5} ${y - h * .3} ${x1 + 3} ${y + 4} Q ${mix(x0, x1, .8)} ${y + 8} ${mix(x0, x1, .62)} ${y + 3} Q ${mix(x0, x1, .45)} ${y + 9} ${mix(x0, x1, .3)} ${y + 3} Q ${mix(x0, x1, .12)} ${y + 8} ${x0 - 3} ${y + 3} Z`;
  paint(c, P2(d), pal.snow, pal.snowD, pal, { sh: Math.min(9, h * .35), rim: 0, ink });
}
function boot(c, x, y, a, pal, far) {
  c.save(); c.translate(x, y); c.rotate(a);
  paint(c, P2('M-21 0 C-24 -22 -18 -33 -2 -33 C 9 -33 11 -26 18 -23 C 35 -20 42 -13 41 0 Z'), far ? pal.ironD : pal.iron, pal.ironD, pal, { sh: 8, rim: 2.2, ink: 3.2 });
  c.strokeStyle = pal.ink; c.lineWidth = 2.2; c.stroke(P2('M-21 -7 L40 -7')); c.restore();
}
function hand(c, x, y, a, grip, pal) {
  c.save(); c.translate(x, y); c.rotate(a);
  const o = { sh: 5, rim: 1.8, ink: 2.8 }, g = mix(1, .55, grip);
  paint(c, round(-11, -11, 14, 22, 5), pal.iron, pal.ironD, pal, o);
  for (const [r, l] of [[-.55 * g, 24], [0, 27], [.6 * g, 23]]) { c.save(); c.translate(2, r * 13); c.rotate(r * .8 + grip * .25); paint(c, round(-2, -5.5, l, 11, 5.5), pal.metal, pal.metalD, pal, { ...o, sh: 4 }); c.restore(); }
  c.restore();
}
function arm(c, P, i, pal) {
  const s = bodyPoint(P, i ? 80 : -80, -142), t = P.hands[i], d = Math.hypot(t[0] - s[0], t[1] - s[1]), m = ARM * 2 - 2;
  const h = d > m ? [s[0] + (t[0] - s[0]) * m / d, s[1] + (t[1] - s[1]) * m / d] : t, e = joint(s, h, ARM, ARM, P.elbows[i]);
  pipe(c, [s, e, h], 17, pal, pal.metal, pal.metalD);
  paint(c, oval(s[0], s[1], 18, 18), pal.iron, pal.ironD, pal, { sh: 6, rim: 2, ink: 3 });
  let a = Math.atan2(h[1] - e[1], h[0] - e[0]); if (P.palm?.[i]) { const [to, k] = P.palm[i]; a += Math.atan2(Math.sin(to - a), Math.cos(to - a)) * k; }
  hand(c, h[0], h[1], a, P.grip, pal);
}
function robot(c, Q, pal) {
  const P = { ...REST, ...Q }, warm = '#ffb052';
  c.save(); c.translate(P.x, P.y); c.scale(P.s, P.s);
  for (const i of [1, 0]) { // legs, far one first
    const [fx, fy, fa] = P.feet[i], h = bodyPoint(P, i ? 30 : -30, -8), an = [fx - 2 * Math.cos(fa) + 28 * Math.sin(fa), fy - 28 * Math.cos(fa)];
    pipe(c, [h, joint(h, an, THIGH, SHIN, -1), an], 21, pal, i ? pal.ironD : pal.iron, pal.ironD);
    boot(c, fx, fy, fa, pal, i);
  }
  c.save(); c.translate(...P.hip); c.rotate(P.lean);
  // neck
  paint(c, round(-26, -196, 60, 30, 8), pal.ironD, pal.ironD, pal, { sh: 0, rim: 2, ink: 3 });
  // body: an old round stove
  const body = P2('M-62 -184 C-86 -170 -100 -124 -97 -84 C-95 -44 -84 -12 -62 2 C-30 12 40 12 68 2 C 90 -12 101 -44 101 -84 C 103 -124 90 -170 68 -184 C 40 -192 -34 -192 -62 -184 Z');
  paint(c, body, pal.metal, pal.metalD, pal, { sh: 26, rim: 4, ink: 4 });
  c.save(); c.clip(body);
  c.strokeStyle = rgba(pal.ink, .6); c.lineWidth = 2.4; c.stroke(P2('M-110 -168 Q 4 -154 116 -168 M-110 -14 Q 4 6 116 -14'));
  c.fillStyle = rgba(pal.ink, .55); for (let i = -3; i <= 3; i++) c.fill(oval(4 + i * 27, -8 - Math.abs(i) * 1.3 + 3, 3, 3));
  c.fillStyle = rgba('#8a4a34', .42); c.fill(P2('M-100 -46 Q-80 -52 -74 -36 Q-70 -20 -84 -8 L-104 -4 Z')); c.fill(P2('M74 -160 q 12 6 16 22 q-14 2 -18 -8 Z'));
  c.strokeStyle = rgba(pal.rim, .3); c.lineWidth = 1.6; c.stroke(P2('M-80 -120 l9 26 M-73 -126 l6 17 M66 -40 l12 -16 M-64 -28 l14 9'));
  c.restore();
  // three battery lamps
  paint(c, round(-37, -169, 94, 24, 12), pal.ironD, pal.ironD, pal, { sh: 0, rim: 1.6, ink: 2.6 });
  P.lamps.forEach((v, i) => { const x = -30 + i * 28; c.fillStyle = blend('#141b2c', '#ffc766', v); c.fill(round(x, -163, 24, 12, 6)); c.strokeStyle = pal.ink; c.lineWidth = 1.6; c.stroke(round(x, -163, 24, 12, 6)); glow(c, x + 12, -157, 46, warm, .6 * v); });
  // the window in the chest: ring, inside, bird, glass door
  const wx = 10, wy = -84, R = 47;
  paint(c, oval(wx, wy, 59, 59), pal.iron, pal.ironD, pal, { sh: 9, rim: 2.4, ink: 3.6 });
  c.save(); c.clip(oval(wx, wy, R, R));
  const g = c.createRadialGradient(wx, wy + 14, 4, wx, wy + 6, R * 1.25), l = clamp(P.light);
  g.addColorStop(0, blend('#1c2438', '#fff0c4', l)); g.addColorStop(.35, blend('#182034', '#ffc05e', l)); g.addColorStop(.75, blend('#121829', '#e0702a', l)); g.addColorStop(1, blend('#0d1220', '#7d3219', l));
  c.fillStyle = g; c.fillRect(wx - 60, wy - 60, 120, 120);
  c.fillStyle = blend('#0b101d', '#8a3a1c', l); c.fill(P2(`M${wx - 60} ${wy + 32} Q ${wx} ${wy + 24} ${wx + 60} ${wy + 32} L${wx + 60} ${wy + 60} L${wx - 60} ${wy + 60} Z`));
  if (!P.inside) { c.strokeStyle = blend('#2c364c', '#fff6da', l); c.lineWidth = 4.5; c.lineCap = 'round'; const e = P2(`M${wx} ${wy - 22} C ${wx + 5} ${wy - 6} ${wx + 17} ${wy} ${wx + 16} ${wy + 14} C ${wx + 15} ${wy + 26} ${wx - 15} ${wy + 26} ${wx - 16} ${wy + 14} C ${wx - 17} ${wy + 4} ${wx - 5} ${wy - 4} ${wx} ${wy - 22} Z`); c.fillStyle = blend('#222b40', '#fff3cf', l); c.fill(e); c.lineWidth = 2.4; c.strokeStyle = blend('#2c364c', '#ffd27a', l); c.stroke(e); }
  else { glow(c, wx, wy, 60, '#ffd890', l * .7); bird(c, { x: wx - 2, y: wy + 33, s: .98, legs: 0, ...P.inside }, l > .4 ? { ...pal, rim: '#fff0c8', ink: '#3a1710' } : pal); }
  c.restore(); inkLine(c, oval(wx, wy, R, R), pal, 3);
  const k = Math.cos(P.door * 2.3); // the door turns on its left side
  c.save(); c.translate(wx - 53, wy); c.scale(Math.abs(k) < .06 ? .06 * Math.sign(k || 1) : k, 1); c.translate(53, 0);
  const ring = new Path2D(); ring.arc(0, 0, 54, 0, TAU); ring.arc(0, 0, 43, 0, TAU, true);
  c.fillStyle = `rgba(190,220,255,${k < 0 ? .22 : .07})`; c.fill(oval(0, 0, 44, 44));
  c.fillStyle = pal.metal; c.fill(ring, 'evenodd'); c.strokeStyle = pal.ink; c.lineWidth = 3; c.stroke(oval(0, 0, 54, 54)); c.lineWidth = 2.4; c.stroke(oval(0, 0, 43, 43));
  c.strokeStyle = rgba(pal.rim, .75); c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, 50, pal.L < 0 ? 2.7 : -1.2, pal.L < 0 ? 4.4 : .4); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 34, 3.6, 4.3); c.stroke();
  paint(c, round(43, -8, 15, 16, 4), pal.ironD, pal.ironD, pal, { sh: 0, rim: 1.4, ink: 2.4 });
  c.restore();
  // head
  c.save(); c.translate(4 + P.hx, -178 + P.hy); c.rotate(P.head);
  paint(c, round(-11, -146, 22, 34, 4), pal.ironD, pal.ironD, pal, { sh: 0, rim: 2, ink: 3 });
  const panel = P2('M-112 -142 L78 -142 L112 -172 L-76 -172 Z');
  paint(c, P2('M-112 -142 L78 -142 L112 -172 L112 -163 L78 -132 L-112 -132 Z'), pal.ironD, pal.ironD, pal, { sh: 0, rim: 1.6, ink: 3.2 });
  paint(c, panel, pal.panel, pal.panelD, pal, { sh: 8, rim: 2.4, ink: 3.2 });
  c.strokeStyle = rgba(pal.cell, .8); c.lineWidth = 1.7; let d = 'M-94 -157 L95 -157 '; for (let i = 1; i < 6; i++) d += `M${-112 + i * 31.6} -142 L${-76 + i * 31.4} -172 `; c.stroke(P2(d));
  if (P.glint >= 0 && P.glint <= 1) { c.save(); c.clip(panel); const x = mix(-150, 150, P.glint), q = c.createLinearGradient(x - 50, 0, x + 50, 20); q.addColorStop(0, 'rgba(255,240,190,0)'); q.addColorStop(.5, 'rgba(255,246,214,.95)'); q.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = q; c.fillRect(-130, -180, 260, 50); c.restore(); }
  for (const x of [-101, 109]) paint(c, round(x - 13, -84, 26, 40, 9), pal.iron, pal.ironD, pal, { sh: 6, rim: 2, ink: 3 });
  const skull = P2('M-94 -66 C-94 -108 -72 -120 -30 -121 L 42 -121 C 86 -120 104 -106 104 -66 C 104 -24 88 -10 46 -9 L-34 -9 C-76 -10 -94 -24 -94 -66 Z');
  paint(c, skull, pal.metal, pal.metalD, pal, { sh: 17, rim: 3.6, ink: 4 });
  c.strokeStyle = rgba(pal.rim, .3); c.lineWidth = 1.6; c.stroke(P2('M-78 -50 l8 18 M-70 -50 l5 11'));
  const visor = round(-56, -100, 146, 74, 34);
  paint(c, visor, '#0d1424', '#080c18', pal, { sh: 7, rim: 0, ink: 3.4 });
  c.save(); c.clip(visor);
  c.fillStyle = 'rgba(160,200,255,.10)'; c.fill(P2('M-40 -110 L6 -110 L-24 -10 L-70 -10 Z'));
  const [lx, ly] = P.look, col = blend('#2a3348', '#ffd890', P.life);
  for (const i of [-1, 1]) {
    const x = 18 + i * 29 + lx * 15, y = -63 + ly * 13, open = P.open;
    c.save(); c.translate(x, y); c.shadowColor = rgba(warm, .9 * P.life); c.shadowBlur = 26 * P.life * P.s * (P.zoom || 1);
    if (P.happy > .5) { c.strokeStyle = col; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(P2(`M-13 ${7} Q 0 ${mix(4, -19, (P.happy - .5) * 2)} 13 7`)); }
    else if (open < .14) { c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(P2('M-12 3 Q 0 7 12 3')); }
    else {
      const w = 12.5 * mix(1.08, 1, clamp(open)), h = 21 * open * (1 - P.happy * .8), e = new Path2D(); e.roundRect(-w, -h, 2 * w, 2 * h, Math.min(w, h));
      const a = P.worry * 17, k = Math.min(1, P.worry), top = -h + 1, lid = new Path2D(); // the outer corner hangs
      if (k > .02) { lid.moveTo(-60, 60); lid.lineTo(-60, top - 60 * (1 - k)); lid.lineTo(-w - 1, top + (i < 0 ? a : -3)); lid.lineTo(w + 1, top + (i < 0 ? -3 : a)); lid.lineTo(60, top - 60 * (1 - k)); lid.lineTo(60, 60); lid.closePath(); }
      c.fillStyle = col; if (k > .02) { const s0 = c.shadowBlur; c.save(); c.clip(lid); c.shadowBlur = s0 * .6; c.fill(e); c.restore(); } else c.fill(e); c.shadowBlur = 0;
      c.fillStyle = rgba('#fffbe8', .9 * P.life); c.fill(oval(-4 + lx * 2, -h * .42 + P.worry * 7, 3.6, Math.min(5, h * .3)));
    }
    c.restore();
  }
  c.restore();
  { const x1 = P.panelX ?? 106; if (x1 > -96) snowCap(c, -108, x1, -150, 46 * P.panelSnow * clamp((x1 + 118) / 150, .35, 1), pal, 5, 3); }
  if (P.onHead) { const o = P.onHead; bird(c, { x: 6, y: -160, s: 1.05, ...o }, pal); }
  c.restore(); // head
  if (P.bodySnow > 0) { snowCap(c, -98, -52, -168, 24 * P.bodySnow, pal, 8); snowCap(c, 60, 104, -166, 20 * P.bodySnow, pal, 9); }
  c.restore(); // body
  arm(c, P, 0, pal); arm(c, P, 1, pal);
  if (P.held) bird(c, P.held, pal);
  // warm light of the chest on everything near it
  const [gx, gy] = chest(P);
  glow(c, gx, gy, 330, warm, .34 * P.light); glow(c, gx, gy, 95, '#ffd58a', .3 * P.light);
  c.restore();
}

// ---------- the forest ----------
function bareTree(seed, dark, rimC, snow, L) {
  return once(`tree${seed}${dark}${L}`, () => {
    const [cv, c] = canvas(1600, 1300), r = rng(seed); c.lineCap = c.lineJoin = 'round'; const caps = [];
    const limb = (x, y, a, len, w, depth) => {
      const n = 12, w1 = w * .42, pts = [[x, y]], turn = (r() - .5) * .5, wob = r() * 6; let ang = a;
      for (let i = 0; i < n; i++) { ang += turn / n + Math.sin(wob + i * 1.1) * .07 - (depth && Math.cos(ang) ? Math.sign(Math.cos(ang)) * .018 : 0); x += Math.cos(ang) * len / n; y += Math.sin(ang) * len / n; pts.push([x, y]); }
      const wide = i => mix(w, w1, i / n) * (depth == 0 ? 1 + .75 * Math.exp(-i * 1.1) : 1) / 2, side = k => pts.map((p, i) => { const q = pts[Math.min(n, i + 1)], o = pts[Math.max(0, i - 1)], d = Math.hypot(q[0] - o[0], q[1] - o[1]); return [p[0] - (q[1] - o[1]) / d * wide(i) * k, p[1] + (q[0] - o[0]) / d * wide(i) * k]; });
      const path = (l, from = 0, to = l.length) => { c.beginPath(); l.slice(from, to).forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); };
      const kids = []; if (depth < 5) { const m = depth == 0 ? 5 : 2 + (r() < .5); for (let k = 0; k < m; k++) { const j = depth == 0 ? Math.min(n, 7 + k + (k > 3)) : Math.round(n * (.4 + .6 * (k + 1) / m)), s = (k + (seed & 1)) % 2 ? 1 : -1; kids.push([...pts[j], ang + s * (.3 + r() * .5), len * (.52 + r() * .22), wide(j) * 2 * (j == n ? .95 : .68), depth + 1]); } }
      kids.forEach(k => limb(...k));
      const a1 = side(1), a2 = side(-1); c.fillStyle = dark; path([...a1, ...a2.reverse()]); c.fill(); if (w < 3) { c.strokeStyle = dark; c.lineWidth = 1.2; path(pts); c.stroke(); } a2.reverse();
      if (w > 7) { const lit = Math.sin(ang) < 0 ? (L < 0 ? a2 : a1) : (L < 0 ? a1 : a2), in_ = lit.map((p, i) => [mix(p[0], pts[i][0], .22), mix(p[1], pts[i][1], .22)]); c.strokeStyle = rgba(rimC, .62); c.lineWidth = Math.min(3.4, w * .07 + 1); path(in_, 0, n); c.stroke(); }
      if (depth == 0) for (let j = 0; j < 90; j++) { const i = Math.floor(r() * n), u = (r() - .5) * 1.5, q = pts[i], e = pts[i + 1]; c.strokeStyle = rgba(rimC, .05 + .13 * r()); c.lineWidth = 1 + r(); c.beginPath(); c.moveTo(q[0] + u * wide(i), q[1]); c.lineTo(e[0] + u * wide(i + 1), e[1]); c.stroke(); }
      if (depth && w > 6 && Math.abs(Math.cos(a)) > .3) { const up = a1[5][1] < a2[5][1] ? a1 : a2; caps.push([up, w]); }
    };
    limb(800, 1192, -Math.PI / 2 + (r() - .5) * .1, 640, 78, 0);
    for (const [up, w] of caps) { c.strokeStyle = snow; c.lineWidth = Math.max(2, w * .24); c.beginPath(); up.slice(2, 10).forEach((p, i) => i ? c.lineTo(p[0], p[1] - w * .04) : c.moveTo(p[0], p[1] - w * .04)); c.stroke(); }
    return cv;
  });
}
function pineRow(seed, color, tip, snowA, hMin, hMax) { // a strip of forest that repeats after 2400
  return once(`row${seed}${color}`, () => {
    const [cv, c] = canvas(2400, 560), r = rng(seed);
    const pine = (x, h, col) => {
      const w = h * .2, n = 8; for (const ox of [-2400, 0, 2400]) {
        c.fillStyle = col; c.beginPath(); c.moveTo(x + ox, 540 - h); const R = rng(Math.round(x * 7 + h));
        const L = [], Q = []; for (let i = 1; i <= n; i++) { const y = 540 - h + h * i / n, ww = w * (.2 + .85 * i / n) * (.85 + .3 * R()); Q.push([x + ox + ww, y + 6], [x + ox + ww * .45, y - h * .012]); L.push([x + ox - ww * (.85 + .3 * R()), y + 6], [x + ox - ww * .45, y - h * .012]); }
        Q.forEach(p => c.lineTo(...p)); L.reverse().forEach(p => c.lineTo(...p)); c.closePath(); c.fill();
        if (snowA) { c.fillStyle = rgba(tip, snowA); for (let i = 6; i < L.length; i += 2) { const [ax, ay] = L[i + 1] || L[i]; c.beginPath(); c.moveTo(ax - 1, ay); c.lineTo(mix(ax, x + ox, .75), ay - h * .055); c.lineTo(mix(ax, x + ox, .5), ay + 1); c.fill(); } }
      } };
    for (let i = 0; i < 74; i++) pine((i * 32.5 + r() * 30) % 2400, mix(hMin, hMax, r() ** 1.6), color);
    c.fillStyle = color; c.fillRect(0, 520, 2400, 40);
    return cv;
  });
}
const mist = color => once('mist' + color, () => { const [cv, c] = canvas(1200, 300), r = rng(3); c.filter = 'blur(26px)'; for (let i = 0; i < 26; i++) { c.fillStyle = rgba(color, .06 + .12 * r()); c.beginPath(); c.ellipse(150 + r() * 900, 150 + (r() - .5) * 110, 90 + r() * 170, 16 + r() * 34, 0, 0, TAU); c.fill(); } return cv; });
const TIME = {
  night: { pal: NIGHT, sky: ['#070b1c', '#0e1a3c', '#234275', '#5f86ba'], rows: ['#35527f', '#22395f', '#142444'], tip: '#a9c4e8', ground: ['#a8c0e2', '#7f9ccb', '#4a659c', '#2b3f70'], tree: '#0b1122', treeRim: '#9fc0ea', treeSnow: '#b9cdea', mist: '#a9c4ea', shadow: '#1d2f5e', line: '#24386a', flake: '#eaf3ff' },
  dawn: { pal: DAWN, sky: ['#3f5f9a', '#8f93bf', '#f2a98e', '#ffcf8c'], rows: ['#c79aa0', '#8f7b98', '#545a80'], tip: '#ffe4c4', ground: ['#ffe6d2', '#f3dcd2', '#c3c6e4', '#8d9fce'], tree: '#2b2a42', treeRim: '#ffd59a', treeSnow: '#fff0dc', mist: '#ffe2bf', shadow: '#6478b4', line: '#7385bb', flake: '#fffaf0' },
};
const BASE = -180; // height of the camera for which all layers line up
function layerPoint(cam, d, x, y) { const z = 1 + (cam.z - 1) * d; return [W / 2 + z * (x - cam.x * d), H / 2 + z * (y - BASE - (cam.y - BASE) * d), z]; }
function world(c, cam) { const [x, y, z] = layerPoint(cam, 1, 0, 0); c.setTransform(z, 0, 0, z, x, y); }
const reset = c => c.setTransform(1, 0, 0, 1, 0, 0);
const HORIZON = -150;

/** Everything behind the figures. o: time, t (seconds), storm 0..1, sun 0..1 (how high) */
function backdrop(c, cam, o) {
  const T = TIME[o.time], t = o.t, storm = o.storm || 0; reset(c);
  const hy = layerPoint(cam, .1, 0, HORIZON)[1];
  let g = c.createLinearGradient(0, Math.min(-80, hy - 900), 0, hy); T.sky.forEach((k, i) => g.addColorStop([0, .35, .78, 1][i], blend(k, '#1b2a4c', storm * .55))); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (o.time == 'night') {
    const r = rng(11); for (let i = 0; i < 230; i++) { const [x, y] = layerPoint(cam, .02, r() * 2100 - 1050, -170 - r() * 760), a = (.2 + .75 * r()) * (.75 + .25 * Math.sin(t * (1 + r() * 2) + i)) * (1 - storm); c.fillStyle = `rgba(225,238,255,${a})`; const q = .8 + 1.7 * r() ** 4; c.fillRect(x, y, q * 1.5, q * 1.5); }
    const [mx, my, mz] = layerPoint(cam, .06, o.moon?.[0] ?? -420, o.moon?.[1] ?? -500), R = 108 * mz, a = 1 - storm * .8;
    glow(c, mx, my, R * 5.2, '#7fb0f0', .42 * a); c.globalAlpha = a;
    c.fillStyle = '#eaf3fd'; c.fill(oval(mx, my, R, R)); c.save(); c.clip(oval(mx, my, R, R)); c.fillStyle = 'rgba(150,185,220,.42)';
    for (const [x, y, p, q] of [[-.35, -.3, .32, .24], [.12, -.45, .24, .15], [-.42, .22, .24, .3], [.3, .05, .18, .13], [.05, .5, .3, .13], [.52, -.3, .12, .16]]) c.fill(oval(mx + x * R, my + y * R, p * R, q * R, x)); c.restore(); c.globalAlpha = 1;
  } else {
    const [sx, sy] = layerPoint(cam, .06, o.sunX ?? 560, mix(-90, -300, o.sun ?? 1)); glow(c, sx, sy, 1050, '#ff7a3a', .42); glow(c, sx, sy, 330, '#ffb060', .55); c.fillStyle = '#fff6d8'; c.fill(oval(sx, sy, 66, 66));
  }
  const m = mist(T.mist), strip = (d, y, im, s, a = 1) => { const [x0, y0, z] = layerPoint(cam, d, 0, y), w = im.width * s * z; c.globalAlpha = a; for (let x = ((x0 % w) + w) % w - w; x < W; x += w) c.drawImage(im, x, y0 - im.height * s * z, w + 1, im.height * s * z); c.globalAlpha = 1; };
  const fog = (d, y, a, v, s = 1.3) => { const [x0, y0, z] = layerPoint(cam, d, t * v, y), w = 1200 * s * z; c.globalAlpha = a; for (let x = ((x0 % w) + w) % w - w; x < W; x += w * .72) c.drawImage(m, x, y0 - 150 * s * z, w, 300 * s * z); c.globalAlpha = 1; };
  fog(.05, -330, .5, 5, 1.9);
  strip(.12, HORIZON + 14, pineRow(1, T.rows[0], T.tip, 0, 80, 190), .8); fog(.15, HORIZON - 40, .8 + storm * .2, 9);
  strip(.24, HORIZON + 20, pineRow(2, T.rows[1], T.tip, .12, 110, 290), .9); fog(.26, HORIZON - 25, .75 + storm * .25, -7);
  strip(.4, HORIZON + 26, pineRow(3, T.rows[2], T.tip, .22, 120, 400), 1); 
  // snow field
  const gy = layerPoint(cam, .45, 0, HORIZON + 8)[1], bot = Math.max(H, gy + 100);
  g = c.createLinearGradient(0, gy, 0, gy + Math.max(420, 640 * cam.z)); T.ground.forEach((k, i) => g.addColorStop([0, .16, .55, 1][i], blend(k, '#6f8cc0', storm * .4)));
  const [ox] = layerPoint(cam, .45, 0, 0); c.fillStyle = g; c.beginPath(); c.moveTo(0, bot); for (let x = 0; x <= W; x += 30) c.lineTo(x, gy + 7 * Math.sin((x - ox) * .004) + 4 * Math.sin((x - ox) * .011 + 1)); c.lineTo(W, bot); c.fill();
  fog(.45, HORIZON + 6, .7 + storm * .3, 11, 1.2);
  if (o.time == 'dawn') { const [sx] = layerPoint(cam, .06, o.sunX ?? 560, 0); c.save(); c.translate(sx, gy + 30); c.scale(1, .32); glow(c, 0, 0, 900, '#ff7a48', .15); c.restore(); }
  // drifts and pen strokes, nearer = larger
  for (let k = 0; k < 5; k++) { const d = .6 + k * .13, y = [-128, -92, -40, 60, 190][k]; const [x0, y0, z] = layerPoint(cam, d, 0, y), r = rng(40 + k); c.strokeStyle = rgba(T.line, .34); c.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const wx = r() * 2600, w = 60 + r() * 190, yy = (r() - .5) * 34 * (k + 1) * .5, per = 2600 * z, X = ((x0 + wx * z) % per + per) % per - 260; c.lineWidth = (.9 + k * .35) * z; c.beginPath(); c.moveTo(X, y0 + yy * z); c.quadraticCurveTo(X + w * z * .4, y0 + (yy - 6 - 3 * k) * z, X + w * z, y0 + (yy + 1) * z); c.stroke(); } }
}
function tree(c, cam, o, seed, x, y, h, d = 1, flip = 1) { // a bare tree standing on the snow
  const T = TIME[o.time], [X, Y, z] = layerPoint(cam, d, x, y), im = bareTree(seed, T.tree, T.treeRim, T.treeSnow, T.pal.L * flip), k = h * z / 1190; if (X + 800 * k < 0 || X - 800 * k > W) return;
  const s = T.pal.L; c.save(); c.translate(X, Y); { const q = c.createLinearGradient(0, 0, -s * 760 * k, 0); q.addColorStop(0, rgba(T.shadow, .42)); q.addColorStop(1, rgba(T.shadow, 0)); c.fillStyle = q; c.filter = `blur(${4 * k}px)`; } c.fill(P2(`M${-52 * k} 0 L${52 * k} 0 Q ${-s * 400 * k} ${70 * k} ${(-s * 760 + 16) * k} ${176 * k} L${(-s * 760 - 16) * k} ${180 * k} Q ${-s * 440 * k} ${104 * k} ${-52 * k} 0 Z`)); c.filter = 'none';
  c.scale(flip, 1); c.drawImage(im, -800 * k, -1190 * k, 1600 * k, 1300 * k); c.restore();
  c.save(); c.translate(X, Y); c.scale(k, k); drift(c, o, 'M-140 26 Q-96 0 -56 -12 Q-20 -36 10 -14 Q 60 -32 84 -4 Q 116 4 152 26 Q 0 44 -140 26 Z', -30, 30); c.restore();
}
function shadow(c, o, x, y, w, len, a = .42) { // soft shadow on the snow, falls away from the light
  const T = TIME[o.time], s = -T.pal.L; c.save(); c.filter = `blur(${5 * (c.getTransform().a || 1)}px)`; c.fillStyle = rgba(T.shadow, a);
  c.fill(P2(`M${x - w} ${y - 3} Q ${x} ${y - 14} ${x + w} ${y - 3} Q ${x + s * len * .6 + w * .9} ${y + len * .16} ${x + s * len + w * .5} ${y + len * .3} Q ${x + s * len} ${y + len * .35} ${x + s * len - w * .5} ${y + len * .3} Q ${x + s * len * .45 - w} ${y + len * .16} ${x - w} ${y - 3} Z`));
  c.fill(oval(x, y + 2, w * 1.05, 9)); c.restore();
}
function pool(c, x, y, r, a) { c.save(); c.translate(x, y); c.scale(1, .3); glow(c, 0, 0, r, '#ff9c40', a); c.restore(); }
function footprint(c, o, x, y) { const T = TIME[o.time]; c.fillStyle = rgba(T.shadow, .5); c.fill(oval(x + 8, y + 5, 29, 6.5)); c.strokeStyle = rgba(T.pal.snow, .8); c.lineWidth = 2; c.beginPath(); c.ellipse(x + 8, y + 7.5, 30, 6.5, 0, .3, 2.8); c.stroke(); }
function drift(c, o, d, y0 = -20, y1 = 30, body = .95) { // snow lying on snow: ink only on top, the bottom melts into the ground
  const T = TIME[o.time], p = P2(d), g = c.createLinearGradient(0, y0, 0, y1), k = c.createLinearGradient(0, y0, 0, y1), top = blend(T.ground[0], T.pal.snow, .45);
  g.addColorStop(0, rgba(top, body)); g.addColorStop(.5, rgba(T.ground[1], body * .85)); g.addColorStop(1, rgba(T.ground[1], 0)); k.addColorStop(0, rgba(T.line, .95)); k.addColorStop(.45, rgba(T.line, .5)); k.addColorStop(.72, rgba(T.line, 0));
  c.fillStyle = g; c.fill(p); c.strokeStyle = k; c.lineWidth = 2.3; c.lineCap = c.lineJoin = 'round'; c.stroke(p);
}

/** Falling snow. Every flake is a function of time, so any frame can be drawn alone. */
function snow(c, cam, o, n, size, speed, wind, d, a, seed) {
  reset(c); const r = rng(seed), T = TIME[o.time], t = o.t + 50; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const p = r(), q = r(), s = size * (.5 + r()), v = speed * (.75 + .5 * r()), w = wind * (.8 + .4 * r()), ph = r() * 6.3, per = W + 240, ph2 = H + 160;
    const x = (((p * per + w * t + 26 * d * Math.sin(t * 1.3 + ph) - cam.x * d * cam.z) % per) + per) % per - 120, y = (((q * ph2 + v * t - cam.y * d * .6) % ph2) + ph2) % ph2 - 80;
    c.globalAlpha = a * (.55 + .45 * r());
    if (Math.abs(wind) > 500) { c.strokeStyle = T.flake; c.lineWidth = s * 1.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x - w * .03, y - v * .03); c.stroke(); }
    else { c.fillStyle = T.flake; c.fill(oval(x, y, s, s)); }
  } c.globalAlpha = 1;
}
const noise = () => once('noise', () => [0, 1, 2, 3].map(k => { const [cv, c] = canvas(1920, 1080), im = c.createImageData(1920, 1080), r = rng(90 + k); for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); return cv; }));
const paper = () => once('paper', () => { const [cv, c] = canvas(W, H), r = rng(77); c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { const x = r() * W, y = r() * H, l = 40 + r() * 190, v = r() < .5 ? 0 : 255; c.strokeStyle = `rgba(${v},${v},${v},${.02 + r() * .05})`; c.lineWidth = 2 + r() * 13; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + (r() - .5) * 14, x + l, y + (r() - .5) * 12); c.stroke(); } return cv; });
function finish(c, f, o = {}) { // brush texture, dark corners, grain
  reset(c); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = .6; c.drawImage(paper(), 0, 0); c.globalAlpha = .09; c.imageSmoothingEnabled = true; c.drawImage(noise()[(f >> 1) % 4], 0, 0, W, H);
  c.globalCompositeOperation = 'multiply'; c.globalAlpha = 1; const g = c.createRadialGradient(W / 2, H * .52, H * .45, W / 2, H * .52, H * 1.12), v = blend('#1a2448', '#8f86b0', o.day ?? (o.time == 'dawn' ? 1 : 0)); g.addColorStop(0, '#ffffff'); g.addColorStop(1, v); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'source-over';
}

const [HOLD, HOLDc] = canvas(W, H);
function soften(c, px) { reset(c); HOLDc.clearRect(0, 0, W, H); HOLDc.drawImage(c.canvas, 0, 0); c.filter = `blur(${px}px)`; c.drawImage(HOLD, -px, -px, W + 2 * px, H + 2 * px); c.filter = 'none'; } // out of focus behind a close-up
function clumps(c, o, x, y, q, n, seed, wide = 60, fall = 260, vx = 0) { // lumps of snow that drop and break; q = seconds since the push
  if (q <= 0 || q > 1.3) return; const r = rng(seed), T = TIME[o.time];
  for (let i = 0; i < n; i++) { const a = (r() - .5) * 2, b = r(), z = 3 + 11 * r() ** 2, px = x + a * wide + (vx + a * 40) * q, py = Math.min(y + fall, y - 50 * b * q * 2 + 620 * q * q); if (py >= y + fall) continue; c.save(); c.translate(px, py); c.rotate(q * 5 * a); paint(c, P2(`M${-z} 0 Q${-z} ${-z} 0 ${-z * .9} Q${z * 1.1} ${-z * .7} ${z} ${z * .2} Q${z * .5} ${z} ${-z * .3} ${z * .8} Z`), T.pal.snow, T.pal.snowD, T.pal, { sh: z * .4, rim: 0, ink: z > 6 ? 1.8 : 1 }); c.restore(); }
}
