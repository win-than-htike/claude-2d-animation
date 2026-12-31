// cast2.js: the soi gang, rough version. Thin shaky pen line, plain flat colour, big human bodies, small tired faces.
const c = document.getElementById('c').getContext('2d'), INK = '#0d0a0a', TAU = Math.PI * 2;
let seed = 1; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const wave = () => { const a = [...Array(4)].map(() => [rnd() * TAU, .5 + rnd()]); return u => a.reduce((s, [p, k], i) => s + Math.sin(u * k * (i + 1) * .021 + p) / (i + 1.3), 0) / 1.6; };
/** A pen line along an SVG path: it shakes a little, gets thick and thin, and thins out at open ends */
function pen(d, w = 5, col = INK) {
  for (const part of d.match(/M[^M]+/g)) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', part); const L = e.getTotalLength(), closed = /Z\s*$/i.test(part), a = wave(), b = wave(), k = wave(), n = Math.max(3, Math.round(L / 3));
    c.strokeStyle = col; c.lineCap = 'round'; let q = null; for (let i = 0; i <= n; i++) { const s = L * i / n, p = e.getPointAtLength(s), end = closed ? 1 : Math.min(1, .35 + Math.min(s, L - s) / 26), j = Math.min(1.5, L / 90); const h = [p.x + a(s) * j, p.y + b(s) * j]; if (q) { c.lineWidth = Math.max(1.8, w * (1 + .34 * k(s)) * end); c.beginPath(); c.moveTo(...q); c.lineTo(...h); c.stroke(); } q = h; }
  }
}
function flat(d, fill, w = 5, inside) { const p = new Path2D(d); c.fillStyle = fill; c.fill(p); if (inside) { c.save(); c.clip(p); inside(); c.restore(); } if (w) pen(d, w); }
const O = (x, y, a, b = a) => `M${x - a} ${y} A${a} ${b} 0 1 1 ${x + a} ${y} A${a} ${b} 0 1 1 ${x - a} ${y} Z`;
const drop = (x, y, s = 1) => pen(`M${x} ${y - 15 * s} C ${x + 3 * s} ${y - 6 * s} ${x + 9 * s} ${y} ${x + 8 * s} ${y + 7 * s} C ${x + 6 * s} ${y + 15 * s} ${x - 7 * s} ${y + 14 * s} ${x - 7 * s} ${y + 6 * s} C ${x - 7 * s} ${y} ${x - 3 * s} ${y - 6 * s} ${x} ${y - 15 * s} Z`, 3.2);
const hairs = (x, y, n, s, dx, dy) => { for (let i = 0; i < n; i++) { const a = x + (rnd() - .5) * s, b = y + (rnd() - .5) * s * .7; pen(`M${a} ${b} l${dx * (.6 + rnd())} ${dy * (.6 + rnd())}`, 2.6); } };

function phueak() {
  const skin = '#e9c9bb', pink = '#d99a94';
  flat('M905 1100 C 905 900 1000 800 1190 742 C 1300 712 1520 712 1630 742 C 1820 800 1925 905 1935 1100 Z', skin, 6);
  pen('M1080 930 C 1064 990 1062 1040 1070 1090 M1762 930 C 1780 990 1782 1040 1776 1090', 5); pen('M1190 985 C 1260 1030 1350 1028 1404 990 M1420 990 C 1480 1030 1580 1026 1650 980', 4.6); pen('M1412 1000 L 1411 1090', 3.6);
  // horns of a water buffalo: flat, wide, heavy
  flat('M1310 392 C 1190 352 1070 372 1000 262 C 980 296 984 352 1020 396 C 1080 470 1200 470 1296 462 Z', '#6f666b', 5.5, () => { }); flat('M1520 392 C 1640 352 1756 372 1830 262 C 1850 296 1846 352 1810 396 C 1750 470 1630 470 1534 462 Z', '#6f666b', 5.5);
  pen('M1062 372 q -4 30 -26 48 M1118 384 q 2 34 -20 66 M1180 384 q 6 38 -8 78 M1240 386 q 8 36 0 76 M1768 372 q 4 30 26 48 M1712 384 q -2 34 20 66 M1650 384 q -6 38 8 78 M1590 386 q -8 36 0 76', 3.6);
  flat('M1284 480 C 1210 460 1130 490 1096 556 C 1160 580 1240 564 1282 528 Z', skin, 5); flat('M1546 480 C 1620 460 1700 490 1734 556 C 1670 580 1590 564 1548 528 Z', skin, 5); pen('M1250 500 q -60 4 -98 40 M1580 500 q 60 4 98 40', 3.4);
  // head: one long lump
  flat('M1290 420 C 1300 366 1360 352 1414 352 C 1470 352 1530 366 1540 420 C 1554 500 1546 566 1578 640 C 1618 740 1560 850 1414 852 C 1268 850 1210 740 1252 640 C 1284 566 1276 500 1290 420 Z', skin, 6, () => { c.fillStyle = pink; c.fill(new Path2D('M1236 690 C 1270 620 1560 620 1594 690 C 1640 780 1560 850 1414 850 C 1268 850 1190 780 1236 690 Z')); });
  pen('M1254 676 C 1310 636 1370 646 1414 642 C 1470 646 1530 640 1578 678', 4); pen('M1322 868 C 1380 896 1450 896 1512 866 M1350 902 q 64 22 128 -2', 4);
  flat('M1376 372 C 1356 330 1382 312 1398 344 C 1396 300 1424 292 1428 340 C 1446 304 1474 320 1452 374 C 1440 398 1430 392 1416 422 C 1406 394 1388 398 1376 372 Z', '#f5ead2', 4.4);
  // face: everything too small and too close together, looking sideways
  c.fillStyle = '#fff'; for (const x of [1372, 1452]) { flat(`M${x - 27} 532 C ${x - 14} 510 ${x + 14} 508 ${x + 27} 530 C ${x + 14} 546 ${x - 14} 548 ${x - 27} 532 Z`, '#fff', 4.4); c.fillStyle = INK; c.beginPath(); c.arc(x - 13, 528, 9.5, 0, TAU); c.fill(); }
  pen('M1340 516 C 1358 494 1384 492 1402 506 M1424 506 C 1442 490 1470 494 1486 514', 5); pen('M1338 484 q 30 -30 64 -18 M1424 464 q 34 -10 62 20', 7); pen('M1348 558 q 24 12 46 0 M1430 558 q 24 12 46 -2 M1356 572 q 16 6 28 2', 3.2); pen('M1376 440 q 38 -10 74 2 M1384 424 q 30 -8 58 0', 3.4);
  c.fillStyle = INK; for (const [x, r] of [[1352, .4], [1476, -.4]]) { c.beginPath(); c.ellipse(x, 700, 19, 11, r, 0, TAU); c.fill(); }
  flat('M1376 762 C 1392 748 1436 748 1456 760 C 1462 800 1444 824 1418 824 C 1390 824 1372 800 1376 762 Z', '#5d0f14', 4.6, () => { c.fillStyle = '#d8232e'; c.fill(new Path2D(O(1418, 822, 25, 26))); c.fillStyle = '#fff'; c.fillRect(1390, 748, 24, 17); c.fillRect(1418, 748, 22, 17); }); pen('M1364 752 q -8 -8 -8 -16 M1468 750 q 8 -8 6 -16', 3.4);
  for (const [x, y, s] of [[1322, 470, 1], [1516, 580, 1.1], [1308, 612, .9], [1240, 830, 1], [1600, 800, 1.1], [1130, 860, 1], [1700, 860, 1]]) drop(x, y, s);
  // the checked cloth over one shoulder
  const cl = 'M1562 738 C 1620 742 1690 764 1732 790 C 1722 890 1700 1000 1712 1100 L 1546 1100 C 1550 980 1548 860 1562 738 Z'; flat(cl, '#b3202b', 5.5, () => { c.strokeStyle = 'rgba(255,240,230,.75)'; c.lineWidth = 11; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(1572 + i * 38, 720); c.quadraticCurveTo(1556 + i * 38, 900, 1556 + i * 38, 1100); c.stroke(); } for (let j = 0; j < 10; j++) { c.beginPath(); c.moveTo(1530, 752 + j * 40); c.quadraticCurveTo(1640, 762 + j * 40, 1760, 800 + j * 38); c.stroke(); } });
}
function thong() {
  const skin = '#6f7650', pale = '#cfc48f', spot = '#d9b53c';
  flat('M60 1100 C 56 930 140 830 330 780 L 760 780 C 930 830 1010 930 1006 1100 Z', skin, 6);
  flat('M430 780 C 450 880 480 960 546 1040 C 610 960 650 880 668 780 Z', pale, 0); pen('M452 850 q 90 26 192 0 M474 904 q 72 20 148 0 M500 956 q 46 14 94 0', 3.2);
  flat('M180 840 C 250 800 330 780 420 764 C 440 880 470 980 512 1100 L 130 1100 C 126 990 140 900 180 840 Z', '#f0661a', 5.5); flat('M912 840 C 844 800 762 780 676 764 C 656 880 624 980 580 1100 L 960 1100 C 966 990 952 900 912 840 Z', '#f0661a', 5.5);
  // head: a flat shovel on a neck as wide as the head
  flat('M396 800 C 410 740 404 690 392 640 C 352 590 330 520 372 460 C 410 412 480 396 548 396 C 616 396 690 412 726 460 C 768 520 746 590 706 640 C 694 690 690 740 702 800 C 640 836 460 836 396 800 Z', skin, 6, () => { c.fillStyle = pale; c.fill(new Path2D('M430 680 C 480 706 620 706 668 680 C 660 740 660 800 670 850 L 428 850 C 440 800 440 740 430 680 Z')); c.fillStyle = spot; for (const [x, y] of [[404, 700], [418, 750], [690, 706], [680, 760], [398, 560], [704, 556], [380, 520], [722, 512], [520, 416], [572, 414], [546, 430]]) c.fill(new Path2D(O(x, y, 9, 7))); });
  pen('M440 730 q 106 30 220 0 M448 768 q 100 26 204 0 M456 802 q 92 20 188 0', 4);
  flat('M414 548 C 440 494 654 494 684 548 C 722 620 660 690 548 692 C 436 690 376 620 414 548 Z', '#7d855c', 0); pen('M414 548 C 376 620 436 690 548 692 C 660 690 722 620 684 548', 4.6); pen('M404 622 C 460 650 520 648 550 640 C 590 648 640 650 694 620', 5.5); c.fillStyle = INK; for (const x of [520, 578]) { c.beginPath(); c.ellipse(x, 556, 7, 10, x < 540 ? .5 : -.5, 0, TAU); c.fill(); } pen('M394 616 q -10 6 -8 18 M704 614 q 12 6 8 18 M528 664 q 22 8 42 0', 3.4);
  // eyes of a man who has waited at the soi mouth since 5 in the morning
  for (const [x, m] of [[466, 1], [632, -1]]) { flat(`M${x - 38} 494 L ${x + 38} 492 C ${x + 30} 520 ${x - 30} 522 ${x - 38} 494 Z`, '#f4ecc8', 4); c.fillStyle = INK; c.beginPath(); c.arc(x + 4, 500, 9, 0, Math.PI); c.fill(); pen(`M${x - 46} 494 L ${x + 46} 491`, 7); pen(`M${x - 36} 474 q 36 -18 72 0`, 4); pen(`M${x - 32} 532 q 32 14 60 0 M${x - 24} 545 q 24 10 44 0`, 3.4); }
  pen('M430 446 L 502 452 M596 452 L 668 446', 8); pen('M538 470 q -6 14 0 26 M558 470 q 6 14 0 26', 3.4);
  pen('M552 642 C 556 690 540 716 548 746 M548 746 q -6 16 -24 22 M548 746 q 8 16 26 18', 10); pen('M552 642 C 556 690 540 716 548 746 M548 746 q -6 16 -24 22 M548 746 q 8 16 26 18', 5, '#5a77c9');
  // arms crossed
  flat('M980 960 C 900 920 720 930 560 966 C 520 976 516 1016 548 1034 C 700 1060 860 1080 1000 1100 L 1020 1040 Z', skin, 5.5); flat('M80 980 C 170 930 330 938 556 990 C 650 1006 720 996 750 1010 C 776 1030 768 1064 730 1068 C 540 1090 300 1100 60 1110 Z', skin, 5.5);
  pen('M700 1002 q 26 8 22 26 M716 1022 q 20 8 14 24 M640 1006 q 20 2 40 -2', 3.8); c.fillStyle = spot; for (const [x, y] of [[180, 990], [240, 1020], [320, 990], [400, 1030], [840, 970], [900, 1000]]) c.fill(new Path2D(O(x, y, 11, 8)));
  c.save(); c.translate(822, 884); c.rotate(.06); flat('M-50 -34 L 50 -34 L 50 36 L -50 36 Z', '#fbf6e6', 4); c.fillStyle = INK; c.font = '54px Sri'; c.textAlign = 'center'; c.fillText('๑๓', 0, 18); c.restore();
}
function jo() {
  const fur = '#8d7657', face = '#dfa392';
  flat('M838 1100 C 838 1010 880 962 960 946 L 1092 946 C 1170 962 1216 1010 1216 1100 Z', fur, 5.5); hairs(910, 1040, 8, 60, 3, 16); hairs(1150, 1040, 8, 60, -3, 16);
  flat('M902 800 C 868 780 846 806 854 838 C 862 868 890 870 906 852 Z', face, 4.6); flat('M1152 800 C 1186 780 1208 806 1200 838 C 1192 868 1164 870 1148 852 Z', face, 4.6);
  flat('M894 820 C 880 712 930 656 984 648 L 972 612 L 1006 634 L 1026 594 L 1042 634 L 1078 610 L 1070 650 C 1126 660 1174 716 1160 820 C 1164 916 1104 966 1028 968 C 950 966 888 916 894 820 Z', fur, 5.5);
  hairs(940, 700, 6, 46, -5, 14); hairs(1116, 700, 6, 46, 5, 14);
  flat('M926 800 C 914 736 974 716 1026 752 C 1078 716 1140 736 1128 800 C 1140 890 1090 948 1028 950 C 964 948 914 890 926 800 Z', face, 4.4);
  for (const x of [992, 1064]) { flat(O(x, 798, 21, 18), '#fff', 4); c.fillStyle = INK; c.beginPath(); c.arc(x + 13, 791, 6.5, 0, TAU); c.fill(); }
  pen('M966 768 q 24 -14 48 4 M1042 772 q 24 -18 48 -4', 6); pen('M972 826 q 20 10 38 0 M1046 826 q 20 10 38 0 M978 838 q 14 6 26 0 M1052 838 q 14 6 26 0', 3); pen('M1010 744 q 16 -6 34 0 M1014 732 q 12 -5 26 0', 3);
  c.fillStyle = INK; c.fillRect(1020, 846, 5, 5); c.fillRect(1032, 846, 5, 5); pen('M978 862 C 964 890 966 910 978 926 M1080 862 C 1094 890 1090 910 1078 926', 3.6);
  // whistles, very innocent, with egg yolk on his chin
  flat('M1016 888 C 1022 874 1040 874 1046 888 C 1048 904 1016 904 1016 888 Z', '#3a0a0c', 4); pen('M1006 880 l -9 -4 M1006 890 l -11 1 M1056 880 l 9 -4 M1056 890 l 11 1', 3);
  flat('M1034 912 C 1048 906 1066 912 1064 924 C 1064 934 1056 932 1055 944 C 1054 954 1044 954 1044 942 C 1042 932 1026 928 1034 912 Z', '#ffb300', 3.8); pen('M1050 917 q 6 0 7 4', 2.4, '#fff');
  c.fillStyle = INK; c.font = '64px Sri'; c.save(); c.translate(1196, 640); c.rotate(.12); c.scale(1.25, 1.25); pen('M8 14 L 14 -34 L 42 -42 L 38 4', 5); c.beginPath(); c.ellipse(0, 16, 11, 8, -.3, 0, TAU); c.ellipse(30, 6, 11, 8, -.3, 0, TAU); c.fill(); c.restore();
  for (const [x, y, s] of [[944, 770, .9], [950, 850, 1], [1108, 776, .9], [1010, 682, 1], [1062, 694, .8], [900, 1000, 1]]) drop(x, y, s);
}
function tuk() {
  const skin = '#8ba0ad', dot = '#c8602f'; c.save(); c.translate(548, 330); c.rotate(-.04);
  flat('M-46 74 C -54 20 -34 -4 0 -4 C 34 -4 54 20 48 74 Z', skin, 4.4);
  flat('M-40 34 C -80 30 -98 -6 -96 -52 C -92 -62 -80 -62 -78 -52 C -76 -18 -62 2 -34 8 Z', skin, 4.2); flat('M40 34 C 80 30 98 -6 98 -48 C 94 -60 82 -60 80 -48 C 76 -18 62 2 34 8 Z', skin, 4.2); pen('M-92 -56 l -14 -16 M-87 -60 l -3 -20 M-81 -56 l 10 -16 M84 -54 l -10 -16 M89 -56 l 3 -20 M95 -52 l 14 -14', 5);
  flat('M-74 -62 C -84 -116 -48 -138 0 -138 C 48 -138 84 -116 74 -62 C 82 -10 46 16 0 16 C -46 16 -82 -10 -74 -62 Z', skin, 4.8);
  c.fillStyle = dot; for (const [x, y] of [[-10, -122], [14, -112], [-62, -40], [62, -44], [-58, -14], [58, -18], [-22, 40], [16, 30], [6, 56]]) c.fill(new Path2D(O(x, y, 6, 5)));
  for (const x of [-34, 34]) { flat(O(x, -92, 19, 21), '#f0d050', 4.2); pen(`M${x} -107 L ${x} -77`, 5); } pen('M-60 -116 L -20 -108 M60 -116 L 20 -108', 5.5); pen('M-8 -90 q 8 -8 16 0 M-6 -102 q 6 -5 12 0', 3);
  flat('M-46 -54 C -20 -66 20 -66 46 -54 C 54 -14 30 8 0 8 C -30 8 -54 -14 -46 -54 Z', '#5d0f14', 4.4, () => { c.fillStyle = '#d8232e'; c.fill(new Path2D(O(0, 6, 28, 26))); }); pen('M0 -58 C -3 -44 -5 -36 0 -33 C 5 -36 3 -44 0 -58', 4); pen('M-40 -54 l5 9 l6 -11 l6 10 M40 -54 l-5 9 l-6 -11 l-6 10', 3); pen('M-60 -44 q -8 16 0 30 M60 -44 q 8 16 0 30', 3);
  for (const [x, y] of [[-66, -80], [66, -78]]) drop(x, y, .7);
  pen('M-128 -96 q -10 10 -2 20 q 8 10 -2 22 M-146 -60 q -8 10 0 20 M128 -92 q 10 10 2 20 q -8 10 2 22 M146 -58 q 8 10 0 20 M-52 -166 l -8 -20 M0 -170 l 0 -24 M52 -166 l 8 -20', 4); c.restore();
}
async function draw() {
  await document.fonts.load('80px Sri', 'ไข่'); await document.fonts.load('80px Sri', 'a');
  c.fillStyle = '#e3b81c'; c.fillRect(0, 0, 1920, 1080);
  phueak(); thong(); jo(); tuk();
  const t = 'ไข่ดาวหาย', x = 1210, y = 212; c.font = '172px Sri'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 32; c.strokeText(t, x, y); c.fillStyle = c.strokeStyle = INK; c.lineWidth = 6; c.fillText(t, x, y); c.strokeText(t, x, y);
  window.done = true;
}
draw();
