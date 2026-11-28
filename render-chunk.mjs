// Render SATU potongan (chunk) 60 frame untuk GitHub Actions paralel.
// Dipakai workflow render-parallel.yml: tiap job matrix memanggil
//   node render-chunk.mjs <nomor-chunk>
// dengan TOTAL_FRAMES dari environment (default 900, ~37 detik @24fps).
// Pola rendernya sama persis dengan bench.mjs yang sudah teruji di GitHub
// (serve + playwright-core + screenshot JPEG -> ffmpeg libx264 crf 14),
// hanya frame awal/akhirnya mengikuti nomor chunk. Output:
//   project/out/chunks/seg_XXX.mp4  (XXX = nomor chunk, 3 digit)
// lalu divalidasi durasinya dengan ffprobe seperti driver InstaBox.
// Kalau nomor chunk melewati total frame (video lebih pendek dari matriks),
// skrip keluar 0 tanpa file — job stitch hanya menggabung segmen yang ada.
import { createRequire } from 'module';
import { spawn, execFileSync } from 'child_process';
import { pathToFileURL } from 'url';
import fs from 'fs';
import path from 'path';

const HERE = process.cwd();
const ROOT = path.join(HERE, 'lemo-opuscar');
const PROJ = path.join(HERE, 'project');
const { serve, pageURL } = await import(pathToFileURL(path.join(ROOT, 'core/render/serve.mjs')).href);
const { chromium } = createRequire(path.join(ROOT, 'package.json'))('playwright-core');

const W = 1080, H = 1920, FPS = 24, CHUNK = 60;
const TOTAL = parseInt(process.env.TOTAL_FRAMES || '900', 10);
const CI = parseInt(process.argv[2], 10);
if (Number.isNaN(CI) || CI < 0) { console.error('Pemakaian: node render-chunk.mjs <nomor-chunk>'); process.exit(2); }
const A = CI * CHUNK, B = Math.min(TOTAL, A + CHUNK), FRAMES = B - A;
const OUTDIR = path.join(PROJ, 'out', 'chunks');
fs.mkdirSync(OUTDIR, { recursive: true });
const segName = `seg_${String(CI).padStart(3, '0')}.mp4`;
if (FRAMES <= 0) { console.log(`chunk ${CI}: di luar total ${TOTAL} frame, lewati`); process.exit(0); }
console.log(`chunk ${CI}: frame ${A}-${B - 1} (${FRAMES} frame dari total ${TOTAL})`);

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
console.log(`halaman siap dalam ${((Date.now() - t0) / 1000).toFixed(1)} detik`);

const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', segName], { cwd: OUTDIR, stdio: ['pipe', 'inherit', 'inherit'] });
const closed = new Promise(r => ff.on('close', r));
const t1 = Date.now();
for (let f = A; f < B; f++) {
  let buf = null;
  for (let attempt = 0; attempt < 3 && !buf; attempt++) {
    try {
      await page.evaluate(t => window.render(t), f / FPS);
      buf = await page.screenshot({ type: 'jpeg', quality: 95, timeout: 180000 });
    } catch (e) {
      console.log(`  frame ${f}: percobaan ${attempt + 1} gagal (${String(e.message || e).split('\n')[0]}), coba lagi`);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
  if (!buf) { console.error(`frame ${f}: menyerah setelah 3 percobaan`); process.exit(1); }
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if ((f - A) % 30 === 0) console.log(`  chunk ${CI}: ${f - A}/${FRAMES}`);
}
ff.stdin.end();
const code = await closed;
await browser.close();
if (code !== 0) { console.error(`chunk ${CI}: ffmpeg gagal (${code})`); process.exit(1); }

// Validasi durasi seperti driver InstaBox: toleransi 0,6 detik.
const segPath = path.join(OUTDIR, segName);
const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', segPath]).toString());
if (Math.abs(dur - FRAMES / FPS) >= 0.6) { console.error(`chunk ${CI}: durasi tidak valid (${dur} detik)`); process.exit(1); }
console.log(`HASIL: chunk ${CI} selesai, ${FRAMES} frame dalam ${((Date.now() - t1) / 1000).toFixed(1)} detik, durasi ${dur.toFixed(2)} detik`);
process.exit(0);
