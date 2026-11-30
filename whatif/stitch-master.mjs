// Job stitch + master untuk render GitHub Actions What If.
//
//   node stitch-master.mjs [slug] [--audio-only]
//
// Dijalankan dari folder whatif/ setelah semua potongan terunduh ke out/chunks/.
// Langkahnya meniru persis pipa lokal yang sudah terbukti (lihat ADAPTASI-SUARA.md):
//   1. Gabung potongan video: ffmpeg -f concat -c copy (video disalin utuh).
//   2. Bangun audio SEKALI dari tiga stem (public/<slug>/voice.wav, sfx.wav,
//      music.wav) pada volume timeline.json (audio.voiceVol/sfxVol/musicVol —
//      dibaca dari file, tidak di-hardcode). Inilah perbaikan drift: concat
//      potongan ber-audio menumpuk padding AAC ±43 ms per sambungan.
//   3. Pra-master loudnorm pada campuran stem (I -14 / TP -3,0 / LRA 11):
//      campuran stem PCM puncak transiennya ±3 dB lebih panas daripada campuran
//      hasil render Remotion, jadi tanpa tahap ini loudnorm master mentok
//      true-peak dan mendarat di -14,9 LUFS.
//   4. Master dua tahap seperti scripts/master.py (loudnorm terukur, linear,
//      I -14 / TP -1,5 / LRA 11), video disalin utuh -> out/<slug>/final.mp4.
//   5. Ukur hasil (ffprobe + loudnorm) dan tulis out/<slug>/report.json.
//
// --audio-only: berhenti setelah langkah 3 (cek mixdown tanpa potongan video).
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const slug = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : (process.env.SLUG || 'tembus-dinding');
const audioOnly = process.argv.includes('--audio-only');

const tl = JSON.parse(fs.readFileSync(path.join(HERE, 'src', 'episodes', slug, 'timeline.json'), 'utf8'));
const FPS = tl.fps, TOTAL = parseInt(process.env.TOTAL_FRAMES || String(tl.total), 10);
const DUR = TOTAL / FPS;
const od = path.join(HERE, 'out', slug);
fs.mkdirSync(od, { recursive: true });

function ff(args, opts = {}) {
  return execFileSync('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: 'inherit', ...opts });
}
function probe(file) {
  return JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_entries',
    'stream=codec_type,width,height,nb_read_frames,r_frame_rate', '-show_entries', 'format=duration',
    '-of', 'json', file]).toString());
}
function durOf(file) {
  return parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString());
}
// --- pengukuran loudnorm (ffmpeg menulis JSON ke stderr) ---
import { spawnSync } from 'child_process';
function loudnormJSON(file, I, TP, LRA) {
  const p = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af',
    `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:print_format=json`, '-f', 'null', '-'], { encoding: 'utf8' });
  const err = p.stderr || '';
  return JSON.parse(err.slice(err.lastIndexOf('{'), err.lastIndexOf('}') + 1));
}
function loudnormApply(measured, I, TP, LRA) {
  return `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:measured_I=${measured.input_i}:measured_TP=${measured.input_tp}` +
    `:measured_LRA=${measured.input_lra}:measured_thresh=${measured.input_thresh}:offset=${measured.target_offset}:linear=true`;
}

// ---------------------------------------------------------------- audio build
const au = tl.audio;
const stem = (rel) => path.join(HERE, 'public', rel);
console.log(`audio: voice x${au.voiceVol}, sfx x${au.sfxVol}, music x${au.musicVol} (dari timeline.json)`);
const mix = path.join(od, `${slug}-mix.wav`);
ff(['-i', stem(au.voice), '-i', stem(au.sfx), '-i', stem(au.music),
  '-filter_complex',
  `[0:a]volume=${au.voiceVol}[a0];[1:a]volume=${au.sfxVol}[a1];[2:a]volume=${au.musicVol}[a2];` +
  `[a0][a1][a2]amix=inputs=3:normalize=0[aout]`,
  '-map', '[aout]', '-ar', '48000', '-t', DUR.toFixed(3), mix]);
console.log(`mixdown: ${durOf(mix).toFixed(3)} detik (target ${DUR.toFixed(3)})`);

// ------------------------------------------------------------- pra-master stem
const premaster = path.join(od, `${slug}-premaster.wav`);
{
  const I = -14.0, TP = -3.0, LRA = 11;
  const m = loudnormJSON(mix, I, TP, LRA);
  ff(['-i', mix, '-af', loudnormApply(m, I, TP, LRA), '-ar', '48000', premaster]);
}
console.log(`pra-master selesai: ${premaster}`);
if (audioOnly) { console.log('mode --audio-only: berhenti sebelum gabung video'); process.exit(0); }

// ---------------------------------------------------------------- gabung video
const chunkDir = path.join(HERE, 'out', 'chunks');
const chunks = fs.readdirSync(chunkDir).filter(f => /^chunk_\d+\.mp4$/.test(f)).sort();
if (!chunks.length) { console.error('tidak ada chunk di out/chunks/'); process.exit(1); }
const listFile = path.join(od, 'chunks.txt');
fs.writeFileSync(listFile, chunks.map(f => `file '${path.join(chunkDir, f)}'`).join('\n') + '\n');
const videoOnly = path.join(od, `${slug}-video.mp4`);
ff(['-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', videoOnly]);
{
  const p = probe(videoOnly);
  const v = p.streams.find(s => s.codec_type === 'video');
  const n = parseInt(v.nb_read_frames, 10);
  console.log(`gabungan: ${chunks.length} potongan, ${n} frame, ${v.width}x${v.height}`);
  if (n !== TOTAL) { console.error(`jumlah frame gabungan tidak cocok (${n} != ${TOTAL})`); process.exit(1); }
}

// ----------------------------------------------------------------------- raw
const raw = path.join(od, `${slug}-raw.mp4`);
ff(['-i', videoOnly, '-i', premaster, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
  '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', raw]);

// -------------------------------------------------------------------- master
const final = path.join(od, 'final.mp4');
{
  const I = -14.0, TP = -1.5, LRA = 11;
  const m = loudnormJSON(raw, I, TP, LRA);
  ff(['-i', raw, '-c:v', 'copy', '-af', loudnormApply(m, I, TP, LRA),
    '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', final]);
}

// -------------------------------------------------------------------- report
const fp = probe(final);
const fv = fp.streams.find(s => s.codec_type === 'video');
const lm = loudnormJSON(final, -14.0, -1.5, 11);
const report = {
  episode: slug,
  file: final,
  width: fv.width, height: fv.height,
  frames: parseInt(fv.nb_read_frames, 10),
  fps: FPS,
  seconds: round3(parseFloat(fp.format.duration)),
  lufs: parseFloat(lm.input_i),
  true_peak_dbtp: parseFloat(lm.input_tp),
  segments: tl.segments.length,
  chunks_used: chunks.length,
};
function round3(x) { return Math.round(x * 1000) / 1000; }
fs.writeFileSync(path.join(od, 'report.json'), JSON.stringify(report, null, 1) + '\n');
console.log(JSON.stringify(report, null, 1));
const ok = Math.abs(report.lufs + 14) <= 0.5 && report.true_peak_dbtp <= -1.0;
console.log(ok ? 'loudness OK' : '! loudness di luar target: periksa report.json');
if (report.frames !== TOTAL) { console.error('frame final tidak cocok dengan total'); process.exit(1); }
process.exit(0);
