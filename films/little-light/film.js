// film.js: the eleven shots of "Little Light". Every frame is a function of its number, so frames can be drawn in any order.
const FPS = 24, C = document.getElementById('c').getContext('2d'), EVENTS = [];
const CUTS = [0, 6.5, 12, 15.5, 20, 28.5, 34.5, 40, 44.5, 52, 56, 60], FRAMES = CUTS[11] * FPS;
const sound = (shot, s, type, v = 1) => EVENTS.push({ t: +(CUTS[shot] + s).toFixed(3), type, v });
const v2 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
function path2(t, ...k) { return [keys(t, ...k.map(q => [q[0], q[1][0]])), keys(t, ...k.map(q => [q[0], q[1][1]]))]; }
const blink = (s, ...at) => at.reduce((v, a) => Math.min(v, 1 - dip(s, a, .06)), 1);
const breathe = s => Math.sin(s * 2.4);

// ---------- walking: the feet stand still in the world, the body travels over them ----------
/** v units a second, slows down from t0 during D seconds, and always ends with both feet on the ground */
function Walk(v, stride, t0 = 99, D = 1) {
  const end = v * (t0 + D / 2), shift = t0 > 90 ? 0 : Math.ceil(end / stride - .55) * stride + .55 * stride - end;
  const dist = t => shift + v * (t < t0 ? t : t0 + Math.min(t - t0, D) - Math.min(t - t0, D) ** 2 / (2 * D)), speed = t => t < t0 ? 1 : clamp(1 - (t - t0) / D);
  return { dist, stride, stop: t0 + D, shift,
    pose(t, o = {}) {
      const d = dist(t), go = speed(t), lift = o.lift ?? 24, feet = [0, 1].map(i => {
        const u = (((d / stride + i * .5) % 1) + 1) % 1; let x, y = 0, a = 0;
        if (u < .6) { x = (.3 - u) * stride; a = u < .1 ? -.28 * (1 - u / .1) * go : u > .44 ? .5 * ((u - .44) / .16) ** 1.5 * go : 0; }
        else { const q = (u - .6) / .4, e = q * q * (3 - 2 * q); x = mix(-.3, .3, e) * stride; y = -lift * Math.sin(Math.PI * q) ** .9; a = mix(.5, -.28, e); }
        y -= a > 0 ? 36 * Math.sin(a) : 20 * Math.sin(-a); return [x + (i ? 9 : -9), y, a];
      });
      const ph = d / stride * TAU, low = Math.cos(2 * (ph - .5)), g = .35 + .65 * go, sw = Math.cos(ph - .15) * g;
      return { feet, hip: [0, HIP - 2 + 4.5 * low * g], lean: (o.lean ?? .05) * g + .018 * Math.sin(2 * ph) * g, head: (.026 * Math.sin(2 * ph - 1.1)) * g, hy: 2.6 * Math.cos(2 * (ph - .5) - 1.1) * g,
        hands: [[-94 - 34 * sw, -106 - 9 * Math.abs(sw)], [104 + 30 * sw, -108 - 9 * Math.abs(sw)]] };
    },
    prints(c, o, t, x0, from = -9, a = 1) { const d = dist(t); for (let i = 0; i < 2; i++) for (let k = from; k < 60; k++) { const at = stride * (k - i / 2); if (at < d - 4) { c.globalAlpha = a * clamp((d - at) / 14) * clamp(1 - (d - at - stride * 5) / (stride * 5)); footprint(c, o, x0 + at + .3 * stride + (i ? 9 : -9), i ? -4 : 3); } } c.globalAlpha = 1; },
    steps(shot, len, v) { for (let f = 0; f < len * FPS; f++) for (let i = 0; i < 2; i++) { const g = t => Math.floor(dist(t) / stride + i * .5); if (g((f + 1) / FPS) > g(f / FPS)) sound(shot, f / FPS, 'step', v); } },
  };
}
const SIT = { hip: [0, -26], lean: -.07, feet: [[80, -36, -1.12], [114, -33, -1.0]], hands: [[-26, -56], [66, -58]], elbows: [1, -1] };
const HUG = P => [bodyPoint(P, -34, -36), bodyPoint(P, 60, -36)];

/** The place where it sits down: used by shots 6 to 10, so tree and drifts always agree */
function place(c, cam, o) {
  tree(c, cam, o, 7, 560, -100, 760, .8); tree(c, cam, o, 4, -520, -112, 720, .78, -1); tree(c, cam, o, 9, 980, -80, 900, .88, -1);
  tree(c, cam, o, 6, -78, -10, 1060, 1);
}
function mound(c, o, k) { // snow that gathers round the sitting robot
  if (k < .03) return; const h = 34 * k; drift(c, o, `M-190 14 Q -150 ${8 - h * .5} -104 ${4 - h} Q -60 ${2 - h * 1.25} -14 ${6 - h * .9} Q 40 ${4 - h * .55} 92 ${6 - h * .95} Q 140 ${2 - h * 1.1} 176 ${8 - h * .4} Q 214 10 236 16 Q 20 48 -190 14 Z`, 4 - h * 1.2, 34, 1);
}

// ================= the shots. s = seconds inside the shot =================
const SHOTS = [];

// 1. Wide: a small light walks through the winter night
{ const w = Walk(104, 128); w.steps(0, 6.5, .35);
  SHOTS[0] = (c, s, f) => {
    const o = { time: 'night', t: s, moon: [-330, -520] }, x = -330 + w.dist(s), cam = { x: 40 + 22 * s, y: -330, z: mix(.60, .66, ease(s, 0, 7)) };
    backdrop(c, cam, o);
    for (const [k, X, Y, h, d, fl] of [[3, -980, -120, 760, .72, 1], [8, -620, -108, 860, .78, -1], [5, 330, -118, 780, .74, 1], [2, 880, -100, 900, .8, -1], [4, 1300, -110, 820, .76, 1]]) tree(c, cam, o, k, X, Y, h, d, fl);
    world(c, cam); w.prints(c, o, s, -330, -14); shadow(c, o, x, 2, 64, 300, .5); pool(c, x + 40, 6, 430, .55);
    robot(c, { x, ...w.pose(s), panelSnow: .16, open: blink(s, 1.4, 4.1) }, NIGHT);
    snow(c, cam, o, 170, 2.2, 70, -26, .8, .7, 2);
    tree(c, cam, o, 6, -1000, 210, 1700, 1.35); tree(c, cam, o, 11, 1500, 190, 1700, 1.35, -1);
    snow(c, cam, o, 46, 4.6, 130, -50, 1.3, .8, 3);
    finish(c, f, o);
    const a = ease(s, 1.7, 2.9) * (1 - ease(s, 5.0, 5.9)); if (a > 0) { c.globalAlpha = a; c.fillStyle = '#ffe3b0'; c.shadowColor = 'rgba(255,170,80,.75)'; c.shadowBlur = 34; c.textAlign = 'center'; c.font = "italic 118px 'Bitstream Charter','Charter',Georgia,serif"; c.letterSpacing = '5px'; c.fillText('Little Light', 1210, 330); c.shadowBlur = 0; c.globalAlpha = 1; c.letterSpacing = '0px'; }
    const k = 1 - ease(s, 0, 1.3); if (k > 0) { c.fillStyle = `rgba(4,6,14,${k})`; c.fillRect(0, 0, W, H); }
  }; }

// 2. Medium: a battery lamp goes out. Something calls
{ const w = Walk(118, 132, 2.55, .75); w.steps(1, 5.5, .8); sound(1, 2.05, 'lampoff'); sound(1, 4.45, 'chirp', .45);
  SHOTS[1] = (c, s, f) => {
    const o = { time: 'night', t: s + 6.5, moon: [-420, -430] }, x = w.dist(s), end = w.dist(9), cam = { x: mix(x + 60, end + 50, ease(s, 1.6, 3.6)), y: -222, z: mix(1.36, 1.62, ease(s, 1.9, 4.2)) };
    const p = w.pose(s), look = ease(s, 2.45, 2.95) * (1 - ease(s, 4.5, 4.8)), hear = ease(s, 4.52, 4.85), fl = s < 2.05 ? 1 : s < 2.45 ? (Math.floor(s * 24) % 4 < 2 ? .75 : .1) : 0;
    backdrop(c, cam, o);
    for (const [k, X, Y, h, d, fl2] of [[8, -300, -118, 700, .72, 1], [3, 190, -112, 780, .78, -1], [5, 640, -104, 760, .75, 1], [2, 960, -96, 900, .82, 1]]) tree(c, cam, o, k, X, Y, h, d, fl2);
    world(c, cam); w.prints(c, o, s, 0); shadow(c, o, x, 2, 70, 300); pool(c, x + 40, 6, 420, .5);
    robot(c, { x, ...p, zoom: cam.z, lean: p.lean + .05 * look - .03 * hear, head: p.head + .13 * look - .1 * hear + settle(s, 4.85, .05), hx: 5 * look + 6 * hear, hy: p.hy + 5 * look - 7 * hear, look: [mix(.35, .1, look) + .65 * hear, .95 * look - .1 * hear],
      hands: [p.hands[0], [mix(p.hands[1][0], 82, look * .9), mix(p.hands[1][1], -146, look * .9)]], worry: .85 * look, open: blink(s, 1.0, 3.7) * mix(1, 1.14, hear) * (1 - .12 * look), lamps: [1, 1, fl], light: s < 2.05 ? 1 : mix(.86, .8, fl), panelSnow: .24 }, NIGHT);
    snow(c, cam, o, 150, 3, 100, -40, 1, .75, 4); snow(c, cam, o, 26, 7, 190, -80, 1.6, .7, 5); finish(c, f, o);
  }; }

// 3. Detail: a small bird, half frozen
{ sound(2, .75, 'chirp', .8); sound(2, 1.05, 'chirp', .6); sound(2, 1.75, 'step', .9); sound(2, 2.6, 'chirp', .55);
  SHOTS[2] = (c, s, f) => {
    const o = { time: 'night', t: s + 12, moon: [-300, -300] }, cam = { x: 6, y: -70, z: mix(3.5, 3.75, ease(s, 0, 3.5)) }, near = ease(s, 1.0, 2.1);
    backdrop(c, cam, o); soften(c, 9); world(c, cam);
    { const q = c.createLinearGradient(0, -4, 0, 80); q.addColorStop(0, '#a3bbe0'); q.addColorStop(1, '#5673ad'); c.fillStyle = q; c.fill(P2('M-330 24 Q -190 -2 -80 4 Q 10 12 90 2 Q 210 -10 330 16 L330 160 L-330 160 Z')); c.strokeStyle = 'rgba(36,56,106,.7)'; c.lineWidth = 1.5; c.stroke(P2('M-330 24 Q -190 -2 -80 4 Q 10 12 90 2 Q 210 -10 330 16')); } pool(c, -120, 14, 420, .75 * near); glow(c, -230, -90, 330, '#ff9c40', .34 * near);
    const shake = Math.sin(s * 74) * (.55 + .45 * Math.sin(s * 7)) * mix(1, .45, near), up = ease(s, 1.95, 2.4), call = Math.max(dip(s, .8, .1), dip(s, 1.1, .09), dip(s, 2.65, .1));
    c.fillStyle = rgba('#1d2f5e', .4); c.fill(oval(26, 9, 40, 6));
    bird(c, { x: 14 + shake, y: 10, s: 1, dir: -1, puff: .9 + .06 * breathe(s * 1.6), legs: 0, beak: call, head: -.16 * up - .22 * call + .06 * Math.sin(s * 3), eye: mix(.45, 1.12, up) * (1 - dip(s, 1.55, .09)), frost: 1 - .25 * near, wing: .05 * Math.sin(s * 70) }, NIGHT);
    drift(c, o, 'M-58 26 Q -26 5 6 9 Q 34 2 62 13 Q 88 18 104 28 Q 20 44 -58 26 Z', 2, 34);
    for (const a of [.82, 1.12, 2.68]) { const q = (s - a) / .9; if (q > 0 && q < 1) { c.save(); c.filter = 'blur(9px)'; c.fillStyle = `rgba(215,230,250,${.42 * (1 - q)})`; c.fill(oval(-22 - 26 * q, -42 - 13 * q, 5 + 13 * q, 4 + 8 * q)); c.restore(); } }
    const st = ease(s, 1.4, 1.78); if (st > 0) { const bx = mix(-250, -128, st), by = 16 - 46 * Math.sin(Math.PI * clamp((s - 1.4) / .4)) * (st < 1); pipe(c, [[bx - 46, by - 330], [bx + 6, by - 150], [bx - 2, by - 26]], 21, NIGHT, NIGHT.iron, NIGHT.ironD); boot(c, bx, by, .3 * (1 - st), NIGHT); if (st >= 1) drift(c, o, `M${bx - 40} 22 Q${bx} 8 ${bx + 58} 18 Q${bx + 10} 40 ${bx - 40} 22 Z`, 6, 34); clumps(c, o, bx + 20, 14, s - 1.74, 9, 6, 42, 26); }
    snow(c, cam, o, 70, 5, 150, -60, 1, .8, 7); snow(c, cam, o, 12, 13, 260, -110, 2, .5, 8); finish(c, f, o);
  }; }

// 4. Face: the bird, its own battery, the bird again
{ sound(3, 3.55, 'nod');
  SHOTS[3] = (c, s, f) => {
    const o = { time: 'night', t: s + 15.5, moon: [-330, -520] }, cam = { x: 26 + 4 * s, y: -292, z: mix(2.62, 2.84, ease(s, 0, 4.5)) };
    const see = ease(s, .35, .75), self = ease(s, 1.75, 2.1) * (1 - ease(s, 2.85, 3.15)), yes = ease(s, 3.35, 3.75), nod = Math.sin(clamp((s - 3.5) / .7) * TAU) * (s < 4.2);
    backdrop(c, cam, o); tree(c, cam, o, 3, -340, -110, 800, .75); tree(c, cam, o, 5, 420, -110, 860, .75, -1); soften(c, 7); world(c, cam);
    robot(c, { zoom: cam.z, hip: [0, HIP + 1.2 * breathe(s)], lean: .07 * see, head: .12 * see - .1 * self + .05 * nod, hx: 9 * see - 8 * self, hy: 7 * see + 3 * self + 6 * Math.max(0, nod), look: [mix(.2, .95, see) - 1.0 * self, mix(0, .75, see) + .3 * self],
      open: mix(1, 1.13, see * (1 - self)) * blink(s, .5, 1.72, 3.2) * (1 - .14 * self), worry: (.95 * ease(s, .9, 1.4)) * (1 - yes), lamps: [1, 1, 0], light: .82, panelSnow: .3, hands: [[-100, -106], [104, -110]] }, NIGHT);
    snow(c, cam, o, 90, 4, 120, -45, 1, .75, 9); snow(c, cam, o, 14, 10, 220, -90, 1.8, .55, 10); finish(c, f, o);
  }; }

// 5. It kneels, lifts the bird, opens its chest and puts the bird next to the light
{ const BX = 172; [[.75, 'servo'], [1.95, 'soft'], [2.75, 'servo'], [3.75, 'chirp', .5], [4.62, 'latch'], [6.35, 'soft'], [7.18, 'close'], [7.6, 'warm']].forEach(e => sound(4, ...e));
  SHOTS[4] = (c, s, f) => {
    const o = { time: 'night', t: s + 20, moon: [-420, -520] }, down = ease(s, .45, 1.55) * (1 - ease(s, 2.65, 3.75)), cam = { x: keys(s, [.8, 92], [2.2, 100], [4.2, 42]), y: keys(s, [.8, -190], [1.8, -168], [2.8, -168], [4.2, -205]), z: keys(s, [.4, 1.3], [2.1, 1.42], [2.7, 1.42], [4.6, 1.78], [8.5, 1.86]) };
    const P = { ...REST, zoom: cam.z, hip: [22 * down, mix(HIP, -46, down) + 1.2 * breathe(s)], lean: .36 * down + .03 * ease(s, 7, 7.6), feet: [[mix(-26, -50, down), -9 * down, .3 * down], [mix(34, 58, down), 0, 0]], lamps: [1, 1, 0], panelSnow: .36 };
    const door = ease(s, 4.55, 5.15) * (1 - ease(s, 6.72, 7.2)), edge = [10 - 53 + Math.cos(door * 2.3) * 106, -84 + 6]; P.door = door;
    const slot = bodyPoint(P, 8, -51), cup = path2(s, [2.65, [BX, -12]], [3.75, [146, -196]], [5.25, [146, -190]], [6.35, [slot[0], slot[1]]]); cup[0] += 16 * Math.sin(Math.PI * clamp((s - 5.25) / 1.1)); cup[1] -= 26 * Math.sin(Math.PI * clamp((s - 5.25) / 1.1));
    const reach = ease(s, 1.1, 2.0), up = [[cup[0] - 36, cup[1] + 4], [cup[0] + 34, cup[1] + 4]], rest = [[-96, -108], [104, -112]], knob = bodyPoint(P, ...edge), hug = HUG(P);
    const spread = 26 * (1 - ease(s, 1.95, 2.45));
    P.hands = [path2(s, [1.1, rest[0]], [2.0, up[0]]), path2(s, [1.1, rest[1]], [2.0, up[1]])]; P.hands[0][0] -= spread * reach; P.hands[1][0] += spread * reach;
    P.hands[0] = v2(P.hands[0], knob, ease(s, 3.95, 4.5)); P.hands[0] = v2(P.hands[0], hug[0], ease(s, 7.2, 7.75)); P.hands[1] = v2(P.hands[1], [cup[0] - 16, cup[1] + 6], ease(s, 3.95, 4.5)); P.hands[1] = v2(P.hands[1], [96, -120], ease(s, 6.42, 6.9)); P.hands[1] = v2(P.hands[1], hug[1], ease(s, 7.1, 7.75));
    { const k = ease(s, 1.6, 2.1); P.palm = [[.35, k * (1 - ease(s, 3.9, 4.3))], [mix(Math.PI - .35, -.12, ease(s, 3.9, 4.5)) - 0 + mix(0, Math.PI - .5, ease(s, 5.3, 6.1)), k * (1 - ease(s, 6.45, 6.9))]]; }
    P.grip = .8 * ease(s, 2.0, 2.5) * (1 - ease(s, 6.4, 6.8)); const sad = 1 - ease(s, 3.4, 4.0);
    const shiver = Math.sin(s * 74) * 1.1 * (1 - ease(s, 6.3, 7.0)), look = ease(s, 3.55, 3.9) * (1 - ease(s, 5.3, 5.9)), B = { dir: -1, puff: mix(.9, .45, ease(s, 2.6, 4)), frost: 1 - ease(s, 2.8, 5.2), beak: dip(s, 3.8, .1), head: -.3 * look - .12 * dip(s, 3.8, .12), eye: keys(s, [2.4, .55], [3.4, 1.1], [6.6, 1], [7.5, .1]) * (1 - dip(s, 4.4, .07)), legs: 0 };
    if (s < 6.36) P.held = { ...B, x: cup[0] + shiver, y: cup[1] + 6 * (1 - ease(s, 2.4, 2.8)) }; else P.inside = { ...B, x: 8 + shiver * .5, hop: 0 };
    P.head = .2 * down * 1.1 + keys(s, [2.9, 0], [3.8, .07], [5.2, .05], [6.2, .12], [7.6, .15]) + .02 * Math.sin(s * 1.7); P.hx = 8 * down; P.hy = 3 * ease(s, 6, 7);
    P.look = path2(s, [0, [.9, .7]], [2.6, [.8, .8]], [3.7, [.9, .1]], [4.3, [.7, .3]], [4.7, [.1, .9]], [5.3, [.8, .3]], [6.3, [0, 1]]); P.worry = .8 * sad; P.open = blink(s, .4, 2.7, 4.35, 5.6) * (1 - .1 * down); P.happy = ease(s, 7.35, 7.75);
    P.light = .82 + .1 * door + .12 * ease(s, 7.2, 8);
    backdrop(c, cam, o); for (const [k, X, Y, h, d, q] of [[8, -430, -112, 760, .76, 1], [3, 470, -112, 760, .76, -1], [5, 700, -90, 900, .84, 1]]) tree(c, cam, o, k, X, Y, h, d, q);
    world(c, cam); for (const x of [-420, -354, -288, -222, -156, -90]) footprint(c, o, x, x % 4 ? 3 : -4); shadow(c, o, 0, 2, 74, 280); pool(c, 60, 8, 470, .55 + .15 * door);
    c.fillStyle = rgba('#1d2f5e', .38); c.fill(oval(BX, 1, 32, 6)); if (s < 2.65) { robot(c, P, NIGHT); } else robot(c, P, NIGHT);
    if (door > .02) { const [gx, gy] = bodyPoint(P, 10, -84); glow(c, gx, gy, 270, '#ffb052', .28 * door); }
    drift(c, o, `M${BX - 60} 9 Q ${BX - 24} -7 ${BX} -1 Q ${BX + 30} -10 ${BX + 66} 8 Q ${BX} 24 ${BX - 60} 9 Z`, -9, 16); clumps(c, o, cup[0], cup[1], s - 2.75, 8, 21, 26, 190);
    snow(c, cam, o, 150, 3.2, 120, -60, 1, .8, 11); snow(c, cam, o, 22, 8, 210, -110, 1.6, .6, 12); finish(c, f, o);
  }; }

// 6. Storm. The second lamp goes out, it sits down at the tree
{ const w = Walk(82, 96, 3.0, .8), X0 = 40 - w.dist(9); w.steps(5, 3.8, 1); sound(5, 2.1, 'lampoff'); sound(5, 4.95, 'sit');
  SHOTS[5] = (c, s, f) => {
    const o = { time: 'night', t: s * 1.0 + 30, storm: .85 }, sit = ease(s, 3.95, 5.0), x = X0 + w.dist(s), cam = { x: mix(x + 30, 60, ease(s, 1.5, 4.4)), y: mix(-215, -190, ease(s, 3, 5)), z: mix(1.04, 1.3, ease(s, 2, 5.6)) };
    const p = w.pose(s, { lean: .2, lift: 17 }), gust = Math.sin(s * 5.3) * .012 + Math.sin(s * 9.1) * .008, trip = dip(s, 2.5, .2), fl = s < 2.1 ? 1 : s < 2.5 ? (Math.floor(s * 24) % 4 < 2 ? .7 : .1) : 0;
    const P = { ...REST, x: x, zoom: cam.z, lamps: [1, fl, 0], light: mix(.85, .55, ease(s, 2.1, 2.7)), panelSnow: mix(.42, .62, s / 6), bodySnow: mix(.3, .5, s / 6), inside: { eye: .05, puff: .4 + .05 * breathe(s), dir: -1, x: 8 } };
    P.hip = v2([p.hip[0], p.hip[1] + 11 * trip], SIT.hip, sit); P.hip[1] += 4 * settle(s, 4.98, 1.4, 16, 7); P.lean = mix(p.lean + gust + .1 * trip, SIT.lean, ease(s, 3.7, 4.9)) + settle(s, 4.98, .03); P.head = mix(p.head + .1 + .12 * trip, .08, sit) + gust * 1.6 + settle(s, 5.02, .07); P.hy = p.hy + 4 * trip;
    P.feet = [0, 1].map(i => { const q = ease(s, 4.05 + i * .16, 4.85 + i * .16), a = p.feet[i], b = SIT.feet[i]; return [mix(a[0], b[0], q), mix(a[1], b[1], q) - 15 * Math.sin(Math.PI * q), mix(a[2], b[2], q)]; });
    P.hands = HUG(P); P.look = [mix(.6, .1, sit), mix(.35, .9, sit)]; P.open = mix(.62, .7, sit) * blink(s, 1.2, 2.45, 4.0); P.worry = .7;
    backdrop(c, cam, o); place(c, cam, o); world(c, cam); w.prints(c, o, s, X0, -5, .7); shadow(c, o, x, 2, 74, 160, .28); pool(c, x + 30, 6, 360, .5 * P.light); robot(c, P, NIGHT); mound(c, o, .4 * ease(s, 4.7, 6)); clumps(c, o, x + 60, 0, s - 4.92, 14, 31, 90, 30);
    snow(c, cam, o, 260, 2.4, 330, -900, 1, .55, 13); snow(c, cam, o, 90, 5, 420, -1300, 1.5, .5, 14); reset(c); c.fillStyle = 'rgba(150,180,225,.10)'; c.fillRect(0, 0, W, H); finish(c, f, o);
  }; }

const seated = (s, more = {}) => ({ ...REST, x: 40, ...SIT, ...more });
// 7. Close: the last lamp
{ [[1.35, 'lampoff'], [2.0, 'powerdown'], [3.75, 'droop']].forEach(e => sound(6, ...e));
  SHOTS[6] = (c, s, f) => {
    const o = { time: 'night', t: s + 36, storm: mix(.8, .55, s / 5.5) }, cam = { x: 44, y: -176, z: mix(1.92, 2.12, ease(s, 0, 5.5)) }, fl = s < 1.35 ? 1 : s < 2.0 ? (Math.floor(s * 24) % 5 < 2 ? .8 : .15) : 0, k = Math.floor(s * 24) % 7 < 2 && s > 1.6 && s < 2.9 ? .72 : 1;
    const drop = ease(s, 3.3, 4.1), life = 1 - .92 * ease(s, 2.3, 3.7), P = seated(s, { zoom: cam.z, lamps: [fl, 0, 0], light: (.62 - .5 * ease(s, 1.9, 3.5)) * k, life, panelSnow: mix(.62, .72, s / 5), bodySnow: mix(.5, .6, s / 5) });
    P.hip = [0, -26 + .9 * breathe(s) * (1 - drop)]; P.head = .1 + .11 * drop + settle(s, 4.05, .02); P.hy = 7 * drop; P.look = [keys(s, [.2, .1], [.7, 0], [2.0, 0]), .95]; P.open = keys(s, [0, .72], [2.4, .66], [2.75, .34], [2.95, .42], [3.6, .05]) * blink(s, .9); P.happy = 0; P.worry = .35 * (1 - ease(s, 1.5, 2.4));
    P.hands = [[-28 + 2.5 * Math.sin(s * 2.2) * (1 - drop), -58], [70, -60]]; P.inside = { eye: 0, dir: -1, x: 8, puff: .42 + .09 * Math.sin(s * 2.9), head: .16, hy: 2 };
    backdrop(c, cam, o); place(c, cam, o); world(c, cam); robot(c, P, NIGHT); mound(c, o, .5); snow(c, cam, o, 130, 4, 210, -330, 1, .62, 15); snow(c, cam, o, 26, 9, 280, -480, 1.8, .45, 16);
    reset(c); c.fillStyle = `rgba(8,12,30,${.3 * ease(s, 2, 4)})`; c.fillRect(0, 0, W, H); finish(c, f, o);
  }; }

const dead = { lamps: [0, 0, 0], light: .11, life: .07, open: 0, head: .21, hy: 7 };
const [DAY, DAYc] = canvas(W, H);
// 8. Wide: snow covers it, the night goes, the sun comes
SHOTS[7] = (c, s, f) => {
  const cam = { x: 90 + 6 * s, y: -300, z: mix(.74, .69, s / 4.5) }, cover = mix(.5, 1, ease(s, 0, 2.4)), P = seated(s, { ...dead, panelSnow: mix(.72, 1, ease(s, 0, 2.4)), bodySnow: mix(.6, 1, ease(s, 0, 2.4)), inside: { eye: 0, dir: -1, x: 8, puff: .4 + .05 * Math.sin(s * 3), head: .16 - .2 * ease(s, 3.3, 3.8) } }), day = ease(s, 1.3, 3.9);
  const go = (k, time, more) => { const o = { time, t: s * 1.6 + 40, ...more }, pal = TIME[time].pal; backdrop(k, cam, o); place(k, cam, o); world(k, cam); shadow(k, o, 40, 4, 92, 240, .34); robot(k, P, pal); mound(k, o, cover); snow(k, cam, o, 200, 2.4, 100, -60, 1, .75 * (1 - ease(s, 1.4, 3.4)) + .1, 17); return o; };
  let o = go(c, 'night', { storm: .5 * (1 - ease(s, 0, 1.8)), moon: [mix(-200, 60, s / 4.5), mix(-430, -250, s / 4.5)] });
  if (day > 0) { o = go(DAYc, 'dawn', { sun: ease(s, 1.3, 5.2), sunX: 330 }); reset(c); c.globalAlpha = day; c.drawImage(DAY, 0, 0); c.globalAlpha = 1; } if (s > 2.2) { // the world wakes first: birds far away, snow slips from a branch
    reset(c); for (let i = 0; i < 5; i++) { const q = s - 2.2, x = 1330 - 120 * q + i * 46 + 14 * Math.sin(i * 2.1), y = 215 - 24 * q + Math.abs(i - 2) * 24 + 5 * Math.sin(q * 3 + i), w = 12 * Math.sin(q * 15 + i * 1.3); c.strokeStyle = `rgba(40,38,66,${.85 * ease(s, 2.2, 2.9)})`; c.lineWidth = 3.4; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 15, y - w); c.quadraticCurveTo(x - 6, y - 4, x, y); c.quadraticCurveTo(x + 6, y - 4, x + 15, y - w); c.stroke(); }
    world(c, cam); clumps(c, { time: 'dawn' }, 226, -866, s - 2.9, 26, 71, 34, 860);
  }
  finish(c, f, { day });
};

// 9. The bird climbs out, calls, and sweeps the snow off the panel
{ const SW = [4.35, 5.0, 5.65]; [[.75, 'latch'], [1.45, 'soft'], [2.25, 'chirp', .8], [2.5, 'chirp', .9], [3.2, 'flap'], ...SW.flatMap(a => [[a, 'flap'], [a + .12, 'fall']]), [6.45, 'glint'], [6.95, 'lampon', 0]].forEach(e => sound(8, ...e));
  SHOTS[8] = (c, s, f) => {
    const o = { time: 'dawn', t: s + 45, sunX: 640 }, cam = { x: keys(s, [2.7, 92], [4.1, 60]), y: keys(s, [2.7, -192], [4.1, -262]), z: keys(s, [0, 2.0], [2.7, 2.12], [4.15, 1.9], [7.4, 2.02]) }, X = 40;
    const P = seated(s, { ...dead, zoom: cam.z, bodySnow: 1, inside: null }), wake = ease(s, .15, .5); P.door = .5 * ease(s, .62, 1.0) + .02 * dip(s, .5, .07) + settle(s, 1.0, .05); P.panelSnow = 1; P.panelX = keys(s, [SW[0] + .02, 106], [SW[0] + .3, 42], [SW[1] + .02, 42], [SW[1] + .3, -28], [SW[2] + .02, -28], [SW[2] + .3, -108]);
    P.lamps = [ease(s, 6.95, 7.08), 0, 0]; P.light = .11 + .16 * ease(s, 6.95, 7.4); P.life = .07; P.glint = s > 6.3 ? (s - 6.3) / .75 : -1; P.head += .012 * settle(s, 4.05, 1.5) + SW.reduce((a, t) => a + settle(s, t, .02), 0);
    let B = null; const lap = [96, -52]; // the places of the bird, in robot units
    if (s < 1.28) P.inside = { dir: 1, x: 8 + 4 * wake, eye: keys(s, [.15, 0], [.4, 1]) * (1 - dip(s, .55, .05)), head: .1 * Math.sin(s * 9) * wake - .1 * wake, puff: .4 * (1 - wake), hx: 5 * dip(s, .68, .09), hop: 0 };
    else if (s < 3.15) { const q = clamp((s - 1.28) / .42), a = bodyPoint(P, 12, -51), e = q * q * (3 - 2 * q), turn = s > 1.95, call = Math.max(dip(s, 2.27, .08), dip(s, 2.52, .09)); B = { x: mix(a[0], lap[0], e), y: mix(a[1], lap[1], e) - 34 * Math.sin(Math.PI * q), dir: turn ? -1 : 1, wing: .9 * Math.sin(Math.PI * q) * Math.abs(Math.sin(q * 9)), legs: q > .3, beak: call, head: turn ? -.42 * ease(s, 1.95, 2.15) - .15 * call + .3 * ease(s, 2.72, 2.85) * (1 - ease(s, 2.95, 3.05)) : -.05, eye: 1 - dip(s, 1.95, .06) - dip(s, 2.8, .05), rot: .05 * call }; B.y += 5 * dip(s, 3.08, .08); }
    else { const to = headPoint(P, 128, -158), q = clamp((s - 3.15) / .85), e = q * q * (3 - 2 * q), side = [128, 64, -4, -78], at = keys(s, [SW[0], side[0]], [SW[0] + .3, side[1]], [SW[1], side[1]], [SW[1] + .3, side[2]], [SW[2], side[2]], [SW[2] + .3, side[3]], [6.15, side[3]], [6.5, -40]);
      const sweep = Math.max(...SW.map(t => dip(s, t + .1, .15))), h = headPoint(P, at, -157), flap = Math.sin((s - 3.15) * 46); 
      if (q < 1) B = { x: mix(lap[0], to[0], e) + 70 * Math.sin(Math.PI * q), y: mix(lap[1], to[1], e) - 40 * Math.sin(Math.PI * q), dir: q < .45 ? 1 : -1, wing: .5 + 1.05 * flap, legs: 0, rot: -.25 * Math.sin(Math.PI * q), eye: 1 };
      else B = { x: h[0], y: h[1] - 9 * sweep, dir: s > 6.4 ? 1 : -1, wing: sweep * (.55 + 1.0 * Math.sin(s * 34)), rot: .2 * sweep, head: s > 6.4 ? .42 * ease(s, 6.6, 6.9) : .16 * sweep + .08 * Math.sin(s * 5), legs: 1, eye: 1 - dip(s, 6.42, .05), beak: 0 }; }
    backdrop(c, cam, o); place(c, cam, o); soften(c, 2.5); world(c, cam); shadow(c, o, X, 4, 92, 240, .4); robot(c, P, DAWN); mound(c, o, 1);
    c.save(); c.translate(X, 0); if (B) bird(c, B, DAWN); SW.forEach((t, i) => { const h = headPoint(P, [78, 10, -66][i], -160); clumps(c, o, h[0], h[1], s - t - .08, 26, 50 + i, 42, h[1] * -1 + 4, -70); }); c.restore();
    snow(c, cam, o, 34, 3, 40, -14, 1, .5, 18); finish(c, f, o);
  }; }

// 10. The lamps come back, the eyes open and find the bird
{ [[.35, 'lampon', 1], [.8, 'lampon', 2], [1.2, 'powerup'], [2.55, 'chirp', .9], [2.8, 'chirp', 1]].forEach(e => sound(9, ...e));
  SHOTS[9] = (c, s, f) => {
    const o = { time: 'dawn', t: s + 53, sunX: 640 }, cam = { x: 56, y: -272, z: mix(1.95, 2.2, ease(s, 0, 4)) }, up = ease(s, 2.0, 2.45), full = ease(s, .5, 1.8), P = seated(s, { zoom: cam.z, lamps: [1, ease(s, .35, .47), ease(s, .8, .92)], light: mix(.27, 1, full), inside: null });
    P.life = keys(s, [1.1, .07], [1.25, .8], [1.33, .3], [1.5, 1]); P.open = keys(s, [1.15, 0], [1.4, .35], [1.6, .3], [1.9, 1], [2.2, 1.14]) * blink(s, 1.98); P.head = .21 - .23 * ease(s, 1.45, 2.05) - .05 * up + .04 * settle(s, 2.05, 1) + .05 * Math.sin(s * 3) * ease(s, 3, 3.4); P.hy = 7 - 9 * ease(s, 1.45, 2.05); P.look = [mix(.1, .28, up), mix(.6, -1, up)]; P.happy = ease(s, 2.95, 3.25);
    P.bodySnow = 1 - .75 * ease(s, 1.7, 1.95); P.door = .5 * (1 - ease(s, 2.9, 3.5)); const hop = Math.abs(Math.sin((s - 3.1) * 8)) * 6 * (s > 3.1 && s < 3.9), call = Math.max(dip(s, 2.57, .08), dip(s, 2.83, .09));
    P.hands = [v2(SIT.hands[0], [-30, -62], up), v2(SIT.hands[1], [84, -84], up)]; P.onHead = { x: 46, y: -157 - hop, dir: s < 1.72 ? 1 : -1, rot: .22 * ease(s, 1.72, 2.1), head: .3 * ease(s, 0, .4) + .25 * ease(s, 1.7, 2.1) - .2 * call, beak: call, eye: 1 - dip(s, 1.72, .06) - dip(s, 3.3, .07), wing: .5 * call + .35 * (hop / 6) };
    backdrop(c, cam, o); place(c, cam, o); soften(c, 5); world(c, cam); robot(c, P, DAWN); clumps(c, o, 40 - 80, -200, s - 1.72, 14, 61, 34, 190, -50); clumps(c, o, 40 + 84, -196, s - 1.72, 12, 62, 28, 190, 60); mound(c, o, .9); snow(c, cam, o, 26, 3.4, 36, -12, 1, .5, 19); finish(c, f, o);
  }; }

// 11. Wide: they go on together
{ const w = Walk(112, 128); w.steps(10, 4, .4); sound(10, .9, 'chirp', .5); sound(10, 1.15, 'chirp', .4);
  SHOTS[10] = (c, s, f) => {
    const o = { time: 'dawn', t: s + 57, sunX: 380 }, x = -250 + w.dist(s), cam = { x: 60 + 26 * s, y: mix(-300, -350, ease(s, 0, 4)), z: mix(.72, .62, ease(s, 0, 4.4)) }, p = w.pose(s);
    backdrop(c, cam, o); for (const [k, X, Y, h, d, fl] of [[4, -700, -112, 760, .74, 1], [6, -420, -60, 980, .94, 1], [9, 760, -108, 800, .78, -1], [3, 1150, -110, 760, .76, 1]]) tree(c, cam, o, k, X, Y, h, d, fl);
    world(c, cam); w.prints(c, o, s, -250, -3); shadow(c, o, x, 2, 66, 330, .5); pool(c, x + 40, 6, 300, .3);
    robot(c, { x, ...p, happy: 1, look: [.4, 0], onHead: { x: 0, y: -157, dir: 1, head: .12 * Math.sin(s * 5), beak: Math.max(dip(s, .92, .09), dip(s, 1.17, .09)), wing: .8 * dip(s, 1.9, .2) * Math.abs(Math.sin(s * 22)) } }, DAWN);
    snow(c, cam, o, 60, 2.6, 36, -12, 1, .5, 20); finish(c, f, o);
    const k = ease(s, 3.05, 3.92); if (k > 0) { c.fillStyle = `rgba(8,8,18,${k})`; c.fillRect(0, 0, W, H); }
  }; }

function drawFrame(f) { const t = f / FPS; let i = 0; while (i < SHOTS.length - 1 && t >= CUTS[i + 1] - 1e-6) i++; reset(C); C.globalAlpha = 1; C.globalCompositeOperation = 'source-over'; C.filter = 'none'; SHOTS[i](C, t - CUTS[i], f); }
