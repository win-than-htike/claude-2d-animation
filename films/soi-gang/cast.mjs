// node cast.mjs cast2   -> cast2.png
import { createRequire } from 'module'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright'), here = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.error(String(e)));
await p.goto('file://' + here + '/' + (process.argv[2] || 'cast2') + '.html'); await p.waitForFunction('window.done', null, { timeout: 15000 }); await p.screenshot({ path: here + '/' + (process.argv[2] || 'cast2') + '.png' }); await b.close();
