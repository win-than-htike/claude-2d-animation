// node render.mjs 0,30,60          -> tmp/f_00030.png ... single frames
// node render.mjs all              -> tmp/picture.mp4 and tmp/events.json, with 4 browsers side by side
// node render.mjs all 5,9          -> draws only shots 5 and 9 again and joins them with the old ones
import { createRequire } from 'module'; import { spawn, execSync } from 'child_process'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), tmp = path.join(here, 'tmp'), arg = process.argv[2] || 'all', N = 4; fs.mkdirSync(tmp, { recursive: true });
async function open() { const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error(String(e)); process.exit(1); }); await p.goto('file://' + path.join(here, 'page.html')); return [b, p]; }
const shot = async (p, f, type) => Buffer.from((await p.evaluate(([f, type]) => { drawFrame(f); return document.getElementById('c').toDataURL(type, .96); }, [f, type])).split(',')[1], 'base64');
if (arg != 'all') {
  const list = arg.split(',').map(Number), t0 = Date.now();
  await Promise.all([0, 1, 2, 3].filter(k => k < list.length).map(async k => { const [b, p] = await open(); for (let i = k; i < list.length; i += N) fs.writeFileSync(path.join(tmp, `f_${String(list[i]).padStart(5, '0')}.png`), await shot(p, list[i], 'image/png')); await b.close(); }));
  console.log(list.length, 'frames', Date.now() - t0, 'ms');
} else {
  const [b0, p0] = await open(), { cuts, events } = await p0.evaluate(() => ({ cuts: CUTS.map(t => t * FPS), events: EVENTS })); await b0.close();
  fs.writeFileSync(path.join(tmp, 'events.json'), JSON.stringify(events));
  const want = process.argv[3]?.split(',').map(Number), jobs = [], names = [];
  for (let i = 0; i < cuts.length - 1; i++) for (let a = cuts[i], k = 0; a < cuts[i + 1]; a += 48, k++) { const name = `s${String(i + 1).padStart(2, '0')}_${k}.mp4`; names.push(name); if (!want || want.includes(i + 1)) jobs.push([a, Math.min(a + 48, cuts[i + 1]), name]); }
  await Promise.all([...Array(N)].map(async () => { const [b, p] = await open(); for (let j; (j = jobs.shift());) {
    const [a, z, name] = j, ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '24', '-i', '-', '-c:v', 'libx264', '-threads', '1', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', '24', path.join(tmp, name)], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = a; f < z; f++) if (!ff.stdin.write(await shot(p, f, 'image/jpeg'))) await new Promise(r => ff.stdin.once('drain', r));
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); } await b.close(); }));
  fs.writeFileSync(path.join(tmp, 'parts.txt'), names.map(n => `file '${n}'`).join('\n'));
  execSync('ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy picture.mp4', { cwd: tmp }); console.log('tmp/picture.mp4', cuts.at(-1), 'frames');
}
