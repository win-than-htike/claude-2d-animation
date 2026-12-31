// node render.mjs 0,60,120   single frames to tmp/   |   node render.mjs all   -> tmp/picture.mp4 + tmp/events.json
import { createRequire } from 'module'; import { spawn, execSync } from 'child_process'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright'), here = process.env.DIR || path.dirname(fileURLToPath(import.meta.url)), tmp = here + '/tmp', arg = process.argv[2] || 'all', N = 4; fs.mkdirSync(tmp, { recursive: true });
const open = async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage(); p.on('pageerror', e => { console.error(String(e.stack || e)); process.exit(1); }); await p.goto('file://' + here + '/page.html'); await p.waitForFunction('window.ready'); return [b, p]; };
const shot = async (p, f, type) => Buffer.from((await p.evaluate(([f, type]) => { drawFrame(f); return document.getElementById('out').toDataURL(type, .95); }, [f, type])).split(',')[1], 'base64');
if (arg != 'all') { const l = arg.split(',').map(Number); await Promise.all([0, 1, 2, 3].filter(k => k < l.length).map(async k => { const [b, p] = await open(); for (let i = k; i < l.length; i += N) fs.writeFileSync(`${tmp}/f_${String(l[i]).padStart(4, '0')}.png`, await shot(p, l[i], 'image/png')); await b.close(); })); }
else {
  const jobs = []; for (let a = 0; a < 360; a += 24) jobs.push(a); const names = jobs.map(a => `p${a}.mp4`);
  await Promise.all([...Array(N)].map(async (_, k) => { const [b, p] = await open(); if (!k) fs.writeFileSync(tmp + '/events.json', JSON.stringify(await p.evaluate(() => EVENTS))); for (let a; (a = jobs.shift()) !== undefined;) {
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '12', '-i', '-', '-c:v', 'libx264', '-threads', '1', '-preset', 'veryfast', '-crf', '13', '-pix_fmt', 'yuv420p', '-r', '24', `${tmp}/p${a}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = a; f < a + 24; f += 2) ff.stdin.write(await shot(p, f, 'image/jpeg')); ff.stdin.end(); await new Promise(r => ff.on('close', r)); } await b.close(); }));
  fs.writeFileSync(tmp + '/parts.txt', names.map(n => `file '${n}'`).join('\n')); execSync('ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy picture.mp4', { cwd: tmp }); console.log('tmp/picture.mp4');
}
