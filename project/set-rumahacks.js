// ════════════════════════════════════════════════════════════════════
// SET STANDAR RUMAHACKS — dipakai SEMUA video Page RumaHacks.
// Sudut bengkel-dapur rumah yang rapi: pegboard perkakas, rak benda
// rumah tangga, meja kerja. Identitas Page: BIRU TUA (navy) + ORANYE
// (sama dengan avatar/banner RumaHacks).
// Modul ini SENGAJA terpisah dari kode topik: video berikutnya cukup
// menyalin file ini dan memanggil buildSetRumahacks() — set-nya sama
// persis. Jangan mengubah warna/identitas di sini tanpa keputusan user.
// Revisi 2026-11-29: lampu meja kini MENYALA (lengan bersendi, kap miring
// menyorot meja, bohlam + genangan cahaya hangat) — versi lama terbaca
// seperti corong oranye. Berlaku sebagai standar set berikutnya; video
// kipas yang sudah tayang SENGAJA tidak diubah.
// ════════════════════════════════════════════════════════════════════
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mulberry } from './engine/rng.js';
import { M, box } from './engine/palette.js';

export const RH = { navy: '#232c3f', navy2: '#2c3752', orange: '#ff7a3d', orangeD: '#d95f24', cream: '#f6f1e7', ink: '#1d2430', wood: '#b98a5a', woodD: '#96683d' };
const std = o => new THREE.MeshStandardMaterial(o);
const phys = o => new THREE.MeshPhysicalMaterial(o);

// ───── tekstur pegboard: papan oranye kecokelatan + grid lubang gelap
function pegTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d');
  x.fillStyle = '#c07a3e'; x.fillRect(0, 0, 512, 320);
  x.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) x.fillRect(0, i * 8, 512, 1);
  x.fillStyle = '#7a4a22';
  for (let r = 0; r < 10; r++) for (let col = 0; col < 16; col++) { x.beginPath(); x.arc(16 + col * 32, 16 + r * 32, 5, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// ───── papan nama dinding "RumaHacks": tekstur kanvas digambar kode (render mesin, bukan AI)
function signTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = RH.navy; x.beginPath(); x.roundRect(0, 0, 1024, 256, 48); x.fill();
  x.lineWidth = 10; x.strokeStyle = RH.orange; x.beginPath(); x.roundRect(14, 14, 996, 228, 40); x.stroke();
  // ikon rumah+kunci sederhana di kiri
  x.strokeStyle = RH.orange; x.lineWidth = 15; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(84, 138); x.lineTo(138, 88); x.lineTo(192, 138); x.stroke();
  x.beginPath(); x.moveTo(100, 128); x.lineTo(100, 182); x.lineTo(176, 182); x.lineTo(176, 128); x.stroke();
  x.fillStyle = RH.cream; x.font = '900 104px Arial, sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle';
  x.fillText('RumaHacks', 232, 134);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// ───── perkakas datar untuk digantung di pegboard (semua prosedural, tanpa merek)
function toolWrench() {
  const s = new THREE.Shape();
  s.moveTo(-.09, -.85); s.lineTo(.09, -.85); s.lineTo(.07, .28);
  s.absarc(0, .48, .21, -.5, Math.PI * 1.28, false); s.lineTo(-.07, .28); s.closePath();
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: false }), std({ color: '#c8ccd2', roughness: .32, metalness: .9 }));
  m.scale.setScalar(1.5); return m;
}
function toolDriver(handle = RH.orange) {
  const g = new THREE.Group();
  const h = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, .62, 12), phys({ color: handle, roughness: .4, clearcoat: .5 })); g.add(h);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .8, 8), std({ color: '#c8ccd2', roughness: .3, metalness: .9 })); sh.position.y = -.68; g.add(sh);
  return g;
}
function toolPliers() {
  const g = new THREE.Group(), steel = std({ color: '#b9bec6', roughness: .35, metalness: .9 });
  for (const sd of [-1, 1]) {
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(.09, .55, .06), steel); jaw.position.set(sd * .06, .32, 0); jaw.rotation.z = sd * -.13; g.add(jaw);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(.055, .07, .62, 10), phys({ color: RH.navy2, roughness: .5 })); hd.position.set(sd * .14, -.32, 0); hd.rotation.z = sd * .18; g.add(hd);
  }
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .09, 12), steel); pin.rotation.x = Math.PI / 2; g.add(pin); return g;
}
function toolHammer() {
  const g = new THREE.Group();
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, 1.15, 10), std({ color: RH.woodD, roughness: .7 })); g.add(hd);
  const head = new THREE.Mesh(new THREE.BoxGeometry(.52, .17, .17), std({ color: '#9aa0a8', roughness: .35, metalness: .9 })); head.position.y = .55; g.add(head);
  return g;
}
// ───── benda rumah tangga kecil untuk rak
function jar(r, h, col, lid = '#8a8f98') {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .92, h, 18), phys({ color: col, roughness: .15, clearcoat: .6, transparent: true, opacity: .75 })); g.add(b);
  const l = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, .09, 18), std({ color: lid, roughness: .4, metalness: .6 })); l.position.y = h / 2 + .045; g.add(l);
  return g;
}
function miniRiceCooker() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.52, .46, .62, 20), phys({ color: RH.cream, roughness: .35, clearcoat: .5 })); g.add(b);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.4), phys({ color: '#ddd5c2', roughness: .35, clearcoat: .5 })); lid.position.y = .28; lid.scale.y = .55; g.add(lid);
  const bt = new THREE.Mesh(new THREE.BoxGeometry(.16, .1, .06), phys({ color: RH.orange, roughness: .4 })); bt.position.set(0, -.05, .5); g.add(bt);
  return g;
}
function sprayBottle() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.2, .23, .62, 14), phys({ color: '#7cc2ff', roughness: .3, clearcoat: .5, transparent: true, opacity: .85 })); g.add(b);
  const n = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .2, 10), std({ color: RH.ink, roughness: .5 })); n.position.y = .4; g.add(n);
  const tr = new THREE.Mesh(new THREE.BoxGeometry(.34, .09, .12), std({ color: RH.ink, roughness: .5 })); tr.position.set(.06, .52, 0); g.add(tr);
  return g;
}
function plantPot(s = 1) {
  const g = new THREE.Group(), R = mulberry(7);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.3, .22, .42, 14), std({ color: '#c9683c', roughness: .8 })); g.add(pot);
  const leafM = std({ color: '#3f7d4e', roughness: .8, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + R() * .5, lf = new THREE.Mesh(new THREE.CircleGeometry(.3 + R() * .14, 6), leafM);
    lf.position.set(Math.cos(a) * .16, .42 + R() * .2, Math.sin(a) * .16); lf.rotation.set(-.7 + R() * .4, a, 0); lf.scale.y = 1.5; g.add(lf); }
  g.scale.setScalar(s); g.userData.leaves = g.children.filter(o => o.geometry && o.geometry.type === 'CircleGeometry');
  return g;
}

// ───── SET UTAMA. Mengembalikan { group, benchTop (y permukaan meja), outletPos, plant }
export function buildSetRumahacks() {
  const g = new THREE.Group(), api = { group: g, hideExtra: [] };
  const BENCH_Y = 3.0; api.benchTop = BENCH_Y;
  // lantai kayu hangat + karpet tipis di depan meja
  const floor = box(40, .6, 44, M('#8a6844', { roughness: .9 }), 0, -.3, 8); floor.receiveShadow = true; g.add(floor);
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, .06, 36), M(RH.navy2, { roughness: 1 })); rug.position.set(0, .03, 4.6); rug.receiveShadow = true; g.add(rug);
  const rug2 = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, .07, 36), M('#3a4767', { roughness: 1 })); rug2.position.set(0, .035, 4.6); g.add(rug2);
  // dinding belakang: bawah krem, atas navy (identitas), garis oranye pemisah
  const wallLo = box(40, 7.4, .8, M('#e9e1cf', { roughness: .95 }), 0, 3.7, -9.4); wallLo.receiveShadow = true; g.add(wallLo);
  const wallHi = box(40, 9.5, .8, M(RH.navy, { roughness: .95 }), 0, 11.9, -9.4); g.add(wallHi);
  g.add(box(40, .28, .85, M(RH.orange, { roughness: .7 }), 0, 7.45, -9.4));
  // dinding kiri pendek (sudut ruangan), navy muda
  const wallL = box(.8, 16.6, 20, M('#31405f', { roughness: .95 }), -15.5, 8.3, -.5); g.add(wallL);
  // ── pegboard di dinding belakang kiri-tengah
  const peg = new THREE.Mesh(new THREE.BoxGeometry(10.6, 6.4, .18), new THREE.MeshStandardMaterial({ map: pegTexture(), roughness: .85 }));
  peg.position.set(-5.9, 10.6, -8.92); peg.castShadow = true; g.add(peg);
  const pegFrame = box(11.0, 6.8, .1, M(RH.ink, { roughness: .6 }), -5.9, 10.6, -9.0); g.add(pegFrame);
  const tools = new THREE.Group(); tools.position.z = -8.78; g.add(tools);
  const wr = toolWrench(); wr.position.set(-10.1, 11.4, 0); tools.add(wr);
  const d1 = toolDriver(RH.orange); d1.position.set(-8.7, 11.2, 0); tools.add(d1);
  const d2 = toolDriver(RH.navy2); d2.position.set(-8.0, 11.2, 0); tools.add(d2);
  const pl = toolPliers(); pl.scale.setScalar(1.35); pl.position.set(-6.4, 11.1, 0); tools.add(pl);
  const hm = toolHammer(); hm.position.set(-4.7, 11.2, 0); tools.add(hm);
  const lvl = new THREE.Mesh(new THREE.BoxGeometry(2.6, .3, .08), phys({ color: '#e0a21b', roughness: .45 })); lvl.position.set(-3.4, 10.2, 0); tools.add(lvl);
  const tape = new THREE.Mesh(new RoundedBoxGeometry(.58, .58, .2, 3, .1), phys({ color: '#e0a21b', roughness: .45 })); tape.position.set(-3.1, 12.2, 0); tools.add(tape);
  const tapeDot = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .22, 12), std({ color: RH.ink, roughness: .5 })); tapeDot.rotation.x = Math.PI / 2; tapeDot.position.set(-3.1, 12.2, 0); tools.add(tapeDot);
  // ── papan nama RumaHacks di dinding kanan atas
  // Diperkecil + digeser ke kiri (8.6x2.15 @x6.9 -> 7.6x1.9 @x4.9): pada
  // framing adegan video tepi kanan papan lama (x 11.2) keluar frame;
  // tepi kanan baru x 8.7 memberi sisa ruang aman, teks tetap terbaca.
  const sign = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.9, .16), std({ color: RH.navy, roughness: .6 }));
  sign.position.set(4.9, 13.1, -8.95); g.add(sign);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(7.42, 1.856), new THREE.MeshStandardMaterial({ map: signTexture(), roughness: .55 }));
  signFace.position.set(4.9, 13.1, -8.85); g.add(signFace);
  // ── rak kayu kanan dengan benda rumah tangga
  for (const sy of [6.4, 9.3]) {
    g.add(box(8.6, .22, 2.2, M(RH.wood, { roughness: .7 }), 8.6, sy, -8.2));
    for (const sx of [4.9, 12.3]) g.add(box(.18, 1.1, 1.9, M(RH.woodD, { roughness: .7 }), sx, sy - .65, -8.2));
  }
  const rc = miniRiceCooker(); rc.position.set(6.1, 6.82, -8.2); rc.scale.setScalar(1.25); g.add(rc);
  const j1 = jar(.42, .95, '#d9a441'); j1.position.set(8.3, 7.0, -8.2); g.add(j1);
  const j2 = jar(.36, .8, '#9db8d2'); j2.position.set(9.4, 6.92, -8.2); g.add(j2);
  const tw = new THREE.Mesh(new RoundedBoxGeometry(1.5, .5, 1.0, 3, .12), std({ color: '#dfe7ee', roughness: .95 })); tw.position.set(11.2, 6.78, -8.2); g.add(tw);
  const sp = sprayBottle(); sp.position.set(5.6, 9.85, -8.2); g.add(sp);
  const bk = new THREE.Mesh(new RoundedBoxGeometry(1.1, 1.4, .8, 3, .08), std({ color: '#7a9e7e', roughness: .8 })); bk.position.set(7.6, 10.2, -8.2); bk.rotation.y = .15; g.add(bk);
  const pt = plantPot(1.15); pt.position.set(10.6, 9.75, -8.2); g.add(pt); api.plant = pt;
  const mugS = new THREE.Mesh(new THREE.CylinderGeometry(.3, .26, .5, 14), phys({ color: RH.orange, roughness: .4, clearcoat: .5 })); mugS.position.set(12.2, 9.78, -8.2); g.add(mugS);
  // ── meja kerja: papan kayu + kaki navy + rak bawah + kotak perkakas oranye
  const top = box(17.5, .45, 5.6, M(RH.wood, { roughness: .65 }), 0, BENCH_Y - .22, -.4); top.castShadow = true; top.receiveShadow = true; g.add(top);
  for (const [lx, lz] of [[-8.2, -2.9], [8.2, -2.9], [-8.2, 2.1], [8.2, 2.1]]) g.add(box(.42, BENCH_Y - .4, .42, M(RH.navy2, { roughness: .55, metalness: .4 }), lx, (BENCH_Y - .4) / 2, lz));
  g.add(box(16.6, .3, 4.6, M(RH.woodD, { roughness: .75 }), 0, .75, -.4));
  const tbox = new THREE.Group(); tbox.position.set(-6.2, 1.25, -.4); g.add(tbox);
  const tb = new THREE.Mesh(new RoundedBoxGeometry(3.4, 1.05, 1.5, 3, .1), phys({ color: RH.orange, roughness: .45, clearcoat: .3 })); tbox.add(tb);
  const th = new THREE.Mesh(new THREE.TorusGeometry(.55, .07, 8, 20, Math.PI), std({ color: RH.ink, roughness: .5 })); th.position.y = .55; tbox.add(th);
  // lampu meja MENYALA di ujung kiri meja — standar set sejak 2026-11-29.
  // Dulu kap kerucutnya menunduk tanpa cahaya dan terbaca seperti corong
  // oranye di tiang (temuan user dari tangkapan layar langkah 1). Sekarang:
  // lengan bersendi dua ruas + sendi bola, kap miring ±33° menyorot ke
  // tengah meja, bohlam terang di dalam kap, dan genangan cahaya hangat
  // di permukaan meja — sekali pandang terbaca "lampu meja menyala".
  const lampMat = std({ color: RH.ink, roughness: .5 });
  const lampSeg = (a, b, r) => { // silinder penghubung dua titik (ruas lengan)
    const d = new THREE.Vector3().subVectors(b, a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 10), lampMat);
    m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); return m;
  };
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, .16, 16), lampMat); lampBase.position.set(-7.6, BENCH_Y + .08, -2.4); g.add(lampBase);
  const lp0 = new THREE.Vector3(-7.6, BENCH_Y + .14, -2.4);            // kaki lengan di dudukan
  const lp1 = new THREE.Vector3(-7.1, BENCH_Y + 1.5, -2.4);             // sendi siku
  const lp2 = new THREE.Vector3(-6.55, BENCH_Y + 2.1, -2.4);            // punggung kap (ujung lengan)
  const lpT = new THREE.Vector3(-5.2, BENCH_Y + .01, -2.35);            // titik sorot di meja
  g.add(lampSeg(lp0, lp1, .07)); g.add(lampSeg(lp1, lp2, .06));
  const lampJoint = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 10), lampMat); lampJoint.position.copy(lp1); g.add(lampJoint);
  const lampDir = new THREE.Vector3().subVectors(lpT, lp2).normalize(); // arah sorot kap
  const lampHead = new THREE.Mesh(new THREE.ConeGeometry(.66, .85, 18, 1, true), phys({ color: RH.orange, roughness: .4, side: THREE.DoubleSide }));
  lampHead.position.copy(lp2).addScaledVector(lampDir, .425);
  lampHead.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lampDir.clone().negate()); g.add(lampHead);
  const lampNeck = new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 8), lampMat); lampNeck.position.copy(lp2); g.add(lampNeck);
  // bohlam terang di dalam kap (tak berlampu = selalu terang di gambar)
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.18, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffedb8' }));
  bulb.position.copy(lp2).addScaledVector(lampDir, .72); g.add(bulb);
  // genangan cahaya hangat di meja (dua cakram aditif bertumpuk = tepi lembut)
  for (const [pr, po] of [[1.3, .16], [.85, .2]]) {
    const pool = new THREE.Mesh(new THREE.CircleGeometry(pr, 28), new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: po, blending: THREE.AdditiveBlending, depthWrite: false }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(lpT.x, BENCH_Y + .02, lpT.z); pool.renderOrder = 2; g.add(pool);
  }
  // tanaman di lantai kanan (daunnya bergoyang kena angin kipas di adegan hasil)
  const floorPlant = plantPot(2.0); floorPlant.position.set(9.8, .45, 3.4); g.add(floorPlant); api.floorPlant = floorPlant;
  // stop kontak dinding di belakang meja (kabel kipas menuju sini lewat terminal di meja)
  const out = new THREE.Group(); out.position.set(-4.6, 4.6, -8.95); g.add(out);
  const plate = new THREE.Mesh(new RoundedBoxGeometry(1.15, 1.7, .1, 3, .06), phys({ color: RH.cream, roughness: .4 })); out.add(plate);
  for (const oy of [-.38, .38]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .06, 14), std({ color: '#cfc8b8', roughness: .5 })); s.rotation.x = Math.PI / 2; s.position.set(0, oy, .06); out.add(s); }
  api.outletPos = new THREE.Vector3(-4.6, 4.6, -8.8);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return api;
}
