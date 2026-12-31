// cast.js: the four characters of the soi gang, drawn in code. Flat colour, fat ink line, one loud background.
const c = document.getElementById('c').getContext('2d'), INK = '#15100f', TAU = Math.PI * 2, P = s => new Path2D(s);
const oval = (x, y, a, b, r = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, r, 0, TAU); return p; };
function ink(p, w = 9) { c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w; c.stroke(p); c.save(); c.translate(1.5, 1); c.rotate(.0018); c.lineWidth = w * .55; c.stroke(p); c.restore(); }
function shape(p, fill, dark, w = 9, dx = -26, dy = -14, inside) { // flat fill, one hard shadow on the right, ink
  c.fillStyle = fill; c.fill(p); c.save(); c.clip(p);
  if (dark) { const q = new Path2D(); q.rect(-4000, -4000, 8000, 8000); q.addPath(p, new DOMMatrix().translate(dx, dy)); c.fillStyle = dark; c.fill(q, 'evenodd'); }
  if (inside) inside(); c.restore(); if (w) ink(p, w);
}
const line = (s, w = 6) => ink(P(s), w);
const at = (x, y, s, f, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, Math.abs(s)); f(); c.restore(); };
function sweat(x, y, s = 1, r = 0) { at(x, y, s, () => shape(P('M0 -26 C 6 -10 15 0 14 11 C 13 24 -13 24 -14 11 C -15 0 -6 -10 0 -26 Z'), '#bfe9ff', '#7cc4ea', 5, -6, -3), r); }
function eye(x, y, r, px = 0, py = 0, o = {}) { shape(oval(x, y, r, r * (o.tall || 1)), o.white || '#fff', 0, 6); c.fillStyle = INK; c.fill(oval(x + px, y + py, r * (o.pupil || .3), r * (o.pupilH || o.pupil || .3))); if (o.lid) { c.save(); c.clip(oval(x, y, r, r * (o.tall || 1))); c.fillStyle = o.lidC; c.fillRect(x - r - 2, y - r * 2, 2 * r + 4, r * 2 - r * (1 - 2 * o.lid) * (o.tall || 1)); c.restore(); const h = y - r * (1 - 2 * o.lid) * (o.tall || 1), k = Math.sqrt(Math.max(0, 1 - ((h - y) / r) ** 2)) * r; line(`M${x - k} ${h} L${x + k} ${h}`, 7); } }

// เผือก: a big white buffalo, kind, and nosy about everything
function phueak() {
  const skin = '#f6cfc0', dark = '#dd9f92';
  shape(P('M-430 620 C-450 300 -380 170 -230 130 C -120 100 120 100 230 130 C 390 170 450 320 440 620 Z'), skin, dark, 11, -34, -10);
  shape(P('M-262 620 C-262 420 -250 260 -215 128 C -185 122 -165 118 -150 116 C -120 250 120 250 150 116 C 172 119 190 122 215 128 C 250 260 262 420 262 620 Z'), '#fdfdf6', '#cfd3dc', 9, -30, -8);
  line('M-300 330 Q -322 420 -306 540', 7); line('M306 330 Q 326 420 312 540', 7); line('M-60 360 q 22 14 44 6', 5); line('M120 480 q -30 12 -46 40', 5);
  // horns
  const horn = 'M108 -262 C 190 -262 300 -262 352 -352 C 372 -388 372 -430 356 -470 C 420 -420 440 -330 392 -252 C 342 -176 220 -168 120 -182 Z';
  for (const s of [1, -1]) at(0, 0, 1, () => { c.scale(s, 1); shape(P(horn), '#8b7f86', '#5f555f', 10, -12 * s, 14); line('M196 -252 q 14 28 4 66 M262 -262 q 22 26 18 64 M322 -300 q 30 14 44 44', 5); });
  for (const s of [1, -1]) { c.save(); c.scale(s, 1); shape(P('M112 -168 C 190 -196 290 -160 318 -92 C 250 -70 170 -80 116 -116 Z'), skin, dark, 9, -8, -16); c.fillStyle = '#ef9d9a'; c.fill(P('M150 -146 C 200 -160 254 -138 280 -104 C 230 -98 180 -106 150 -122 Z')); c.restore(); }
  // head: long face, very wide muzzle
  shape(P('M-128 -236 C -90 -282 90 -282 128 -236 C 150 -170 136 -90 152 -30 C 196 0 214 60 196 112 C 170 178 -170 178 -196 112 C -214 60 -196 0 -152 -30 C -136 -90 -150 -170 -128 -236 Z'), skin, dark, 11, -24, -8);
  shape(P('M-188 40 C -170 -30 170 -30 188 40 C 214 110 160 164 0 166 C -160 164 -214 110 -188 40 Z'), '#ef9d9a', '#cf7577', 8, -18, -10);
  c.fillStyle = INK; c.fill(oval(-74, 38, 30, 19, .35)); c.fill(oval(74, 38, 30, 19, -.35));
  shape(P('M-108 100 Q 0 82 112 96 Q 96 150 4 154 Q -88 152 -108 100 Z'), '#5a1518', 0, 7, 0, 0, () => { c.fillStyle = '#e8565c'; c.fill(oval(6, 156, 58, 26)); c.fillStyle = '#fff'; c.fill(P('M-70 86 L-34 86 L-34 108 L-70 110 Z M-30 86 L4 86 L4 108 L-30 108 Z M8 86 L44 86 L42 108 L8 108 Z')); });
  // hair, and tiny eyes that try to look sideways without anyone noticing
  shape(P('M-86 -250 C -100 -310 -60 -330 -44 -292 C -40 -346 6 -352 12 -298 C 30 -340 80 -330 76 -252 C 40 -226 20 -222 8 -196 C -4 -226 -50 -224 -86 -250 Z'), '#fff6e4', '#e2cfae', 8, -10, -6);
  eye(-72, -112, 31, -19, 3, { pupil: .3 }); eye(66, -112, 31, -19, 3, { pupil: .3 });
  line('M-112 -166 Q -74 -190 -36 -166', 9); line('M30 -172 Q 68 -200 106 -166', 9); line('M-104 -66 q 30 14 58 2 M38 -66 q 30 12 60 0', 5);
  c.fillStyle = 'rgba(232,86,92,.35)'; c.fill(oval(-116, -40, 26, 15)); c.fill(oval(112, -40, 26, 15));
  // pha khao ma, the checked cloth
  const cloth = P('M-228 126 C -150 196 150 196 228 126 C 262 160 262 206 236 232 C 130 296 -130 296 -236 232 C -262 206 -262 160 -228 126 Z');
  const check = () => { c.lineWidth = 15; for (let i = -9; i < 10; i++) { c.strokeStyle = 'rgba(255,255,255,.78)'; c.beginPath(); c.moveTo(i * 44, 90); c.lineTo(i * 50, 560); c.stroke(); } for (let j = 0; j < 9; j++) { c.beginPath(); c.moveTo(-280, 136 + j * 42); c.quadraticCurveTo(0, 214 + j * 42, 280, 136 + j * 42); c.stroke(); } };
  shape(P('M92 236 C 80 330 70 420 84 500 L 168 508 C 186 420 180 320 166 226 Z'), '#c9252f', 'rgba(70,0,20,.35)', 9, -16, 0, check);
  shape(cloth, '#c9252f', 0, 9, 0, 0, check); shape(oval(128, 232, 46, 40), '#c9252f', 'rgba(70,0,20,.35)', 8, -10, -8, check);
  sweat(-206, -190, 1.1, -.3);
}
// พี่ทอง: a water monitor who drives a motorcycle taxi. Nothing impresses him
function thong() {
  const skin = '#5d6b4c', dark = '#3b4736', spot = '#f1c93b';
  shape(P('M-250 640 C -262 380 -200 290 -96 262 L 110 262 C 214 290 262 380 256 640 Z'), skin, dark, 11, -24, -8);
  shape(P('M-104 300 C -120 150 -116 0 -110 -120 C -106 -200 90 -210 104 -120 C 116 0 120 150 118 300 Z'), skin, dark, 11, -30, 0, () => { c.fillStyle = '#e9dfae'; c.fill(P('M-112 300 C -96 160 -84 60 -96 -60 L -130 -60 L -130 300 Z')); c.fillStyle = spot; for (const [x, y] of [[10, 0], [62, 24], [-24, 66], [34, 84], [80, 104], [-30, 150], [24, 164], [76, 186]]) c.fill(oval(x, y, 15, 11)); });
  c.fillStyle = skin; c.fillRect(-94, 284, 140, 34); c.fillStyle = dark; c.fillRect(82, 284, 26, 34);
  // taxi vest
  shape(P('M-236 640 C -246 420 -196 312 -120 274 C -84 380 -30 470 0 520 C 34 470 92 380 128 270 C 206 312 250 420 246 640 Z'), '#ff6a13', '#cb4306', 10, -22, -6, () => { c.fillStyle = '#fff36b'; c.fill(P('M-260 470 L -20 556 L -20 592 L -260 506 Z M20 556 L260 470 L260 506 L20 592 Z')); });
  line('M0 520 L 0 640', 8); shape(P('M66 372 L 176 356 L 182 446 L 74 462 Z'), '#fffdf2', 0, 7); c.save(); c.translate(126, 432); c.rotate(-.12); c.fillStyle = INK; c.font = '74px Sri'; c.textAlign = 'center'; c.fillText('๑๓', 0, 0); c.restore();
  // head from the side: flat, long, bored
  shape(P('M-352 -52 C -344 -10 -300 4 -240 2 L 40 6 C 88 4 116 -40 116 -120 C 116 -206 50 -248 -30 -244 C -90 -240 -118 -190 -170 -168 C -250 -148 -340 -130 -358 -96 C -364 -80 -358 -64 -352 -52 Z'), skin, dark, 11, -6, -22, () => { c.fillStyle = '#e9dfae'; c.fill(P('M-370 -52 C -250 -40 -100 -46 40 -34 L 40 20 L -370 20 Z')); c.fillStyle = spot; for (const [x, y] of [[50, -190], [84, -150], [66, -104], [10, -210], [88, -70], [40, -62], [-6, -84]]) c.fill(oval(x, y, 13, 10)); });
  line('M-354 -56 C -260 -44 -110 -54 14 -40 q 26 6 30 24', 9); c.fillStyle = INK; c.fill(oval(-314, -104, 13, 8, -.3));
  line('M-160 -96 q 30 16 62 6 M-60 -8 q 40 6 66 -12', 5);
  eye(-66, -168, 46, -16, 10, { white: '#fff3b0', pupil: .3, lid: .5, lidC: skin }); line('M-120 -226 L -14 -214', 12);
  // the blue forked tongue
  c.save(); const t = P('M-352 -50 C -400 -40 -420 -6 -452 -2 C -470 0 -486 -10 -498 -20 M-452 -2 C -462 14 -474 22 -492 24'); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 21; c.stroke(t); c.strokeStyle = '#4b6fd0'; c.lineWidth = 9; c.stroke(t); c.restore();
}
// จ๋อ: a macaque from Lopburi. If something is gone, he has it
function jo() {
  const fur = '#a98a63', dark = '#7a5f42', face = '#f4b39c', faceD = '#d98873';
  c.save(); c.lineCap = 'round'; const tail = P('M120 190 C 240 200 270 90 210 40 C 180 14 150 40 170 66'); c.strokeStyle = INK; c.lineWidth = 42; c.stroke(tail); c.strokeStyle = fur; c.lineWidth = 25; c.stroke(tail); c.restore();
  shape(P('M-128 400 L -128 250 C -140 120 -100 40 0 36 C 100 40 142 120 130 250 L 130 400 Z'), fur, dark, 9, -18, -6, () => { c.fillStyle = '#dcc39b'; c.fill(oval(-8, 180, 66, 92)); });
  for (const s of [1, -1]) { c.save(); c.scale(s, 1); shape(oval(134, -70, 40, 46), face, faceD, 8, -8, -6); line('M124 -92 q 28 10 14 44', 5); c.restore(); }
  shape(P('M-140 -40 C -168 -150 -100 -204 -52 -196 L -66 -262 L -20 -222 L 0 -286 L 24 -222 L 72 -258 L 56 -196 C 108 -200 166 -146 140 -40 C 122 40 -122 40 -140 -40 Z'), fur, dark, 10, -18, -6);
  shape(P('M-112 -60 C -122 -128 -34 -150 0 -104 C 34 -150 122 -128 112 -60 C 134 0 90 50 0 52 C -90 50 -134 0 -112 -60 Z'), face, faceD, 7, -12, -8);
  eye(-46, -78, 35, 9, 7, { pupil: .24 }); eye(48, -78, 35, 9, 7, { pupil: .24 }); line('M-96 -138 L -18 -112', 12); line('M98 -138 L 20 -112', 12);
  c.fillStyle = INK; c.fill(oval(-9, -26, 6, 4)); c.fill(oval(11, -26, 6, 4));
  shape(P('M-92 -14 Q 0 14 92 -14 Q 84 42 0 44 Q -84 42 -92 -14 Z'), '#fffbe6', 0, 7); line('M-84 14 Q 0 36 84 14 M-52 -4 L -48 38 M-20 3 L -18 43 M14 4 L 14 43 M48 -3 L 46 38', 4.5);
  line('M-100 -20 q -10 -8 -8 -18 M100 -20 q 10 -8 8 -18', 6);
  // the stolen iced tea, in a bag with a straw
  at(-196, 62, 1, () => { line('M18 -148 L -6 -36', 15); c.strokeStyle = '#ff4f7b'; c.lineWidth = 7; c.stroke(P('M18 -148 L -6 -36')); shape(P('M-12 -56 C -58 -30 -74 40 -58 84 C -40 104 40 104 58 84 C 72 40 56 -30 12 -56 Z'), '#ff9d3c', '#dd6f16', 8, -14, -6, () => { c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-40, 4, 30, 26); c.fillRect(2, 26, 30, 26); c.fillRect(-22, 50, 26, 24); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(-80, -70, 160, 46); }); line('M-16 -58 L -30 -84 M14 -58 L 30 -86', 8); });
  const arm = P('M-96 112 C -150 150 -190 110 -190 40'); c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 56; c.stroke(arm); c.strokeStyle = fur; c.lineWidth = 38; c.stroke(arm); c.restore();
  shape(P('M-226 34 C -232 0 -150 -6 -152 34 C -152 62 -222 64 -226 34 Z'), face, faceD, 7, -6, -5); line('M-206 12 L -204 34 M-186 10 L -184 32', 4.5);
}
// ตุ๊ก: a tokay gecko. Two hands high, and one volume: full
function tuk() {
  const skin = '#7fa3c4', dark = '#53779c', dot = '#ff7a2e';
  c.save(); c.lineCap = 'round'; const tail = P('M70 120 C 150 130 190 90 180 40 C 174 14 150 20 152 40'); c.strokeStyle = INK; c.lineWidth = 34; c.stroke(tail); c.strokeStyle = skin; c.lineWidth = 19; c.stroke(tail); c.restore();
  const limb = (d, x, y, r) => { c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 36; c.stroke(P(d)); c.strokeStyle = skin; c.lineWidth = 21; c.stroke(P(d)); c.restore(); at(x, y, 1, () => { for (const a of [-1, -.35, .35, 1]) { c.save(); c.rotate(a); line('M0 0 L 0 -30', 15); c.strokeStyle = skin; c.lineWidth = 6; c.stroke(P('M0 0 L0 -26')); shape(oval(0, -34, 11, 10), skin, 0, 5); c.restore(); } }, r); };
  limb('M-58 66 C -112 60 -140 20 -142 -30', -142, -36, -.2); limb('M58 66 C 104 58 124 30 130 -8', 130, -14, .4);
  shape(P('M-78 150 C -90 60 -60 10 0 10 C 60 10 90 60 78 150 Z'), skin, dark, 8, -14, -4, () => { c.fillStyle = dot; for (const [x, y] of [[-46, 84], [-14, 60], [30, 72], [-26, 116], [16, 108], [52, 118]]) c.fill(oval(x, y, 9, 8)); });
  shape(P('M-120 -40 C -136 -120 -84 -164 0 -164 C 84 -164 136 -120 120 -40 C 128 40 70 62 0 62 C -70 62 -128 40 -120 -40 Z'), skin, dark, 9, -14, -8, () => { c.fillStyle = dot; for (const [x, y] of [[-20, -142], [18, -128], [-2, -108], [-104, -30], [104, -34], [-98, 6], [98, 8]]) c.fill(oval(x, y, 10, 9)); });
  shape(P('M-90 -34 C -40 -54 40 -54 90 -34 C 96 36 44 50 0 50 C -44 50 -96 36 -90 -34 Z'), '#4a1020', 0, 7, 0, 0, () => { c.fillStyle = '#ff8291'; c.fill(oval(0, 44, 54, 34)); c.fillStyle = '#fff'; c.fill(P('M-82 -44 l12 20 l12 -24 l12 22 l12 -25 l12 25 l12 -26 l12 26 l12 -24 l12 24 l12 -22 l12 22 l12 -20 L90 -60 L-90 -60 Z')); });
  for (const x of [-72, 72]) eye(x, -122, 44, 0, 0, { white: '#ffd62e', pupil: .13, pupilH: .72 });
}
function title(t, x, y, size, fill = '#fff', edge = INK, w = 34) { c.font = `${size}px Sri`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = edge; c.lineWidth = w; c.strokeText(t, x, y); c.fillStyle = fill; c.fillText(t, x, y); c.strokeStyle = fill; c.lineWidth = size * .035; c.strokeText(t, x, y); }

async function draw() {
  await document.fonts.load('80px Sri', 'แก๊ง'); await document.fonts.load('80px Sri', 'abc');
  c.fillStyle = '#18a0a8'; c.fillRect(0, 0, 1920, 1080);
  c.save(); c.translate(1010, 640); for (let i = 0; i < 40; i++) { c.rotate(TAU / 40); if (i % 2) { c.fillStyle = 'rgba(255,255,255,.09)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(1700, -134); c.lineTo(1700, 134); c.fill(); } } c.restore();
  at(1230, 690, .96, phueak); at(520, 610, .92, thong); at(1660, 800, 1.0, jo); at(560, 330, .82, tuk, .06);
  title('แก๊งท้ายซอย', 1290, 206, 178, '#fff', INK, 38);
  const tag = (n, d, x, y, r = -.03) => { c.save(); c.translate(x, y); c.rotate(r); title(n, 0, 0, 66, '#ffe14a', INK, 20); title(d, 0, 48, 36, '#fff', INK, 13); c.restore(); };
  tag('พี่ทอง', 'วินมอไซค์ หน้านิ่ง', 250, 850); tag('เผือก', 'ใจดี แต่ชอบเผือก', 1080, 1010, .02); tag('จ๋อ', 'ของหาย ถามมัน', 1716, 1010, -.02); tag('ตุ๊ก', 'มีเสียงเดียว: ดังสุด', 262, 214, -.05);
  window.done = true;
}
draw();
