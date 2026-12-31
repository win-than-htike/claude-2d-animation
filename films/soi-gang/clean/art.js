// art.js: the soi gang as a clean 2D cartoon. Thin even line, flat bright colour, simple shapes, human hands and human mouths.
// Every character stands on (0, 0) = middle of the body at table height, up is minus. Drawn turned to the right; flip = -1 turns it left.
let c = document.getElementById('c').getContext('2d'); const INK = '#17120f', TAU = Math.PI * 2; let LW = 4.6, K = 1; // K thins the line when something small is seen from near
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const paths = new Map(), P2 = d => { let p = paths.get(d); if (!p) { if (paths.size > 5000) paths.clear(); paths.set(d, p = new Path2D(d)); } return p; };
const line = (d, w = LW * .8, col = INK) => { c.strokeStyle = col; c.lineWidth = w * K; c.lineCap = c.lineJoin = 'round'; c.stroke(P2(d)); };
const shape = (d, fill, w = LW, inside) => { const p = P2(d); c.fillStyle = fill; c.fill(p); if (inside) { c.save(); c.clip(p); inside(); c.restore(); } if (w) line(d, w); };
const oval = (x, y, a, b = a, r = 0, fill = INK, w = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (w) { c.strokeStyle = INK; c.lineWidth = w * K; c.stroke(); } };
const group = (x, y, fn, r = 0, sx = 1, sy = sx) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(sx, sy); fn(); c.restore(); };
const turnAt = (x, y, r, fn, dx = 0, dy = 0) => { c.save(); c.translate(x + dx, y + dy); c.rotate(r); c.translate(-x, -y); fn(); c.restore(); };
const sweat = (x, y, s = 1) => line(`M${x - 5 * s} ${y - 9 * s} C ${x - 9 * s} ${y + 12 * s} ${x + 9 * s} ${y + 12 * s} ${x + 5 * s} ${y - 9 * s}`, 3.2);
function eye(x, y, a, b, o = {}) { // look [x, y], lid 0..1 (how much is covered), blink, skin, pupil size
  const { look = [0, 0], lid = 0, blink = 0, skin = '#fff', p = .34, white = '#fff', tilt = 0 } = o;
  if (blink) return line(`M${x - a} ${y + b * .15} Q ${x} ${y + b * .75} ${x + a} ${y + b * .15}`, LW);
  oval(x, y, a, b, 0, white, LW * .85); oval(x + look[0] * a * (1 - p) * .9, y + look[1] * b * (1 - p) * .9, b * p, b * p);
  if (lid) { c.save(); c.beginPath(); c.ellipse(x, y, a + 1, b + 1, 0, 0, TAU); c.clip(); const ly = y - b + 2 * b * lid; c.fillStyle = skin; c.beginPath(); c.moveTo(x - a * 2, y - b * 2); c.lineTo(x + a * 2, y - b * 2); c.lineTo(x + a * 2, ly + tilt * a); c.lineTo(x - a * 2, ly - tilt * a); c.fill(); c.restore(); line(`M${x - a - 3} ${ly - tilt * a * .5} L ${x + a + 3} ${ly + tilt * a * .5}`, LW); }
}
/** A human mouth: lips, gums, one tooth at a time, tongue. open 0..1, round 0..1 (o, u), smile -1..1 */
function mouth(x, y, W, o = {}) {
  const { open = 0, round = 0, smile = 0, lip = '#d98c86', grin = 0 } = o; const w = W * (1 - .42 * round), k = -smile * W * .28; c.save(); c.translate(x, y);
  if (open < .07 && !grin) { shape(`M${-w} ${k} C ${-w * .6} -9 ${-w * .25} -15 0 -9 C ${w * .25} -15 ${w * .6} -9 ${w} ${k} C ${w * .55} 15 ${-w * .55} 15 ${-w} ${k} Z`, lip, 3.4); line(`M${-w - 5} ${k} Q ${-w * .4} 3 0 1 Q ${w * .4} 3 ${w + 5} ${k}`, 4.2); c.restore(); return; }
  const h = grin ? W * .5 : 12 + W * 1.12 * open, t = -h * .32, b = h * .72, out = (e, f) => `M${-w - e} ${k} C ${-w * .72 - e * .4} ${t - f} ${-w * .3} ${t - f * 1.5} 0 ${t - f * .8} C ${w * .3} ${t - f * 1.5} ${w * .72 + e * .4} ${t - f} ${w + e} ${k} C ${w + e * .4} ${b * .75 + f} ${w * .5} ${b + f} 0 ${b + f} C ${-w * .5} ${b + f} ${-w - e * .4} ${b * .75 + f} ${-w - e} ${k} Z`;
  shape(out(9, 8), lip, 4); shape(out(0, 0), '#5a0e1a', 3.6, () => {
    if (!grin) oval(0, b, w * .62, h * .3, 0, '#e2606a', 3.4); const n = 6, tw = w * 1.7 / n, th = grin ? h * .46 : Math.min(W * .34, 8 + h * .24);
    for (let i = 0; i < n; i++) { const q = (i + .5) / n * 2 - 1, X = q * w * .86, Y = t + Math.abs(q) ** 2 * (k - t) * .8, H = th * (Math.abs(q) < .4 ? 1.12 : i == 1 || i == n - 2 ? 1.05 : .8); shape(`M${X - tw / 2} ${Y - 14} L ${X + tw / 2} ${Y - 14} L ${X + tw * .44} ${Y + H - 4} Q ${X} ${Y + H + 5} ${X - tw * .44} ${Y + H - 4} Z`, '#fffbe9', 3); }
    if (open > .5 || grin) for (let i = 0; i < n - 1; i++) { const q = (i + .5) / (n - 1) * 2 - 1, X = q * w * .62, Y = b - Math.abs(q) ** 2 * (b - k) * .45, H = grin ? h * .4 : th * .6; shape(`M${X - tw * .4} ${Y + 14} L ${X + tw * .4} ${Y + 14} L ${X + tw * .36} ${Y - H + 3} Q ${X} ${Y - H - 3} ${X - tw * .36} ${Y - H + 3} Z`, '#fffbe9', 3); }
  }); c.restore();
}
/** Hand with fingers. The thick dark pass goes first, then the colour, so arm and hand are one form */
const HANDS = { open: [[-.62, 1.5], [-.2, 1.75], [.2, 1.72], [.6, 1.45]], point: [], fist: [], flat: [[-.3, 1.15], [0, 1.25], [.3, 1.12]], pinch: [[-.5, 1.1], [-.15, 1.2]] };
function hand(kind, s, pass, col, thumb = 1) { const fw = s * .5, F = HANDS[kind] || [];
  const all = e => { c.lineCap = 'round'; c.strokeStyle = e ? INK : col; c.fillStyle = c.strokeStyle; for (const [a, l] of F) { c.lineWidth = fw + e * 2; c.beginPath(); c.moveTo(Math.cos(a) * s * .5, Math.sin(a) * s * .6); c.lineTo(Math.cos(a) * s * l, Math.sin(a) * s * l); c.stroke(); } c.beginPath(); c.ellipse(s * .35, 0, s * .86 + e, s * .78 + e, 0, 0, TAU); c.fill(); if (kind == 'point') { c.lineWidth = fw * 1.08 + e * 2; c.beginPath(); c.moveTo(s * .4, -thumb * s * .5); c.lineTo(s * 2.15, -thumb * s * .62); c.stroke(); c.beginPath(); c.moveTo(s * .1, -thumb * s * .5); c.lineTo(s * .35, -thumb * s * 1.3); c.stroke(); } if (kind == 'open' || kind == 'flat') { c.lineWidth = fw + e * 2; c.beginPath(); c.moveTo(s * .2, -thumb * s * .4); c.lineTo(s * .75, -thumb * s * 1.25); c.stroke(); } };
  if (pass) return all(LW * K); all(0); c.save(); c.scale(s / 40, s / 40);
  if (kind == 'point') { c.scale(1, thumb); line('M30 -6 q 22 -2 21 8 q -1 8 -20 6 M27 10 q 20 -1 18 8 q -2 8 -17 5', 4); } else if (kind == 'fist') { line('M26 -24 q 24 0 22 12 q 0 8 -20 7 M28 -4 q 22 -1 21 9 q -1 8 -20 6 M26 13 q 19 0 17 9 q -2 7 -16 5', 4); line(`M2 ${-26 * thumb} q 20 ${8 * thumb} 26 ${24 * thumb}`, 4); } else if (kind == 'open') line('M10 14 q 10 -14 26 -12 M12 -4 q 12 2 18 -12', 3.4); else if (kind == 'flat') line('M42 -9 l 16 -3 M42 9 l 16 3', 3.6); c.restore(); }
function arm(S, H, o) { // S shoulder, H hand, l length of each half, w thickness, bend -1/1, kind, ang, hold(): thing in the hand
  const { l, w, kind = 'fist', col, hold, thumb = 1, s = w * .5 } = o; let dx = H[0] - S[0], dy = H[1] - S[1], D = Math.hypot(dx, dy) || 1, r = Math.min(D / 2, l * .995), h = Math.sqrt(Math.max(0, l * l - r * r)), side = Math.sign(S[0]) || 1, cand = [1, -1].map(b => [S[0] + dx / 2 - dy / D * h * b, S[1] + dy / 2 + dx / D * h * b]).sort((a, b) => (b[0] * side + b[1] * .45) - (a[0] * side + a[1] * .45)), E = cand[o.bend ? 1 : 0], ang = o.ang ?? Math.atan2(H[1] - E[1], H[0] - E[0]);
  const path = k => { const a = [mix(S[0], E[0], k), mix(S[1], E[1], k)], p = [mix(S[0], E[0], .62), mix(S[1], E[1], .62)], q = [mix(E[0], H[0], .38), mix(E[1], H[1], .38)]; c.beginPath(); c.moveTo(...a); c.lineTo(...p); c.quadraticCurveTo(...E, ...q); c.lineTo(...H); };
  const at = f => { c.save(); c.translate(...H); c.rotate(ang); f(); c.restore(); }; if (hold) at(hold);
  c.lineJoin = 'round'; c.lineCap = 'butt'; c.strokeStyle = INK; c.lineWidth = w + LW * 2 * K; path(.2); c.stroke(); at(() => hand(kind, s, 1, col, thumb)); c.lineCap = 'round'; c.strokeStyle = o.sleeve || col; c.lineWidth = w; path(.04); if (o.sleeve) { c.strokeStyle = col; } c.stroke(); at(() => hand(kind, s, 0, col, thumb));
}
let LATE = []; const late = fn => LATE.push([c.getTransform(), fn]), flush = () => { for (const [m, fn] of LATE) { c.save(); c.setTransform(m); fn(); c.restore(); } LATE = []; };
const shade = (d, a) => { if (a <= 0) return; const p = P2(d), g = c.createLinearGradient(0, -680, 0, -330); g.addColorStop(0, `rgba(20,14,60,${.82 * a})`); g.addColorStop(.55, `rgba(20,14,60,${.5 * a})`); g.addColorStop(1, 'rgba(20,14,60,0)'); c.fillStyle = g; c.fill(p); };

// ---------- พี่ทอง: water monitor, motorcycle taxi rider ----------
const V = '#ff6a1f', G1 = '#7c8a4e', G2 = '#d8d79a';
function thong(o = {}) { const { open = 0, round = 0, look = [0, 0], lid = .5, blink = 0, head = 0, hx = 0, hy = 0, tongue = 0, dark = 0, squeeze = 0, brow = 0, L = [150, -128, 'flat'], R = [-120, -112, 'flat'], top, flip = 1, breath = 0, sweaty = 0, hold } = o; c.save(); c.scale(flip, 1 + breath * .008);
  shape('M-236 90 C -262 -120 -232 -268 -92 -318 L 92 -318 C 232 -268 262 -120 236 90 Z', G1); shape('M-62 -318 C -70 -170 -60 -40 -52 90 L 78 90 C 86 -40 88 -190 78 -318 Z', G2, 0); line('M-54 -196 q 64 20 136 0 M-56 -126 q 64 20 138 0 M-55 -56 q 64 20 136 0', 3.4);
  shape('M-92 -322 C -140 -306 -166 -262 -162 -170 L -190 90 L -44 90 C -40 -60 -36 -190 -66 -330 Z', V); shape('M92 -322 C 140 -306 166 -262 162 -170 L 190 90 L 70 90 C 74 -60 84 -190 74 -330 Z', V); line('M-176 -30 L -56 -30 M84 -30 L 176 -30', 3.4);
  group(118, -204, () => { shape('M-36 -25 L 36 -25 L 36 25 L -36 25 Z', '#fff', 4); c.fillStyle = INK; c.font = '40px Itim'; c.textAlign = 'center'; c.fillText('๑๓', 0, 13); }, .05, flip, 1);
  turnAt(0, -330, head, () => { const H = 'M-76 -300 C -84 -400 -122 -470 -104 -552 C -82 -634 36 -652 96 -612 C 130 -588 196 -588 246 -552 C 288 -520 284 -452 236 -432 C 180 -412 116 -424 92 -392 C 80 -368 82 -334 86 -300 C 40 -282 -34 -282 -76 -300 Z';
    shape(H, G1, LW, () => { shape('M-14 -280 C -4 -350 20 -400 70 -426 C 130 -452 220 -430 300 -440 L 300 -280 Z', G2, 0); for (const [x, y, a] of [[-78, -480, 13], [-92, -530, 9], [-54, -430, 11], [-62, -372, 9], [-40, -500, 8], [40, -622, 11], [-6, -626, 8], [160, -574, 8], [196, -566, 6]]) oval(x, y, a, a * .8, 0, '#e8c94a'); }); line('M-44 -346 q 50 22 124 8 M-46 -320 q 60 20 130 4', 3.4);
    oval(226, -530, 6, 9, .5); oval(262, -520, 4, 8, .3);
    const e = { look, lid, blink, skin: G1, p: .36, white: '#fff8dc' }; if (squeeze) { line('M-4 -566 L 38 -546 L -2 -526 M134 -572 L 98 -552 L 132 -532', 6.5); } else { eye(100, -556, 25, 27, e); eye(18, -548, 32, 31, e); if (!blink) line('M-6 -508 q 24 14 50 2 M4 -496 q 18 8 32 0 M88 -520 q 14 8 28 0', 3); }
    line(`M-22 ${-594 - brow * 12} q 34 -10 68 ${4 + brow * 4} M84 ${-600 - brow * 12} q 22 -8 44 4`, 7); line('M62 -580 q -5 14 0 26', 3.4);
    if (open < .07) { line('M270 -482 C 226 -462 150 -462 96 -480 Q 84 -486 80 -498', LW); line('M176 -446 q 24 6 44 -2', 3.4); } else { line('M100 -500 Q 84 -484 92 -462', 3.6); mouth(182, -478, 56, { open: open * .8, round, lip: '#9aa765' }); }
    if (tongue > .03) { const X = 262 + 120 * tongue, w = 14 * Math.sin(tongue * 9), d = `M262 -474 Q ${mix(262, X, .5)} ${-474 + w} ${X} -476 M${X} -476 l 26 -14 M${X} -476 l 28 10`; line(d, 12); line(d, 5, '#e2606a'); }
    if (sweaty) { sweat(-20, -450); sweat(-70, -575, .9); } shade(H, dark); if (top) { c.save(); c.translate(-4, -624); top(); c.restore(); } }, hx, hy);
  const A = { l: 158, w: 74, col: G1 }; late(() => { arm([-206, -214], R, { ...A, bend: R[4], kind: R[2], ang: R[3] }); arm([206, -214], L, { ...A, bend: L[4], kind: L[2], ang: L[3], hold }); }); c.restore(); }

// ---------- เผือก: white buffalo, nosy neighbour ----------
const B1 = '#f7d9cd', B2 = '#ee9f9f', HORN = '#5c5560';
function phueak(o = {}) { const { open = 0, round = 0, smile = 0, look = [0, 0], lid = 0, blink = 0, head = 0, hx = 0, hy = 0, dark = 0, brow = 0, angry = 0, big = 0, L = [120, -110, 'flat'], R = [-150, -100, 'flat'], flip = 1, breath = 0, ears = 0, sweaty = 0, zoom = 1 } = o; c.save(); c.scale(flip, 1 + breath * .008);
  shape('M-282 90 C -312 -130 -272 -282 -112 -338 L 112 -338 C 272 -282 312 -130 282 90 Z', B1); line('M-150 -150 Q -70 -112 -6 -146 Q 70 -112 150 -152', 4); oval(-82, -160, 9, 7, 0, B2, 3); oval(92, -160, 9, 7, 0, B2, 3);
  const cloth = d => shape(d, '#fff', LW, () => { c.globalAlpha = .82; for (let i = -9; i < 10; i++) { c.fillStyle = '#d81e3a'; c.fillRect(i * 34, -420, 17, 560); } for (let i = -14; i < 5; i++) { c.fillStyle = '#d81e3a'; c.globalAlpha = .55; c.fillRect(-340, i * 34, 680, 17); } });
  cloth('M96 -330 C 150 -322 190 -300 206 -270 C 214 -160 196 -60 206 30 L 112 34 C 104 -70 116 -170 82 -262 Z');
  turnAt(0, -330, head, () => { c.save(); c.translate(0, -330); c.scale(zoom, zoom); c.translate(0, 330); const H = 'M-112 -330 C -148 -420 -142 -560 -104 -616 C -58 -672 66 -676 104 -612 C 124 -572 134 -540 176 -508 C 246 -476 262 -388 214 -336 C 174 -294 70 -290 20 -296 C -40 -298 -92 -300 -112 -330 Z';
    shape('M-88 -606 C -190 -588 -286 -634 -306 -752 C -336 -690 -332 -596 -262 -546 C -206 -508 -140 -512 -104 -534 Z', HORN); shape('M92 -616 C 176 -606 250 -650 262 -752 C 296 -696 292 -612 232 -566 C 190 -536 140 -540 116 -556 Z', HORN); line('M-298 -650 q 24 0 36 -14 M-268 -590 q 24 -6 32 -26 M-214 -546 q 16 -16 14 -40 M-158 -530 q 8 -20 0 -52 M270 -648 q -20 0 -30 -12 M236 -592 q -18 -8 -22 -28 M186 -560 q -10 -18 -4 -42', 3.6);
    turnAt(-112, -500, ears, () => { shape('M-100 -520 C -170 -540 -236 -506 -254 -440 C -196 -420 -130 -436 -104 -474 Z', B1); shape('M-120 -502 C -168 -510 -206 -490 -224 -456 C -184 -450 -144 -462 -120 -482 Z', B2, 0); });
    shape(H, B1, LW, () => shape('M20 -280 C 0 -360 40 -452 120 -474 C 200 -492 280 -440 280 -360 L 260 -270 Z', B2, 0)); line('M52 -434 C 82 -466 116 -478 152 -480', 3.6);
    shape('M-46 -640 C -60 -690 -20 -704 -8 -676 C 0 -716 44 -712 44 -672 C 62 -694 90 -674 74 -636 C 56 -604 40 -610 24 -580 C 10 -606 -30 -604 -46 -640 Z', '#fff3cf', 4.4);
    oval(134, -436, 15, 10, -.5); oval(212, -430, 11, 10, .5); const e = { look, lid, blink, skin: B1, p: big ? .2 : .34, tilt: angry * .5 }; eye(88, -548, 24 + big * 5, 25 + big * 9, { ...e, tilt: -angry * .5 }); eye(6, -544, 30 + big * 6, 27 + big * 10, e);
    line(`M-34 ${-586 - brow * 16 - angry * 6} Q 4 ${-606 - brow * 20 + angry * 16} 36 ${-590 - brow * 16 + angry * 20} M70 ${-592 - brow * 16 + angry * 20} Q 92 ${-606 - brow * 18 + angry * 12} 118 ${-588 - brow * 14 - angry * 8}`, 7); line('M-26 -504 q 26 14 52 0 M-14 -492 q 18 8 32 0 M78 -512 q 14 8 26 2', 3); if (angry > .3) line('M44 -580 q -4 10 -2 22 M58 -582 q 4 10 2 22', 3.6);
    line('M66 -398 q -22 24 -14 56', 3.6); mouth(146, -374, 50, { open, round, smile, lip: '#dd7f86' }); line('M96 -304 q 44 16 92 -2', 3.4); if (sweaty) { sweat(-70, -540); sweat(-84, -440); sweat(-40, -380, .9); sweat(20, -640, .9); } shade(H, dark); c.restore(); }, hx, hy);
  cloth('M-130 -322 C -60 -276 60 -270 124 -322 C 146 -306 150 -280 134 -262 C 60 -216 -70 -222 -146 -274 C -158 -296 -150 -312 -130 -322 Z');
  const A = { l: 178, w: 92, col: B1 }; late(() => { arm([-244, -214], R, { ...A, bend: R[4], kind: R[2], ang: R[3] }); arm([244, -214], L, { ...A, bend: L[4], kind: L[2], ang: L[3] }); }); c.restore(); }

// ---------- จ๋อ: macaque, thief ----------
const J1 = '#a9825a', J2 = '#ffc9ae';
function jo(o = {}) { const { open = 0, round = 0, smile = 0, grin = 0, kiss = 0, look = [0, 0], blink = 0, turn = 0, head = 0, hx = 0, hy = 0, brow = 0, worry = 0, yolk = 0, gone = 0, big = 0, L = [66, -66, 'flat'], R = [-66, -66, 'flat'], flip = 1, sweaty = 0, blush = 0, sy = 1, breath = 0 } = o; c.save(); c.scale(flip * (2 - sy), sy); const q = turn * 20;
  shape('M-142 90 C -158 -60 -138 -168 -56 -206 L 56 -206 C 138 -168 158 -60 142 90 Z', J1); oval(q * .5, -40, 70, 118, 0, '#e2bd92'); 
  turnAt(0, -210, head, () => { for (const s of [-1, 1]) { oval(s * 134 - q * .5, -336, 36, 42, 0, J2, LW); line(`M${s * 142 - q * .5} -352 q ${s * 12} 14 ${-s * 4} 34`, 3.4); }
    shape('M-128 -330 C -134 -410 -88 -462 -30 -468 L -44 -506 L -8 -484 L 6 -526 L 22 -484 L 56 -504 L 42 -466 C 96 -456 134 -408 128 -330 C 130 -244 80 -190 0 -190 C -80 -190 -130 -244 -128 -330 Z', J1);
    shape(`M${q} -400 C ${q + 40} -436 ${q + 102} -412 ${q + 94} -346 C ${q + 104} -262 ${q + 62} -208 ${q} -208 C ${q - 62} -208 ${q - 104} -262 ${q - 94} -346 C ${q - 102} -412 ${q - 40} -436 ${q} -400 Z`, J2, 4.4); const x = q * 1.5;
    if (blush) for (const s of [-1, 1]) { oval(x + s * 66, -306, 20, 12, 0, 'rgba(240,90,90,.45)'); }
    const e = { look, blink, p: big ? .17 : .32 }; eye(x - 38, -350, 27 + big * 5, 26 + big * 9, e); eye(x + 38, -350, 27 + big * 5, 26 + big * 9, e); line(`M${x - 66} ${-388 - brow * 14 + worry * 10} Q ${x - 40} ${-400 - brow * 18} ${x - 16} ${-390 - brow * 14 - worry * 14} M${x + 16} ${-390 - brow * 14 - worry * 14} Q ${x + 40} ${-400 - brow * 18} ${x + 66} ${-388 - brow * 14 + worry * 10}`, 6.5); line(`M${x - 56} -314 q 18 10 36 0 M${x + 20} -314 q 18 10 36 0`, 3); if (worry) line(`M${x - 18} -418 q 18 -8 36 0`, 3);
    oval(x - 7, -304, 3.6, 5); oval(x + 7, -304, 3.6, 5); line(`M${x - 48} -290 q -14 22 -4 46 M${x + 48} -290 q 14 22 4 46`, 3.4);
    if (kiss) { shape(`M${x - 17} -262 C ${x - 22} -282 ${x + 22} -282 ${x + 17} -262 C ${x + 21} -240 ${x - 21} -240 ${x - 17} -262 Z`, '#ea8f86', 4); oval(x, -261, 7, 6 + 3 * kiss, 0, '#5a0e1a', 3); line(`M${x - 28} -270 l -9 -5 M${x - 29} -259 l -10 1 M${x + 28} -270 l 9 -5 M${x + 29} -259 l 10 1`, 3); } else mouth(x, -262, 40, { open, round, smile, grin, lip: '#ea8f86' });
    if (!gone) { const Y = -232 + 28 * yolk; shape(`M${x + 14} -244 C ${x + 24} -252 ${x + 44} -248 ${x + 44} -236 C ${x + 44} -228 ${x + 37} -226 ${x + 37} ${Y - 6} C ${x + 38} ${Y + 8} ${x + 23} ${Y + 8} ${x + 24} ${Y - 6} C ${x + 24} -228 ${x + 8} -232 ${x + 14} -244 Z`, '#ffc400', 3.8); oval(x + 34, -240, 4, 3, 0, '#fff'); } else shape(`M${x + 16} -240 q 12 -8 24 0 q 2 9 -10 10 q -12 0 -14 -10 Z`, '#ffc400', 3.2);
    if (sweaty) for (const [a, b, d, p] of [[-104, -380, 1, 0], [-112, -300, 1, .5], [104, -384, 1, .3], [112, -290, 1, .8], [-52, -440, .9, .6], [50, -442, .9, .1], [-70, -236, .8, .2], [72, -240, .8, .7]]) sweat(a, b + 26 * ((sweaty + p) % 1), d); }, hx, hy);
  const A = { l: 104, w: 46, col: J1, s: 25 }; late(() => { arm([-112, -128], R, { ...A, bend: R[4], kind: R[2], ang: R[3], thumb: -1 }); arm([112, -128], L, { ...A, bend: L[4], kind: L[2], ang: L[3] }); }); c.restore(); }

// ---------- ตุ๊ก: tokay gecko, tiny, one volume only ----------
const T1 = '#8fc3dc';
function tuk(o = {}) { const { scream = 0, look = [0, 0], blink = 0, L = [44, 2, 'flat', 1.3], R = [-44, 2, 'flat', 1.8], s = 1, hy = 0, sx = 0, angry = 0, near = 1 } = o; const K0 = K; K = 1 / (s * near) ** .72; c.save(); c.translate(sx, 0); c.scale(s, s); const lw = LW;
  const A = { l: 46, w: 15, col: T1, s: 9 }; arm([-26, -50], R, { ...A, bend: R[4], kind: R[2], ang: R[3], thumb: -1 }); arm([26, -50], L, { ...A, bend: L[4], kind: L[2], ang: L[3] });
  shape('M-30 8 C -40 -30 -30 -66 -14 -74 L 14 -74 C 30 -66 40 -30 30 8 Z', T1, lw); oval(0, -22, 17, 28, 0, '#d9eef5'); c.save(); c.translate(0, hy); const j = 34 * scream;
  shape(`M-62 -112 C -74 -164 -40 -184 0 -182 C 40 -184 74 -164 62 -112 C ${70} ${-84 + j * .6} 40 ${-62 + j} 0 ${-62 + j} C -40 ${-62 + j} -70 ${-84 + j * .6} -62 -112 Z`, T1, lw); for (const [x, y] of [[-14, -170], [12, -166], [-50, -112], [50, -110], [-2, -156]]) oval(x, y, 5, 4, 0, '#ff7f3f');
  for (const x of [-32, 32]) { if (blink) line(`M${x - 17} -140 q 17 10 34 0`, lw); else { oval(x, -142, 20, 22, 0, '#ffe04a', lw); oval(x + look[0] * 8, -142 + look[1] * 6, 3.6 + 2 * (1 - scream), 15); } } if (angry) line('M-56 -172 L -16 -158 M56 -172 L 16 -158', lw * 1.3);
  if (scream > .1) mouth(0, -96 + j * .35, 36, { open: scream * 1.15, lip: '#6fa9c6' }); else line('M-34 -96 Q 0 -84 34 -98', lw); if (scream > .5) { line('M-52 -150 q 0 0 0 0', 1); sweat(-66, -168, .7); sweat(68, -164, .7); } c.restore();
  K = K0; c.restore(); }
