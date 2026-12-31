// scene.js: "The Missing Fried Egg", a 15 second test. New drawing every 2 frames, the pen line changes every 4.
const FPS = 24, LEN = 15, CUTS = [0, 1.75, 4.6, 7.2, 9.6, 11.5, 15], EVENTS = [];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, dip = (t, a, w) => Math.exp(-(((t - a) / w) ** 2));
const spring = (t, a, f = 15, d = 6) => t < a ? 0 : 1 - Math.exp(-d * (t - a)) * Math.cos(f * (t - a)), shake = (t, a, d = 7, f = 26) => t < a ? 0 : Math.exp(-d * (t - a)) * Math.sin(f * (t - a)), on = (t, ...a) => a.some(x => t >= x && t < x + .125) ? 1 : 0;
const ev = (t, type, v = 1) => EVENTS.push({ t: +t.toFixed(3), type, v });
// every line: who, when, subtitle, syllables [start, length, tone, vowel]. A real voice can replace them later
const LINES = [
  { who: 'thong', at: 2.55, end: 4.5, text: 'ไข่ดาวพี่... หายไปไหน', x: 800, syl: [[0, .2, 'low', 'a'], [.2, .24, 'mid', 'a'], [.44, .3, 'fall', 'i'], [1.0, .26, 'rise', 'a'], [1.27, .17, 'mid', 'a'], [1.45, .36, 'rise', 'a']] },
  { who: 'phueak', at: 5.15, end: 7.1, text: 'เอ๊ะ! ใครขโมยไข่!?', x: 1330, syl: [[0, .22, 'high', 'e'], [.52, .22, 'mid', 'a'], [.76, .1, 'low', 'a'], [.87, .26, 'mid', 'o'], [1.14, .4, 'low', 'a']] },
  { who: 'jo', at: 8.2, end: 9.55, text: 'ไม่ใช่ผมนะพี่', syl: [[0, .15, 'fall', 'a'], [.16, .15, 'fall', 'a'], [.33, .18, 'rise', 'o'], [.53, .12, 'high', 'a'], [.67, .32, 'fall', 'i']] },
  { who: 'tuk', at: 9.85, end: 11.45, text: '(แปลว่า: ไอ้จ๋อไง!!)', syl: [[0, .2, 'high', 'u'], [.24, 1.05, 'mid', 'ae']] },
  { who: 'jo', at: 13.55, end: 15, text: '...ก็มันอร่อยอะ', syl: [[0, .14, 'fall', 'o'], [.17, .18, 'mid', 'a'], [.38, .13, 'low', 'a'], [.52, .22, 'low', 'o'], [.78, .26, 'low', 'a']] },
];
LINES.forEach(l => l.syl.forEach(([a, d, tone, vowel]) => EVENTS.push({ t: +(l.at + a).toFixed(3), type: 'talk', who: l.who, d, tone, vowel })));
const WIDE = { a: 1, e: .7, i: .5, o: .75, u: .5, ae: 1 };
const talk = (who, t) => Math.max(0, ...LINES.filter(l => l.who == who).flatMap(l => l.syl.map(([a, d, , v]) => { const u = (t - l.at - a) / d; return u > 0 && u < 1 ? WIDE[v] * Math.min(1, Math.sin(Math.PI * u) * 1.7) : 0; })));

const OUT = document.getElementById('out').getContext('2d'), main = c, sheets = {};
const sheet = (key, make) => sheets[key] ??= (() => { const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; const old = c, b = BOIL; BOIL = 0; c = patch(cv.getContext('2d')); make(); c = old; BOIL = b; return cv; })();
const paper = bg => { const p = new Path2D(); p.rect(-20, -20, 1960, 1120); c.fillStyle = '#f3ead6'; c._fillRect(0, 0, 1920, 1080); seed = hash(bg); marker(p, bg, [0, 0, 1920, 1080], .85); };
const put = key => { main.setTransform(1, 0, 0, 1, 0, 0); main.drawImage(sheets[key], 0, 0); };
function soi(bg, line) { return () => { // the end of the soi: wall, shutter, power pole with far too many wires
  paper(bg); const p = (d, w = 4) => pen(d, w, line);
  p('M-20 742 L 1940 726'); p('M-20 760 L 1940 744', 2.6); for (const x of [120, 470, 1480, 1800]) p(`M${x} 760 l -60 330`, 2.4);
  p('M1080 740 L 1080 262 L 1560 250 L 1560 732', 5); for (let y = 300; y < 730; y += 34) p(`M1084 ${y} L 1556 ${y - 8}`, 2.6); p('M1040 262 L 1600 246 L 1636 196 L 1010 210 Z', 4.4); for (let x = 1070; x < 1600; x += 56) p(`M${x} 258 l 8 -52`, 2.4);
  p('M824 744 L 838 -20 M868 744 L 872 -20', 5.4); p('M730 92 L 972 84 L 972 104 L 730 112 Z', 4.4); p('M886 150 L 950 148 L 952 236 L 888 238 Z', 4.4); p('M842 330 q 14 8 28 0 M840 420 q 14 8 28 0 M836 540 q 14 8 28 0', 3);
  for (let i = 0; i < 9; i++) { const y = 60 + i * 13; p(`M-20 ${y + 60 - i * 6} Q 400 ${y + 150 + (i * 37) % 60} 846 ${y + 20} Q 1300 ${y + 130 + (i * 53) % 70} 1940 ${y + 10 + i * 7}`, 2.2 + (i % 3) * .8); } p('M850 170 c -50 20 -50 80 0 84 c 50 0 44 -70 0 -70 c -34 6 -30 54 4 54', 3);
  p('M170 742 L 184 640 L 292 638 L 304 742', 4.6); p('M176 640 L 300 638', 5); p('M236 636 C 220 560 170 540 140 552 M238 636 C 236 540 226 500 240 470 M242 636 C 262 560 300 540 336 560 M238 590 q -50 -50 -70 -30 M240 580 q 40 -60 66 -40', 4);
}; }
const rays = (bg, x, y) => () => { paper(bg); for (let i = 0; i < 46; i++) { const a = TAU * i / 46 + (i % 3) * .03, r0 = 420 + (i * 71) % 130; pen(`M${x + Math.cos(a) * r0} ${y + Math.sin(a) * r0 * .7} L ${x + Math.cos(a) * 1700} ${y + Math.sin(a) * 1500}`, 9); } };
const cam = (x, y, z, r = 0) => { c.setTransform(1, 0, 0, 1, 0, 0); c.translate(960, 540); c.scale(z, z); c.rotate(r); c.translate(-x, -y); };
const say = (t, s, x, y, size, col = INK, edge = '#fbf6ea', w = .2, rot = 0) => { s.save(); s.translate(x, y); s.rotate(rot); s.font = `${size}px Sri`; s.textAlign = 'center'; s.lineJoin = 'round'; s.strokeStyle = edge; s.lineWidth = size * w; (s._strokeText || s.strokeText).call(s, t, 0, 0); s.fillStyle = s.strokeStyle = col; s.lineWidth = size * .03; (s._fillText || s.fillText).call(s, t, 0, 0); (s._strokeText || s.strokeText).call(s, t, 0, 0); s.restore(); };

// ---------- the plate ----------
function plate() {
  paper('#c9d6cf'); for (let x = -100; x < 2000; x += 240) pen(`M${x} -20 L ${x - 120} 1100`, 2.6, '#8ea49b'); for (let y = 130; y < 1080; y += 230) pen(`M-20 ${y} L 1940 ${y - 20}`, 2.6, '#8ea49b');
  flat(O(960, 640, 640, 350), '#f4f1e6', 7); pen(O(960, 626, 540, 280), 3.4);
  // tissue roll in its pink plastic holder, iced water in a tin cup
  flat('M120 60 L 420 50 L 436 300 Q 280 340 112 304 Z', '#ef8fae', 6); flat(O(270, 62, 150, 44), '#f7b6ca', 5); flat('M236 70 C 220 10 300 -30 330 -20 C 320 20 330 50 306 74 Z', '#fdf3f3', 4.4);
  flat('M1500 70 L 1800 60 L 1770 360 Q 1650 390 1536 366 Z', '#c3ccd2', 6); flat(O(1650, 68, 150, 42), '#dce9ef', 5); flat('M1590 40 L 1660 30 L 1672 84 L 1602 92 Z', '#eef8fb', 4); flat('M1676 50 L 1736 58 L 1724 100 L 1670 96 Z', '#eef8fb', 4);
  // rice, basil pork, chillies
  flat('M560 640 C 540 500 660 420 790 430 C 930 420 1010 520 1000 650 C 990 790 880 850 770 840 C 640 840 566 760 560 640 Z', '#fffdf6', 5.5); for (let i = 0; i < 70; i++) { seed = 500 + i; const a = R(0, TAU), q = Math.sqrt(rnd()) * 180, x = 782 + Math.cos(a) * q, y = 636 + Math.sin(a) * q * .9; pen(`M${x} ${y} q 8 -7 17 -2`, 2.4, '#8f8a7c'); }
  flat('M980 520 C 1060 420 1260 440 1340 540 C 1420 640 1370 790 1250 830 C 1130 870 1010 830 985 740 C 960 670 940 590 980 520 Z', '#8a4a2a', 5.5);
  for (let i = 0; i < 60; i++) { seed = 900 + i; const a = R(0, TAU), q = Math.sqrt(rnd()) * 165, x = 1168 + Math.cos(a) * q * 1.05, y = 640 + Math.sin(a) * q; flat(`M${x} ${y} q 12 -16 28 -5 q 8 14 -8 22 q -18 4 -20 -17 Z`, ['#a65f38', '#75391f', '#93512f'][i % 3], 2.6); }
  for (const [x, y, r] of [[1060, 560, .3], [1240, 540, -.5], [1180, 700, .8], [1290, 680, -.2], [1090, 760, .1]]) at(x, y, r, 0, 0, () => { flat(`M${x - 42} ${y} C ${x - 20} ${y - 34} ${x + 24} ${y - 28} ${x + 46} ${y} C ${x + 20} ${y + 24} ${x - 22} ${y + 26} ${x - 42} ${y} Z`, '#3f7a3a', 4); pen(`M${x - 38} ${y} L ${x + 38} ${y}`, 2.4); });
  for (const [x, y, r] of [[1140, 610, .6], [1300, 610, -.9], [1030, 680, -.3]]) at(x, y, r, 0, 0, () => flat(`M${x - 34} ${y - 6} Q ${x} ${y - 22} ${x + 36} ${y - 2} Q ${x} ${y + 6} ${x - 34} ${y + 6} Z`, '#d3202a', 3.6));
  // all that is left of the egg
  flat('M700 588 C 740 566 800 600 862 578 C 872 584 866 594 852 596 C 800 616 748 588 706 604 C 694 604 692 592 700 588 Z', '#ffc21e', 3); flat(O(846, 640, 10, 7), '#ffc21e', 2.8); flat(O(690, 640, 7, 6), '#ffc21e', 2.6); flat('M640 690 q 26 -16 46 2 q 8 20 -14 24 q -34 4 -32 -26 Z', '#fffef8', 3.6); flat('M880 700 q 20 -12 34 4 q 2 18 -16 18 q -22 0 -18 -22 Z', '#fffef8', 3.4);
}
function eggless(t) { const s = Math.floor(t * 4) % 2; for (let i = 0; i < 18; i++) if (i % 2 == s % 2 || t < .5) { const p = a => [775 + Math.cos(a) * (176 + 16 * Math.sin(a * 5)), 622 + Math.sin(a) * (138 + 14 * Math.sin(a * 4 + 1))], a = TAU * i / 18, u = p(a), v = p(a + .1), w = p(a + .2); pen(`M${u} Q ${v} ${w}`, 8, '#c8202a'); } }
function spoon(t) { const inn = ease(t, .3, .62), tap = Math.abs(Math.sin(Math.PI * clamp((t - .7) / .22))) * (t < .92) + Math.abs(Math.sin(Math.PI * clamp((t - 1.0) / .22))) * (t > .98 && t < 1.22), x = mix(1700, 846, inn), y = mix(1500, 640, inn) - 42 * tap; c.save(); c.translate(x, y); c.rotate(.72 - .1 * tap);
  flat('M58 -17 L 900 -30 L 900 30 L 58 17 Z', '#bcc4c9', 5.5); flat(O(-10, 0, 82, 50), '#d5dcdf', 5.5); pen('M-52 -14 Q -20 -36 26 -26', 3); 
  flat('M420 -70 C 500 -100 640 -96 720 -60 L 1200 -120 L 1200 190 L 700 90 C 600 110 470 100 430 60 C 400 30 396 -40 420 -70 Z', '#6f7650', 6); pen('M430 -20 q 60 14 110 -4 M428 24 q 60 16 116 0', 4); c.restore(); }
[[.62, 'clink'], [.86, 'clink'], [1.16, 'clink'], [1.28, 'hm'], [4.68, 'whoosh'], [4.98, 'boing'], [7.25, 'whistle'], [9.62, 'inhale'], [11.52, 'silence'], [12.0, 'turn'], [12.95, 'plop'], [14.72, 'end']].forEach(e => ev(...e));

// ---------- shots ----------
const SHOTS = [
  t => { cam(mix(960, 900, ease(t, 0, 1.7)), mix(540, 590, ease(t, 0, 1.7)), mix(1.05, 1.18, ease(t, 0, 1.7))); c.drawImage(sheets.plate, 0, 0); if (t > .15) eggless(t); if (t > 1.2) { const k = spring(t, 1.2, 20, 9); c.save(); c.translate(560, 420); c.rotate(-.15); c.scale(k, k); say('?', c, 0, 0, 260, '#c8202a'); c.restore(); } spoon(t); },
  t => { put('soi1'); const s = t - CUTS[1], up = ease(s, .5, .7), m = talk('thong', t); cam(560, 590 - 8 * s, 1.2 + .03 * s);
    thong({ mouth: m, look: s < .5 ? [0, .9] : [mix(0, .1, up), 0], lid: mix(.2, .55, up) + .18 * dip(s, 2.0, .2), blink: on(s, .5, .62, 1.62), hy: 10 * (1 - up) - 3 * m + 2 * Math.sin(s * 2.4), head: .02 * Math.sin(s * 3) * (m > 0) - .02 * (1 - up), brow: .5 * dip(s, 2.1, .3), tongue: s > 1.42 && s < 1.72 ? Math.sin(Math.PI * (s - 1.42) / .3) : 0, top: () => tuk({ blink: s < 1.9 || on(s, 2.4), look: -.4, sy: 1.5 * Math.sin(s * 3) }) }); },
  t => { put('soi2'); const s = t - CUTS[2], k = spring(s, .06, 13, 6.5), dx = 1000 * (1 - k), m = talk('phueak', t), lean = ease(s, 1.05, 1.3); cam(1330, 640, 1.13);
    thong({ look: [ease(s, .35, .5), 0], lid: .38, blink: on(s, 1.7), top: () => tuk({ look: .6, blink: on(s, 1.0) }) });
    c.save(); c.translate(dx, 0); phueak({ mouth: m, look: s < .95 ? [-1, .5] : s < 1.9 ? [mix(-1, .1, lean), 0] : [-1, 0], blink: on(s, .92, 2.15), brow: .4 + .8 * dip(s, .62, .16) + .7 * lean, big: .8 * dip(s, .65, .16) + .5 * lean, head: -.05 * k + .09 * lean + .06 * shake(s, .3), hx: -20 * lean, hy: 12 * lean - 7 * m, ears: .2 * shake(s, .3) - .12 * lean, breath: Math.sin(s * 3) }); c.restore();
    const peek = 120 - 40 * ease(s, 1.45, 1.8) + 150 * ease(s, 2.1, 2.25); jo({ dy: peek, look: [s < 1.95 ? -1 : 1, -.5], kind: 'o' }); },
  t => { put('teal'); const s = t - CUTS[3], m = talk('jo', t), sp = s > .92, z = mix(1.95, 2.12, ease(s, 0, 2.4)); cam(1034, 806, z);
    jo({ kind: sp ? 'talk' : 'o', open: sp ? m : .3 + .5 * Math.abs(Math.sin(s * 9)), look: s < .4 ? [.9, -.6] : s < .62 ? [-.9, 0] : s < .95 ? [.9, -.6] : [-.75, -.05], blink: on(s, .92, 1.5, 1.68, 1.84), yolk: .15 + .55 * ease(s, .2, 2.2) + .05 * Math.sin(s * 8), hx: sp ? 2 * Math.sin(s * 38) : 9 * Math.sin(s * 5), head: sp ? .02 * Math.sin(s * 30) : .05 * Math.sin(s * 5), hy: -3 * m, brow: sp ? .7 : .2, sweat: .3 + s * .8 });
    if (!sp) for (let i = 0; i < 3; i++) { const q = (s - i * .28) / .8; if (q > 0 && q < 1.1) { c.save(); c.translate(1225 + i * 20 + 40 * q, 850 - 210 * q); c.rotate(.2 * Math.sin(q * 8)); pen('M8 14 L 14 -34 L 42 -42 L 38 4', 5); fillO(0, 16, 11, 8, -.3); fillO(30, 6, 11, 8, -.3); c.restore(); } } },
  t => { const s = t - CUTS[4], sc = s < .25 ? .12 * ease(s, 0, .2) : clamp(ease(s, .25, .32)) * (1 - ease(s, 1.62, 1.78)), a = sc > .5 ? 1 : 0, f = Math.round(t * 12); put(a ? 'red' : 'ochre'); cam(548 + a * 7 * Math.sin(f * 2.3), 366 + a * 7 * Math.cos(f * 3.1) + (s < .25 ? -8 * ease(s, 0, .2) : 0), 2.2 + .22 * a, a * .012 * Math.sin(f * 1.7));
    thong({ squeeze: a, look: [0, -.8], lid: .6, brow: -a * .6, hy: a * 5, top: () => tuk({ scream: s < .25 ? 0 : sc, blink: s < .25, sx: a * 3 * Math.sin(f * 2.9), sy: s < .25 ? -7 * ease(s, 0, .2) : a * 3 * Math.cos(f * 2.1) }) });
    if (s > .25 && s < 1.75) { reset(); const j = () => { seed = hash('j' + f + seed); return R(-9, 9); }, k = spring(s, .25, 22, 10); c.save(); c.translate(400 + j(), 330 + j()); c.scale(k, k); say('ตุ๊ก', c, 0, 0, 250, '#ffe23a', INK, .17, -.12); c.restore(); if (s > .48) { const g = spring(s, .48, 22, 10) * (1 + .1 * s); c.save(); c.translate(1510 + j(), 350 + j()); c.scale(g, g); say('แก!!', c, 0, 0, 280, '#ffe23a', INK, .17, .1); c.restore(); } } },
  t => { put('ochre'); const s = t - CUTS[5], tu = ease(s, .46, .62), m = talk('jo', t), fall = clamp((s - 1.05) / .4), grin = s > 1.6 && s < 2.05, after = ease(s, 1.72, 1.95), z = mix(1, 1.07, ease(s, .5, 2.3)); cam(mix(960, 990, ease(s, .5, 2.3)), mix(540, 580, ease(s, .5, 2.3)), z);
    phueak({ look: [mix(.1, -1, tu), mix(0, .95, tu)], blink: on(s, .42, 2.62), brow: .9 * tu, big: .3 * tu, head: -.055 * tu + .01 * Math.sin(s * 2), hy: 8 * tu, hx: -8 * tu, breath: Math.sin(s * 2.4), ears: .05 * tu, mouth: s > 3.2 ? .35 : 0, sweat: 0 });
    thong({ look: [mix(0, 1, tu), mix(0, .7, tu)], lid: mix(.5, .34, tu), blink: on(s, .46, 2.0), head: .045 * ease(s, .52, .75), hy: 2 * Math.sin(s * 2.2), tongue: s > 2.7 && s < 3 ? Math.sin(Math.PI * (s - 2.7) / .3) : 0, top: () => tuk({ look: tu, sy: 2 * Math.sin(s * 3), blink: on(s, 1.4) }) });
    jo({ kind: s > 2.02 ? 'talk' : grin ? 'grin' : 'o', open: s > 2.02 ? m : .3, look: s < .8 ? [.9, -.7] : s < 1.0 ? [-1, -.3] : s < 1.15 ? [1, -.3] : s < 1.6 ? [0, 1] : [0, -.1], yolk: .7 + .4 * ease(s, .5, 1.05), gone: s >= 1.05, blink: on(s, 1.5, 2.7, 3.2), brow: .8 * after, hy: 14 * after - 3 * m, sweat: s * .6, head: -.03 * after, hx: 1.6 * Math.sin(s * 34) * (s > .6 && s < 1.6) });
    if (fall > 0 && fall < 1) { const y = 965 + 330 * fall * fall; flat(`M1040 ${y} q 10 -26 14 -30 q 16 24 12 36 q -14 14 -26 -6 Z`, '#ffb300', 4); }
    if (s > 1.45 && s < 2.05) { reset(); say('แปะ', c, 1010, 1030, 84, INK, '#fbf6ea', .2, -.08); } },
];
const reset = () => c.setTransform(1, 0, 0, 1, 0, 0);
async function prepare() { await document.fonts.load('80px Sri', 'ไข่'); await document.fonts.load('80px Sri', 'a!?'); sheet('plate', plate); sheet('soi1', soi('#d9b063', '#a8803c')); sheet('soi2', soi('#cf7f5c', '#9c5236')); sheet('ochre', soi('#e3bd3a', '#ad8a1c')); sheet('teal', () => paper('#4fa39b')); sheet('red', rays('#c9241f', 960, 470)); window.ready = true; }
function drawFrame(f) {
  const n = f >> 1, t = n * 2 / FPS; BOIL = (f >> 2) % 3; let i = 0; while (i < 5 && t >= CUTS[i + 1] - 1e-6) i++; c = main; reset(); c.globalAlpha = 1; SHOTS[i](t); reset(); tooth(c, (f >> 2) % 3);
  OUT.filter = 'url(#rough)'; OUT.drawImage(main.canvas, -4, -3, 1928, 1086); OUT.filter = 'none';
  const l = LINES.find(l => t >= l.at - .02 && t < l.end); if (l) say(l.text, OUT, l.x || 960, 1024, 78, '#fff', INK, .24);
  if (t > 14.45) { const k = ease(t, 14.45, 14.62); OUT.save(); OUT.translate(1010, 200); OUT.scale(mix(1.6, 1, k), mix(1.6, 1, k)); OUT.globalAlpha = k; say('ไข่ดาวหาย', OUT, 0, 0, 150, INK, '#fbf6ea', .19); OUT.restore(); }
}
prepare();
