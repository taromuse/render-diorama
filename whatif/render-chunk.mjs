// Render SATU potongan (chunk) frame untuk GitHub Actions paralel — versi Remotion
// dari pola render-chunk.mjs Diorama yang sudah terbukti.
//
// Dipakai workflow whatif-render.yml: tiap job matriks memanggil
//   node render-chunk.mjs <nomor-chunk>
// dari folder whatif/, dengan environment:
//   SLUG          slug episode           (default: tembus-dinding)
//   TOTAL_FRAMES  total frame episode    (default: 776)
//   CHUNK_FRAMES  frame per potongan     (default: 80)
//   CONCURRENCY   konkurensi Remotion    (default: 1 — angka yang terbukti stabil;
//                                         di CI boleh dinaikkan lewat env)
//
// Yang dirender HANYA gambar (--muted): audio final TIDAK diambil dari potongan,
// karena concat -c copy menumpuk padding AAC ±43 ms per sambungan dan menggeser
// onset narasi (temuan QC adaptasi suara, lihat ADAPTASI-SUARA.md). Audio dibangun
// sekali di job stitch dari tiga stem (voice/sfx/music) pada volume timeline.
//
// Output: out/chunks/chunk_XXX.mp4 (XXX = nomor chunk, 3 digit).
// Kalau nomor chunk melewati total frame, skrip keluar 0 tanpa file —
// job stitch hanya menggabung potongan yang ada.
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SLUG = process.env.SLUG || 'tembus-dinding';
const TOTAL = parseInt(process.env.TOTAL_FRAMES || '776', 10);
const CHUNK = parseInt(process.env.CHUNK_FRAMES || '80', 10);
const CONC = process.env.CONCURRENCY || '1';
const CI = parseInt(process.argv[2], 10);
if (Number.isNaN(CI) || CI < 0) { console.error('Pemakaian: node render-chunk.mjs <nomor-chunk>'); process.exit(2); }

const A = CI * CHUNK, B = Math.min(TOTAL, A + CHUNK), FRAMES = B - A;
const OUTDIR = path.join(HERE, 'out', 'chunks');
fs.mkdirSync(OUTDIR, { recursive: true });
const outName = `chunk_${String(CI).padStart(3, '0')}.mp4`;
const outPath = path.join(OUTDIR, outName);
if (FRAMES <= 0) { console.log(`chunk ${CI}: di luar total ${TOTAL} frame, lewati`); process.exit(0); }

// ID komposisi Remotion diambil dari episode.json (bidang "id"), bukan ditebak.
const ep = JSON.parse(fs.readFileSync(path.join(HERE, 'src', 'episodes', SLUG, 'episode.json'), 'utf8'));
console.log(`chunk ${CI}: frame ${A}-${B - 1} (${FRAMES} dari total ${TOTAL}), komposisi ${ep.id}`);

const t0 = Date.now();
execFileSync('npx', ['remotion', 'render', 'src/index.ts', ep.id, outPath,
  '--frames', `${A}-${B - 1}`, '--muted', '--concurrency', CONC, '--log', 'error'],
  { cwd: HERE, stdio: 'inherit' });

// Validasi: jumlah frame harus persis, dan catat ukurannya.
const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0',
  '-show_entries', 'stream=width,height,nb_read_frames', '-of', 'json', outPath]).toString());
const st = probe.streams[0];
const n = parseInt(st.nb_read_frames, 10);
if (n !== FRAMES) { console.error(`chunk ${CI}: jumlah frame tidak cocok (${n} != ${FRAMES})`); process.exit(1); }
console.log(`HASIL: chunk ${CI} selesai, ${n} frame ${st.width}x${st.height} dalam ${((Date.now() - t0) / 1000).toFixed(1)} detik`);
process.exit(0);
