// Tes kecepatan render di GitHub Actions: gambar 60 frame pertama (potongan 0)
// proyek hp-cepat-panas pada 1080x1920, sama seperti benchmark InstaBox,
// lalu laporkan waktunya. Layout repo: ./lemo-opuscar (di-clone workflow),
// ./project (proyek), skrip ini di root repo.
import { createRequire } from 'module';
import { spawn } from 'child_process';
import { pathToFileURL } from 'url';
import fs from 'fs';
import path from 'path';

const HERE = process.cwd();
const ROOT = path.join(HERE, 'lemo-opuscar');
const PROJ = path.join(HERE, 'project');
const { serve, pageURL } = await import(pathToFileURL(path.join(ROOT, 'core/render/serve.mjs')).href);
const { chromium } = createRequire(path.join(ROOT, 'package.json'))('playwright-core');

const W = 1080, H = 1920, FPS = 24, FRAMES = 60;
const OUTDIR = path.join(PROJ, 'out', 'bench');
fs.mkdirSync(OUTDIR, { recursive: true });
const ARGS = ['--enable-gpu', '--ignore-gpu-blocklist', '--font-render-hinting=none', '--force-color-profile=srgb', '--no-sandbox'];
const CHROME = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome-stable']
  .find(p => fs.existsSync(p));
if (!CHROME) { console.error('Tidak ada chrome/chromium di mesin ini'); process.exit(2); }
console.log('Memakai browser:', CHROME);

const t0 = Date.now();
const { port } = await serve(ROOT);
const url = pageURL(ROOT, port, PROJ) + '?scene=video';
const browser = await chromium.launch({ executablePath: CHROME, args: ARGS });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.goto(url, { timeout: 240000 });
await page.waitForFunction(() => window.READY === true, null, { timeout: 240000 });
const tLoad = (Date.now() - t0) / 1000;
console.log(`halaman siap dalam ${tLoad.toFixed(1)} detik`);

const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', 'bench_seg.mp4'], { cwd: OUTDIR, stdio: ['pipe', 'inherit', 'inherit'] });
const closed = new Promise(r => ff.on('close', r));
const t1 = Date.now();
for (let f = 0; f < FRAMES; f++) {
  await page.evaluate(t => window.render(t), f / FPS);
  const buf = await page.screenshot({ type: 'jpeg', quality: 95, timeout: 180000 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 15 === 0) console.log(`  frame ${f}/${FRAMES} pada ${((Date.now() - t1) / 1000).toFixed(1)} detik`);
}
ff.stdin.end();
const code = await closed;
await browser.close();
const tFrames = (Date.now() - t1) / 1000;
console.log(`ffmpeg keluar dengan kode ${code}`);
console.log(`HASIL: ${FRAMES} frame dalam ${tFrames.toFixed(1)} detik = ${(tFrames / FRAMES).toFixed(2)} detik per frame`);
process.exit(code === 0 ? 0 : 1);
