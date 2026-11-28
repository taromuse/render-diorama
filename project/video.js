// Video penuh RumaHacks #2 "Nasi cepat basi dan bau". Satu adegan: SET
// STANDAR RUMAHACKS (set-rumahacks.js). Waktu = waktu narasi
// (voices_enthused/dur.json lewat script.js B[]).
// Alur: s01 hook (rice cooker bau, uap apek) -> s02-s04 penyebab (pati di
// tutup dalam + katup, penampung penuh + karet kotor) -> s05 LANGKAH 1
// colokan dicabut -> s06 LANGKAH 2 panci + tutup dalam + katup lepas ke
// meja -> s07 dicuci (bagian MAJU ke tengah-depan, kotoran memudar) ->
// s08 LANGKAH 3 karet dilap + penampung dikuras -> s09 LANGKAH 4 pelat
// pemanas dilap -> s10 LANGKAH 5 keringkan + pasang lagi -> s11 colok +
// masak -> s12 hasil nasi pulen tidak basi + uap bersih -> s13 kartu
// ikuti -> s14-s15 CTA komentar.
// Tutup dalam + katup adalah anak grup tutup (lidG): pose lepas/cuci
// mereka didefinisikan di ruang grup rice cooker lalu dikonversi ke ruang
// lokal tutup (tutup diam terbuka -1.9 rad selama s06-s10) lewat matriks.
import * as THREE from 'three';
import { makeAO } from './engine/post.js';
import { gradBG } from './engine/palette.js';
import { eio, cl, lerp } from './engine/rng.js';
import { dioramaCam } from './engine/camera.js';
import { buildSetRumahacks, RH } from './set-rumahacks.js';
import { buildRiceCooker, buildBasin, buildVinegarBottle, buildCloth, buildSponge, buildBrush } from './ricework.js';
import { STEPS } from './topic.js';
import { CAPTIONS, B } from './script.js';

export const DUR = B[B.length - 1];
const E = x => eio(cl(x)), eob = t => { t = cl(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const ramp = (t, a, b) => cl((t - a) / (b - a));
const smooth = x => { x = cl(x); return x * x * (3 - 2 * x); };
const keyPose = (keys, t) => {
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) { if (t <= keys[i][0]) { const a = keys[i - 1], b = keys[i], k = E((t - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k)]; } }
  return keys[keys.length - 1].slice(1);
};
const KEYS = [
  [0, 17.5, .8, 4.3, 0], [B[2], 12.5, .8, 6.0, -.4], [B[3], 12.5, -.8, 4.5, -.2],
  [B[4], 16, -2.2, 3.6, -1.8], [B[5], 14, .8, 4.8, .3], [B[6], 13.5, .5, 4.6, 1.2],
  [B[7], 12.5, .8, 4.9, .6], [B[8], 12, .8, 5.0, -.2], [B[9], 14, .8, 4.8, .3],
  [B[10], 17.5, .4, 4.7, 0], [B[12], 21.5, 0, 4.5, 0], [DUR, 22, 0, 4.5, 0]];
// pose MAJU ke tengah-depan saat bagian dibersihkan (arahan user, sama
// seperti video #1): bagian diangkat ke depan-tengah frame, condong
// menghadap penonton; sesudah bersih kembali ke spot meja lalu pulang.
const FWD_P = new THREE.Vector3(0, 1.5, 4.35);
const POT_SPOT = { p: new THREE.Vector3(-4.6, 0, 2.2), q: new THREE.Quaternion() };
const ILID_SPOT_C = { p: new THREE.Vector3(4.4, .16, 2.2), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(.1, 0, .12)) };
const VALVE_SPOT_C = { p: new THREE.Vector3(5.7, .12, 1.1), q: new THREE.Quaternion() };
const COLL_SPOT = { p: new THREE.Vector3(3.2, .53, 2.5), q: new THREE.Quaternion() };
const COLL_POUR = { p: COLL_SPOT.p, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 2.1)) };
const DIP_C = { p: new THREE.Vector3(-4.4, 1.05, 2.3), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-.5, 0, .3)) };
const DIP_V_C = { p: new THREE.Vector3(-3.75, 1.35, 2.0), q: DIP_C.q };
const FWD_ILID_C = { p: new THREE.Vector3(0, 1.7, 4.35), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.05, 0, .15)) };
const FWD_VALVE_C = { p: new THREE.Vector3(1.2, 2.55, 4.4), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-.4, 0, .2)) };
// lintasan pose berjangkar waktu: keys [[t, pos, quat], ...], tahan di ujung
const track = (obj, keys, t) => {
  if (t <= keys[0][0]) { obj.position.copy(keys[0][1]); obj.quaternion.copy(keys[0][2]); return; }
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) { const a = keys[i - 1], b = keys[i], k = E(ramp(t, a[0], b[0])); obj.position.lerpVectors(a[1], b[1], k); obj.quaternion.slerpQuaternions(a[2], b[2], k); return; }
  }
  const last = keys[keys.length - 1]; obj.position.copy(last[1]); obj.quaternion.copy(last[2]);
};
const seg = (obj, t, t0, t1, fp, fq, tp, tq) => { const k = E(ramp(t, t0, t1)); obj.position.lerpVectors(fp, tp, k); obj.quaternion.slerpQuaternions(fq, tq, k); };
// sudut tutup: buka di s03, diam terbuka selama bongkar-cuci (s06-s10),
// tutup di akhir s10, buka lagi di s12 untuk hasil. -1.72 rad (~99°):
// sandaran tutup asli; lebih tegak dari -1.9 supaya sisi bawah tutup
// (tutup dalam + katup) menghadap kamera, bukan tersembunyi di balik kubah.
const OPEN = -1.72;
const lidAngle = t => OPEN * (smooth(ramp(t, B[2] + .35, B[2] + 1.15)) * (1 - smooth(ramp(t, B[9] + 2.55, B[10] + .25))) + smooth(ramp(t, B[11] + .25, B[11] + .95)));

export function buildRoomScene(st) {
  const { rd, W, H, Q } = st;
  const sc = new THREE.Scene();
  sc.background = gradBG([[0, '#f4ecda'], [.55, '#e9ddc2'], [1, '#dccda9']]);
  sc.fog = new THREE.Fog('#e6d9bd', 120, 300);
  const set = buildSetRumahacks(); sc.add(set.group);
  const rc = buildRiceCooker(); rc.group.position.set(.8, set.benchTop, -.6); sc.add(rc.group);
  const vinegar = buildVinegarBottle(); vinegar.position.set(6.9, set.benchTop + .39, 2.7); sc.add(vinegar);
  const basin = buildBasin(); basin.position.set(-3.6, set.benchTop, 1.7); sc.add(basin);
  const sponge = buildSponge(); sponge.visible = false; sc.add(sponge);
  const brush = buildBrush(); brush.visible = false; sc.add(brush);
  const cloth = buildCloth(); cloth.visible = false; sc.add(cloth);
  // bintang-bintang bersih saat cuci (pola video #1)
  const spkC = document.createElement('canvas'); spkC.width = spkC.height = 64; const sx = spkC.getContext('2d');
  const grd = sx.createRadialGradient(32, 32, 2, 32, 32, 30); grd.addColorStop(0, 'rgba(255,255,255,.95)'); grd.addColorStop(1, 'rgba(255,255,255,0)'); sx.fillStyle = grd; sx.fillRect(0, 0, 64, 64);
  const spkGeo = new THREE.BufferGeometry(), spkPos = [];
  for (let i = 0; i < 16; i++) spkPos.push(.8 + (Math.random() - .5) * 5.2, 5.2 + Math.random() * 1.6, 3.75 + (Math.random() - .5) * 1.0);
  spkGeo.setAttribute('position', new THREE.Float32BufferAttribute(spkPos, 3));
  const spkMat = new THREE.PointsMaterial({ size: .42, map: new THREE.CanvasTexture(spkC), transparent: true, opacity: 0, depthWrite: false });
  const sparkles = new THREE.Points(spkGeo, spkMat); sc.add(sparkles);
  // uap bersih (hasil): titik-titik naik dari rice cooker
  const stGeo = new THREE.BufferGeometry(), stPos = new Float32Array(18 * 3);
  stGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
  const stMat = new THREE.PointsMaterial({ size: .9, map: new THREE.CanvasTexture(spkC), transparent: true, opacity: 0, depthWrite: false, color: '#ffffff' });
  const steam = new THREE.Points(stGeo, stMat); sc.add(steam);
  // garis bau apek (hook): 3 garis bergelombang di atas tutup
  const stinkMat = new THREE.LineBasicMaterial({ color: '#7d8f4e', transparent: true, opacity: 0 });
  const stink = [];
  for (let i = 0; i < 3; i++) {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(14 * 3), 3));
    const ln = new THREE.Line(geo, stinkMat); ln.userData.x = .3 + i * .5; sc.add(ln); stink.push(ln);
  }
  sc.add(new THREE.HemisphereLight('#fff4e0', '#5d5a4a', .95));
  const sun = new THREE.DirectionalLight('#ffeec9', 2.1); sun.position.set(16, 28, 24); sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 30, bottom: -14, near: 1, far: 140 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .05; sun.shadow.radius = 4; sc.add(sun);
  const fill = new THREE.DirectionalLight('#bcd2ea', .35); fill.position.set(-18, 12, 18); sc.add(fill);
  const dc = dioramaCam({ W, H, EL: 11, AZ: 6, DIST: 74, near: 1, far: 420 });
  const hide = [...rc.hideExtra]; sc.traverse(o => { if (o.material && !o.isInstancedMesh && (o.material.transparent || o.isLine || o.material.transmission) && !hide.includes(o)) hide.push(o); });
  const post = makeAO(rd, sc, dc.cam, W, H, { ao: Q.get('ao') !== '0', hide, radius: .6, thickness: 2, scale: 1.2 });
  post.tilt.hazeCol.value.set('#e9ddc2');
  return { sc, set, rc, vinegar, basin, sponge, brush, cloth, sparkles, spkMat, steam, stMat, stPos, stink, stinkMat, dc, cam: dc.cam, post };
}
const poseAt = (S, vw, tx, ty, tz) => { S.dc.pose(1, { vw: [vw, vw], from: [tx, ty, tz], to: [tx, ty, tz], zmax: 3 }); S.post.tilt.str.value = 2.6; S.post.tilt.center.value = .54; S.post.tilt.width.value = .22; S.post.tilt.haze.value = .07; };

export async function buildVideo(st, TH) {
  const { W, H } = st; window.DUR = DUR;
  const S = buildRoomScene(st), R = S.rc;
  const out = { cam: S.cam, post: S.post, zoom: 1, scene: 'room' };
  // konversi pose ruang-grup -> ruang lokal tutup (tutup diam di OPEN
  // selama bongkar-cuci; matriks diambil sekali saat tutup terbuka penuh)
  S.sc.updateMatrixWorld(true);
  const lidInv = new THREE.Matrix4(), lidQInv = new THREE.Quaternion();
  {
    const keep = R.lidG.rotation.x; R.lidG.rotation.x = OPEN; S.sc.updateMatrixWorld(true);
    lidInv.copy(R.lidG.matrixWorld).invert(); lidQInv.setFromRotationMatrix(R.lidG.matrixWorld).invert();
    R.lidG.rotation.x = keep; S.sc.updateMatrixWorld(true);
  }
  const toLid = c => { const p = c.p.clone().applyMatrix4(R.group.matrixWorld).applyMatrix4(lidInv);
    const q = lidQInv.clone().multiply(new THREE.Quaternion().setFromRotationMatrix(R.group.matrixWorld)).multiply(c.q); return { p, q }; };
  const ILID_SPOT = toLid(ILID_SPOT_C), VALVE_SPOT = toLid(VALVE_SPOT_C), DIP = toLid(DIP_C), DIP_V = toLid(DIP_V_C), FWD_ILID = toLid(FWD_ILID_C), FWD_VALVE = toLid(FWD_VALVE_C);
  const ilHome = R.innerLidG.userData.home, vHome = R.valveG.userData.home;
  // lintasan bagian-bagian (patokan waktu dari B[])
  const ABOVE = { p: new THREE.Vector3(0, 3.6, .7), q: new THREE.Quaternion() };
  const TRACK_POT = [
    [B[5] + .25, R.potG.userData.home.p, R.potG.userData.home.q], [B[5] + 1.0, ABOVE.p, ABOVE.q],
    [B[5] + 1.9, POT_SPOT.p, POT_SPOT.q], [B[6] + .2, POT_SPOT.p, POT_SPOT.q],
    [B[6] + .65, FWD_P, new THREE.Quaternion()], [B[6] + 1.5, FWD_P, new THREE.Quaternion()],
    [B[6] + 1.85, POT_SPOT.p, POT_SPOT.q], [B[9] + .3, POT_SPOT.p, POT_SPOT.q],
    [B[9] + 1.1, ABOVE.p, ABOVE.q], [B[9] + 1.8, R.potG.userData.home.p, R.potG.userData.home.q]];
  const TRACK_ILID = [
    [B[5] + 1.1, ilHome.p, ilHome.q], [B[5] + 2.0, ILID_SPOT.p, ILID_SPOT.q],
    [B[6] + 1.45, ILID_SPOT.p, ILID_SPOT.q], [B[6] + 1.75, DIP.p, DIP.q],
    [B[6] + 2.05, FWD_ILID.p, FWD_ILID.q], [B[8] - .25, FWD_ILID.p, FWD_ILID.q],
    [B[8] + .5, ILID_SPOT.p, ILID_SPOT.q], [B[9] + .6, ILID_SPOT.p, ILID_SPOT.q],
    [B[9] + 1.9, ilHome.p, ilHome.q]];
  const TRACK_VALVE = [
    [B[5] + 1.5, vHome.p, vHome.q], [B[5] + 2.3, VALVE_SPOT.p, VALVE_SPOT.q],
    [B[6] + 1.5, VALVE_SPOT.p, VALVE_SPOT.q], [B[6] + 1.8, DIP_V.p, DIP_V.q],
    [B[6] + 2.1, FWD_VALVE.p, FWD_VALVE.q], [B[7] + .4, FWD_VALVE.p, FWD_VALVE.q],
    [B[7] + 1.0, VALVE_SPOT.p, VALVE_SPOT.q], [B[9] + 1.2, VALVE_SPOT.p, VALVE_SPOT.q],
    [B[9] + 2.1, vHome.p, vHome.q]];
  const cHome = R.collectorG.userData.home;
  const TRACK_COLL = [
    [B[7] + .3, cHome.p, cHome.q], [B[7] + 1.0, COLL_SPOT.p, COLL_SPOT.q],
    [B[7] + 1.4, COLL_POUR.p, COLL_POUR.q], [B[7] + 2.1, COLL_SPOT.p, COLL_SPOT.q],
    [B[8] + .8, COLL_SPOT.p, COLL_SPOT.q], [B[9] + .8, cHome.p, cHome.q]];
  out.onFrame = t => {
    st.rd.toneMappingExposure = 1.05;
    const [vw, tx, ty, tz] = keyPose(KEYS, t); poseAt(S, vw, tx, ty, tz);
    out.zoom = 22 / vw; out.vw = vw;
    // tutup + colokan + lampu indikator
    R.lidG.rotation.x = lidAngle(t);
    const plug = R.plugG, hp = plug.userData.home, op = plug.userData.out;
    if (t < B[10]) seg(plug, t, B[4] + .25, B[4] + 1.05, hp.p, hp.q, op.p, op.q);
    else seg(plug, t, B[10] + .02, B[10] + .55, op.p, op.q, hp.p, hp.q);
    R.updateCable();
    const plugged = t < B[4] + .25 || t > B[10] + .55;
    R.stripLight.emissiveIntensity = plugged ? .8 : .05;
    R.warmLight.emissiveIntensity = plugged ? .8 : .05;
    R.cookLight.emissiveIntensity = (t > B[10] + .55 && t < B[11] + .2) ? .95 : .05;
    // pelat pemanas hanya terlihat saat panci sedang di luar badan
    R.plateG.visible = t > B[5] + .55 && t < B[9] + 1.7;
    // bau apek di hook (memudar begitu mulai dibersihkan)
    S.stinkMat.opacity = .7 * (1 - ramp(t, B[3], B[4] + .3));
    if (S.stinkMat.opacity > .01) for (const ln of S.stink) {
      const pos = ln.geometry.attributes.position, bx = ln.userData.x;
      for (let i = 0; i < 14; i++) { const yy = 6.8 + i * .1; pos.setXYZ(i, bx + Math.sin(i * 1.15 + t * 2.6 + bx * 4) * .11, yy, -.35 + Math.cos(i * .9 + t * 2.2) * .05); }
      pos.needsUpdate = true;
    }
    // lintasan bagian-bagian
    track(R.potG, TRACK_POT, t);
    track(R.innerLidG, TRACK_ILID, t);
    track(R.valveG, TRACK_VALVE, t);
    track(R.collectorG, TRACK_COLL, t);
    // nasi basi dibuang saat panci diangkat (s06); nasi baru muncul saat masak (s11)
    R.riceMat.opacity = (1 - ramp(t, B[5] + .9, B[5] + 1.5)) * ramp(t, B[10] + .7, B[11] + .3);
    if (t > B[10]) R.riceMat.color.set('#ffffff');
    // cuci s07 fase 1: panci di FWD, spons menggosok, kerak memudar
    const wash1 = t >= B[6] + .55 && t <= B[6] + 1.6;
    // cuci s07 fase 2: tutup dalam + katup di FWD, kuas menyikat, pati memudar
    const wash2 = t >= B[6] + 1.95 && t <= B[7] - .1;
    S.sponge.visible = wash1;
    if (wash1) {
      const a = t * 4.4;
      S.sponge.position.set(.8 + Math.cos(a) * .8, 5.9 + Math.sin(a) * .8, 4.5);
      S.sponge.rotation.y = a * .15;
      R.dirtMats.kerak.opacity = .9 * (1 - ramp(t, B[6] + .65, B[6] + 1.5));
    }
    S.brush.visible = wash2;
    if (wash2) {
      const a = t * 5.2;
      S.brush.position.set(.8 + Math.cos(a) * .85, 4.75 + Math.sin(a) * .85, 4.5);
      S.brush.rotation.z = a + .6;
      const bk = ramp(t, B[6] + 2.0, B[7] - .25);
      R.dirtMats.patiLid.opacity = .8 * (1 - bk);
      R.dirtMats.patiValve.opacity = .9 * (1 - bk);
    }
    S.spkMat.opacity = .55 * Math.abs(Math.sin(t * 5)) * ((wash1 || wash2) ? 1 : 0);
    // langkah 3 (s08): lap mengelilingi karet di tutup dalam (masih di FWD),
    // kotoran karet memudar; penampung dituang (air keruh memudar)
    const wipe = t >= B[7] + .35 && t <= B[8] - .35;
    S.cloth.visible = wipe || (t >= B[8] + .3 && t <= B[9] - .25);
    if (wipe) {
      const a = t * 4.6;
      S.cloth.position.set(.8 + Math.cos(a) * 1.15, 4.7 + Math.sin(a) * 1.15, 4.5);
      S.cloth.rotation.z = a * .2;
      R.dirtMats.grime.opacity = .7 * (1 - ramp(t, B[7] + .4, B[8] - .35));
    }
    R.murkMat.opacity = .85 * (1 - ramp(t, B[7] + 1.35, B[7] + 1.95));
    // langkah 4 (s09): lap mengelap pelat pemanas di badan, noda memudar
    if (t >= B[8] + .3 && t <= B[9] - .25) {
      const a = t * 4.2;
      S.cloth.position.set(.8 + Math.cos(a) * .72, 5.66, -.6 + Math.sin(a) * .72);
      S.cloth.rotation.y = a * .2;
      R.dirtMats.stain.opacity = .8 * (1 - ramp(t, B[8] + .35, B[9] - .4));
    }
    // uap bersih: kecil saat masak (s11), besar saat tutup dibuka (s12)
    const steamK = .35 * ramp(t, B[10] + .6, B[11]) + .85 * ramp(t, B[11] + .3, B[11] + 1.1);
    S.stMat.opacity = .62 * cl(steamK);
    if (steamK > .02) {
      const pos = S.steam.geometry.attributes.position;
      for (let i = 0; i < 18; i++) {
        const ph = (t * .45 + i / 18) % 1, ang = i * 2.4;
        pos.setXYZ(i, .8 + Math.cos(ang) * (.25 + ph * .8), 5.8 + ph * 2.3, -.45 + Math.sin(ang) * (.25 + ph * .6));
      }
      pos.needsUpdate = true;
    }
    out.t = t; st.cam = out.cam; st.post = out.post;
  };
  // ───── HUD
  const stageLabel = (x, txt, X, Y, tt, ok) => {
    const a = cl(tt / .2), pop = eob(tt / .3); x.save(); x.globalAlpha = a;
    x.font = '800 36px InterX, Inter, sans-serif'; const w = x.measureText(txt).width + 92, h = 62;
    x.translate(X + w / 2, Y + h / 2); x.scale(.92 + .08 * pop, .92 + .08 * pop); x.translate(-(X + w / 2), -(Y + h / 2));
    x.shadowColor = 'rgba(15,15,35,.35)'; x.shadowBlur = 14; x.shadowOffsetY = 5; x.beginPath(); x.roundRect(X, Y, w, h, 18); x.fillStyle = '#f6f1e7'; x.fill(); x.shadowColor = 'transparent';
    x.lineWidth = 3.5; x.strokeStyle = '#1d2430'; x.stroke();
    x.beginPath(); x.arc(X + 34, Y + h / 2, 17, 0, 7); x.fillStyle = ok ? '#3f9e63' : '#ff7a3d'; x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 4.5; x.beginPath(); x.moveTo(X + 26, Y + h / 2); x.lineTo(X + 32, Y + h / 2 + 7); x.lineTo(X + 43, Y + h / 2 - 8); x.stroke();
    x.fillStyle = '#1d2430'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(txt, X + 62, Y + h / 2 + 1); x.restore();
  };
  const stepCard = (x, s, tt, fade) => {
    const X = 520, Y = 84, w = 500, h = 118, pop = eob(tt / .35); x.save(); x.globalAlpha = cl(tt / .15) * fade;
    x.translate(X + w / 2, Y + h / 2); x.scale(.92 + .08 * pop, .92 + .08 * pop); x.translate(-(X + w / 2), -(Y + h / 2));
    x.shadowColor = 'rgba(15,15,35,.4)'; x.shadowBlur = 22; x.shadowOffsetY = 8; x.beginPath(); x.roundRect(X, Y, w, h, 24); x.fillStyle = '#f6f1e7'; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 4; x.strokeStyle = '#1d2430'; x.stroke();
    x.beginPath(); x.arc(X + 62, Y + h / 2, 40, 0, 7); x.fillStyle = '#ff7a3d'; x.fill(); x.lineWidth = 4; x.stroke();
    x.font = '900 52px InterX, Inter, sans-serif'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(s.n), X + 62, Y + h / 2 + 3);
    x.textAlign = 'left'; x.fillStyle = '#ff7a3d'; x.font = '900 33px InterX, Inter, sans-serif'; x.fillText('LANGKAH ' + s.n, X + 122, Y + 42);
    x.fillStyle = '#1d2430'; x.font = '700 27px InterX, Inter, sans-serif';
    x.fillText(s.txt, X + 122, Y + 82);
    x.restore();
  };
  const followCard = (x, tt, fade) => {
    const X = 190, Y = 615, w = 700, h = 215, pop = eob(tt / .4); x.save(); x.globalAlpha = cl(tt / .2) * fade;
    x.translate(X + w / 2, Y + h / 2); x.scale(.9 + .1 * pop, .9 + .1 * pop); x.translate(-(X + w / 2), -(Y + h / 2));
    x.shadowColor = 'rgba(15,15,35,.45)'; x.shadowBlur = 26; x.shadowOffsetY = 10; x.beginPath(); x.roundRect(X, Y, w, h, 30); x.fillStyle = '#232c3f'; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 4; x.strokeStyle = '#ff7a3d'; x.stroke();
    x.textAlign = 'center'; x.fillStyle = '#f6f1e7'; x.font = '800 37px InterX, Inter, sans-serif'; x.fillText('Suka tips kayak gini?', X + w / 2, Y + 58);
    x.font = '900 40px InterX, Inter, sans-serif';
    // Pil diukur dari TINTA, bukan advance: di still ronde 1 pad advance 20 px
    // terbukti jadi pad tinta 11 px (pil 456..737, tinta RUMAHACKS 467..726,
    // tinta "IKUTI" berakhir 454 -> celah cuma 2 px, huruf I terakhir ketelan).
    // Kalibrasi: pad advance 29 -> pad tinta 20. Kata digambar per segmen dengan
    // jarak ekstra 20 px supaya ada celah navy bersih antara "IKUTI" dan pil.
    const preTxt = 'IKUTI ', wordTxt = 'RUMAHACKS', padA = 11, extraGap = 20;
    // Ronde 4: PANJANG pil dipendekkan mengikuti rasio bantalan pil caption
    // bawah (rujukan user). Terukur di still ronde 3 (tepi pil di baris
    // tengah tinggi pil, konsisten dua pil): caption pil 280..715, tinta
    // 303..693, kapital 50 -> pad tinta 23/22, rasio 0,46/0,44 (rata 0,450).
    // Kartu lama: pil 446..766, tinta 477..735, kapital 29 -> pad tinta
    // 31/31, rasio 1,069 (kepanjangan). Target pad tinta kartu = 0,450 x 29
    // = 13 px; kalibrasi tinta = padA + 2 (bearing) -> padA 29 -> 11.
    // Samping: tepi kiri pil mundur 18 px, celah "IKUTI"->pil membesar.
    // Ronde 3: proporsi VERTIKAL pil disamakan dengan pil caption bawah (rujukan
    // user; horizontal ronde 2 sudah diterima, jangan diubah). Terukur di still:
    // caption font 68 -> pil 82, tinta kapital 49 -> rasio 82/49 = 1,67. Kartu:
    // font 40 -> tinta kapital 29 -> pil 49. Pil lama 72 px = rasio 2,48,
    // kegemukan: kata melayang di pita oranye tebal atas-bawah. Pil baru
    // dipusatkan pada pusat tinggi kapital: baseline Y+130, pusat kapital
    // Y+115,5, jadi pil Y+91 s/d Y+140.
    const pillH = 49, pillY = Y + 91;
    const advPre = x.measureText(preTxt).width, advWord = x.measureText(wordTxt).width;
    const x0 = X + w / 2 - (advPre + extraGap + advWord) / 2, wordX = x0 + advPre + extraGap;
    x.beginPath(); x.roundRect(wordX - padA, pillY, advWord + padA * 2, pillH, pillH / 2); x.fillStyle = '#ff7a3d'; x.fill();
    x.fillStyle = '#fff'; x.textAlign = 'left';
    x.fillText(preTxt, x0, Y + 130);
    x.fillText(wordTxt, wordX, Y + 130);
    x.textAlign = 'center';
    x.fillStyle = '#c9d4e8'; x.font = '600 28px InterX, Inter, sans-serif'; x.fillText('tips rumah tangga, satset beres', X + w / 2, Y + 186);
    x.restore();
  };
  const STEP_AT = [B[4], B[5], B[7], B[8], B[9]], STEP_UNTIL = [B[5], B[7], B[8], B[9], B[10]];
  out.draw = (t, hx) => {
    hx.clearRect(0, 0, W, H);
    TH.zoom(hx, { zoom: Math.max(1, Math.round(out.zoom)), trail: ['Set', 'Rice Cooker'], idx: out.vw < 18 ? 1 : 0, crumb: ['RUMAHACKS', 'RICE COOKER'] }, Math.min(t, 1));
    STEPS.forEach((s, i) => { if (t >= STEP_AT[i] && t < STEP_UNTIL[i]) stepCard(hx, s, t - STEP_AT[i], cl((STEP_UNTIL[i] - t) / .3)); });
    if (t >= B[11] + .15 && t < B[12] - .2) { const f = cl((B[12] - .2 - t) / .3); hx.save(); hx.globalAlpha = f;
      stageLabel(hx, 'bau apek hilang', 54, 1130, t - B[11] - .15, true);
      if (t >= B[11] + .7) stageLabel(hx, 'nasi tidak cepat basi', 54, 1220, t - B[11] - .7, true);
      hx.restore(); }
    if (t >= B[12] + .1 && t < B[13] + .5) followCard(hx, t - B[12] - .1, cl((B[13] + .5 - t) / .35));
    if (t < B[1]) TH.hookTitle(hx, { kicker: 'NASIMU', title: ['CEPAT BASI', 'DAN BAU?'], ribbon: 'beresin sendiri, modal lap dan cuka', times: [.15, .45, .8], tOut: B[1] - .45, outDur: .45, style: 'B', maxW: 780 }, t);
    for (const cp of CAPTIONS) { if (cp.t0 === 0 && t < B[1] + .1) continue; if (t >= cp.t0 && t < cp.t1 + .12) { hx.save(); hx.globalAlpha = cl((cp.t1 + .12 - t) / .12); TH.caption(hx, cp.words.map(w => ({ ...w, t: w.t - cp.t0 })), t - cp.t0, { y: cp.y || 1500, cx: 500, maxW: 860 }); hx.restore(); } }
  };
  out.B = B;
  return out;
}
