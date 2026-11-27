// Video penuh "Kenapa HP cepat panas" (37,6 d). Waktu = waktu pada narasi Helio (voices/full.mp3), batas adegan mengikuti batas baris.
// Dua adegan 3D: kamar (ortho) dan bongkar (perspektif, mode dinamis). Tema HUD dari engine/theme.js.
import * as THREE from 'three';
import { makeAO } from './engine/post.js';
import { eio, cl, lerp } from './engine/rng.js';
import { dioramaCam } from './engine/camera.js';
import { makeExplain } from './engine/explain.js';
import { buildParts } from './engine/subject.js';
import { veil, drawVeil, swayTrees, makeDust } from './engine/anim.js';
import { buildWorld, PHONE, DESK } from './world.js';
import { PARTS, HEAT } from './topic.js';
import { tickGame } from './phone.js';
import { CAPTIONS, B } from './script.js';

export const DUR = 37.6;
const E = x => eio(cl(x)), eob = t => { t = cl(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const T_IN = 4.13, T_OUT = 35.05, N = PARTS.length;
const SRC = 'Sumber: Battery University, BU-410';

export async function buildVideo(st, TH) {
  const { rd, W, H, Q } = st, aspect = W / H; window.DUR = DUR;
  // ───── adegan kamar
  const scR = new THREE.Scene(); scR.background = TH.bg.room();
  const wd = buildWorld({ cake: TH.board.cake }); scR.add(wd.group);
  scR.add(new THREE.HemisphereLight('#eef2ff', '#9a8a72', 1.15));
  const sun = new THREE.DirectionalLight('#fff0d4', 2.6); sun.position.set(-4, 24, -12); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scR.add(sun);
  const fill = new THREE.DirectionalLight('#ffe8d0', 1.1); fill.position.set(14, 14, 18); scR.add(fill);
  const dc = dioramaCam({ W, H, EL: 36, AZ: 45, DIST: 70 }), camR = dc.cam; let postR;
  { const hide = []; scR.traverse(o => { if (o.material && !o.isInstancedMesh && (o.material.transparent || o.isLine || o.material.transmission)) hide.push(o); }); postR = makeAO(rd, scR, camR, W, H, { ao: Q.get('ao') !== '0', hide, radius: .6, thickness: 2, scale: 1.2 }); }
  postR.tilt.hazeCol.value.set('#f3dfc7');
  const px = PHONE.x, py = DESK.h + .2, pz = PHONE.z;
  // k kamar: pelan mendekat (s01), zoom ke meja dan HP (s02), diam sampai kabut; s10: kembali menjauh ke x1
  const roomK = t => t < 2.25 ? .1 * E(t / 2.25) : t < T_IN ? lerp(.1, 1, E((t - 2.25) / 1.2)) : lerp(1, 0, E((t - T_OUT) / 2.5));
  const FR = +(Q.get('fr') ?? 2.1), fillK = t => t < 3.3 ? 0 : t < T_IN ? E((t - 3.3) / .75) : t >= T_OUT ? 1 - E((t - T_OUT) / .9) : 0;   // FR = lebar jendela ortho (satuan dunia) saat layar HP memenuhi frame
  // ───── adegan bongkar
  const scO = new THREE.Scene(), body = { group: new THREE.Group() }, parts = await buildParts(PARTS);
  const exp = makeExplain({ ...st, sc: scO }, { defs: PARTS, parts, body, dynamic: true, focusFit: true, baseZoom: 6, az: .9, el: .42, guideMode: 'corners', fit: 'orbit', fitMx: 1.0, fitMy: 1.9, heat: HEAT, heatI: 1, tiltStr: 22, bg: TH.bg.close(), envIntensity: 1.0, exposure: 1.15 });
  const red = new THREE.PointLight('#ff4a1a', 0, 30, 1.4); red.position.set(0, 2.5, 3); scO.add(red);
  const dust = makeDust(scO, { n: 150, box: [20, 16, 12], center: [0, 0, -2], size: .16, color: '#d6c8ff', opacity: .5, speed: .1 });
  PARTS.find(p => p.id === 'pcb').titikKamera.el = .55;
  // satu bingkai fokus per bagian: [fitMx, fitMy, azimut tambahan]
  const FOC = { pcb: [1.15, 1.95, .6], battery: [1.3, 1.9, -.05], heat: [1.4, 2.1, 0] };
  const ORD = PARTS.map(p => p.id);
  const ex_i = (t, i) => {   // i = indeks lapis (0 = tutup belakang ... 6 = kaca)
    if (t < 29.51) { const op = E((t - 4.4 - (6 - i) * .1) / .7); let c = 1; if (t >= 21.25 && t < 22.05) c = lerp(1, .38, E((t - 21.25) / .8)); else if (t >= 22.05) c = lerp(.38, 1, E((t - 22.05) / .8)); return op * c; }
    return 1 - E((t - 29.51 - i * .08) / .7);
  };
  const camAt = t => {   // { id, k }
    if (t < 5.0) return { id: '', k: 0 };
    if (t < 12.32) return { id: 'pcb', k: t < 5.9 ? E((t - 5.0) / .9) : t < 11.4 ? 1 : 1 - E((t - 11.4) / .9) };
    if (t < 18.72) return { id: 'battery', k: t < 13.22 ? E((t - 12.32) / .9) : t < 17.8 ? 1 : 1 - E((t - 17.8) / .9) };
    if (t < 21.25) return { id: 'heat', k: t < 19.6 ? E((t - 18.72) / .9) : t < 20.4 ? 1 : 1 - E((t - 20.4) / .85) };
    if (t < 29.51) return { id: 'battery', k: t < 22.15 ? E((t - 21.25) / .9) : t < 28.6 ? 1 : 1 - E((t - 28.6) / .9) };
    return { id: '', k: 0 };
  };
  const heatAt = (id, t) => {
    const pulse = (t > 21.25 && t < 23.39) ? 1 + .1 * Math.sin(t * 5.5) : 1;
    if (id === 'pcb') { let v = .1 + .95 * E((t - 7.9) / 1.6); if (t > 21.25 && t < 23.39) v *= 1 + .35 * E((t - 21.25) / 1.2); if (t > 23.39) v = lerp(v, .75, E((t - 23.39) / .8)); return v * pulse; }
    if (id === 'battery') { let v = .05 + .95 * E((t - 14.32) / 1.6); if (t > 21.25 && t < 23.39) v *= 1 + .3 * E((t - 21.25) / 1.2); if (t > 23.39) v = lerp(v, 1.5, E((t - 23.39) / .8)); return v * pulse; }
    if (id === 'heat') { const v = .1 + .9 * E((t - 18.72) / 1.6); return (t > 21.25 && t < 23.39 ? v * (1 + .4 * E((t - 21.25) / 1.2)) : v) * pulse; }
    return 1;
  };
  exp.heatFn = (id, t) => heatAt(id, t);
  const bodyBat = (() => { let m = null; parts.battery.traverse(o => { if (o.userData && o.userData.isBody) m = o; }); return m; })();
  const col0 = bodyBat ? bodyBat.material.color.clone() : null, hotCol = new THREE.Color('#e8998a');
  const TWF = { pcb: .9, battery: .64, heat: .72 };
  const preAt = t => t < 5.4 ? 1 - E((t - T_IN) / 1.1) : t >= 34.2 ? E((t - 34.2) / .85) : 0;   // 1 = layar HP memenuhi frame (sambungan dengan adegan kamar)
  exp.ghostFn = id => ORD.indexOf(id) < ORD.indexOf(exp.camId) ? .16 : .1;
  const mixRect = k => { const R = exp.rects(); let u = [1e9, 1e9, -1e9, -1e9]; for (const d of PARTS) { const r = R[d.id]; u = [Math.min(u[0], r[0]), Math.min(u[1], r[1]), Math.max(u[2], r[2]), Math.max(u[3], r[3])]; } const f = R[exp.camId] || u; return u.map((v, n) => lerp(v, f[n], k)); };
  const expState = t => {
    exp.exFn = (id, i) => ex_i(t, i); const c = camAt(t); exp.camId = c.id || 'pcb'; exp.camK = c.k;
    for (const d of PARTS) parts[d.id].visible = !(c.k > .3 && ORD.indexOf(d.id) > ORD.indexOf(exp.camId)) && !(d.id === 'glass' && c.k > .15);
    const F = FOC[exp.camId] || FOC.pcb; exp.focusAz = F[2];
    const side = E((t - 16.24) / .9) * (1 - E((t - 17.9) / .8)), pr = preAt(t);   // s09 tampak samping
    exp.elOff = -.26 * side + .21 * pr; exp.azOff = -.55 * side - 1.806 * pr;
    exp.lightK = 1; const lock = t > 21.25 && t < 23.6 ? E((t - 21.25) / 1.0) * (1 - E((t - 23.0) / .6)) : 0; red.intensity = lock * (120 + 60 * Math.sin(t * 6));
    if (bodyBat) { const b = t > 23.39 ? E((t - 24.2) / 3.8) : 0; bodyBat.scale.set(1 + .03 * b, 1 + 1.1 * b, 1 + .03 * b); bodyBat.material.color.copy(col0).lerp(hotCol, b * .6); }
    return c;
  };
  // bingkai: lebar subjek 65-75% dan pusat vertikal di y 42%, dihitung per frame dari kotak layar nyata (deterministik: iterasi tetap)
  const frameFit = (t, c) => {
    const k = cl(c.k), pr = preAt(t), tip = E((t - 29.51) / .9) * (1 - E((t - 34.6) / .5)), side = E((t - 16.24) / .9) * (1 - E((t - 17.9) / .8));
    let tw = lerp(.78, .8, Math.max(side, tip)), cy = lerp(.42 * H, 620, tip);
    tw = lerp(tw, .68, tip); tw = lerp(tw, TWF[exp.camId] || .72, k); cy = lerp(cy, .42 * H, k); tw = lerp(tw, +(Q.get('tw0') ?? 1.9), pr); cy = lerp(cy, .5 * H, pr);
    const F = FOC[exp.camId] || FOC.pcb; let push = 1, fx = F[0], fy = F[1]; exp.shiftX = 0; exp.shiftY = 0;
    for (let it = 0; it < 4; it++) { exp.push = push; exp.fitMx = fx; exp.fitMy = fy; exp.onFrame(t); const R = mixRect(k), r = cl(Math.min(tw * W / (R[2] - R[0]), .66 * H / (R[3] - R[1])), .4, 2.5); push *= r; fx /= r; fy /= r; }
    exp.push = push; exp.fitMx = fx; exp.fitMy = fy; exp.onFrame(t); const R = mixRect(k); exp.shiftX = (R[0] + R[2]) / 2 - W / 2; exp.shiftY = (R[1] + R[3]) / 2 - cy; exp.onFrame(t);
  };
  // ───── kerangka per frame
  const out = { cam: camR, post: postR, zoom: 1, scene: 'room' }; let ve = null;
  const TRANS = [];   // tanpa kabut: perpindahan lewat layar HP (match cut)
  out.onFrame = t => {
    tickGame(t); ve = veil(t, TRANS); const vv = ve ? ve.v : 0;
    if (t < T_IN || t >= T_OUT) {
      out.scene = 'room'; out.cam = camR; out.post = postR; rd.toneMappingExposure = 1.0; swayTrees(scR, t, .02);
      const p = dc.pose(roomK(t), { vw: [28.6, 4.6], from: [-.5, 2.5, -1], to: [px, py, pz], zmax: 6 }), k = p.k, fk = fillK(t), ff = lerp(1, FR / 4.6, fk);
      camR.left *= ff; camR.right *= ff; camR.top *= ff; camR.bottom *= ff; camR.updateProjectionMatrix();
      postR.tilt.str.value = lerp(16, 3, k) * (1 - fk) + vv * 8; postR.tilt.center.value = lerp(.5, .55, k); postR.tilt.width.value = lerp(.13, .3, k) * (1 - vv * .5); postR.tilt.haze.value = lerp(.4, .08, k) * (1 - fk) + vv * .25; out.zoom = p.zoom / ff;
    } else {
      out.scene = 'ex'; out.post = exp.post; out.cam = exp.cam; const c = expState(t); frameFit(t, c); dust.update(t); out.zoom = exp.zoom; out.c = c; exp.post.tilt.str.value = Math.max(exp.post.tilt.str.value, vv * 10); exp.post.tilt.haze.value = vv * .25;
    }
    out.t = t; st.cam = out.cam; st.post = out.post;
  };
  // ───── HUD
  const TRAIL = ['Kamar', 'Meja', 'HP', 'Chip'], NAME = { pcb: 'Chip', battery: 'Baterai', heat: 'Pendingin' };
  const LABELS = [{ id: 'pcb', an: 'soc', t0: 4.6, t1: 6.14, n: 1, title: 'Chip', sub: 'otak HP, paling panas', uy: 780 }, { id: 'battery', an: 'label', t0: 12.6, t1: 14.32, n: 2, title: 'Baterai', sub: 'kantong lithium', uy: 780 }, { id: 'heat', an: 'copper', t0: 19.0, t1: 21.25, n: 3, title: 'Pendingin', sub: 'lempeng tembaga', uy: 780 }];
  const TIPS = [{ t0: 29.51, title: 'Lepas casing saat dicas', ic: 'case' }, { t0: 31.19, title: 'Jangan main game berat sambil ngecas', ic: 'game' }, { t0: 33.04, title: 'Jauhkan dari matahari dan bantal', ic: 'sun' }];
  const icon = (x, kind, cx, cy, tt) => {
    x.save(); x.translate(cx, cy); x.lineCap = 'round'; x.lineJoin = 'round'; const ink = '#1d2430', P = '#f6f1e7';
    if (kind === 'case') { x.fillStyle = '#49c6a5'; x.strokeStyle = ink; x.lineWidth = 5; x.beginPath(); x.roundRect(-30, -46, 60, 100, 12); x.fill(); x.stroke(); x.fillStyle = '#2a3a52'; x.beginPath(); x.roundRect(-22, -36, 44, 80, 7); x.fill();
      x.strokeStyle = '#ff7a3d'; x.lineWidth = 6; x.setLineDash([9, 8]); const lift = 14 * Math.sin(tt * 4); x.beginPath(); x.roundRect(-40, -58 - 12 - lift, 80, 124, 18); x.stroke(); x.setLineDash([]); x.beginPath(); x.moveTo(0, -90 - lift); x.lineTo(0, -112 - lift); x.moveTo(-9, -102 - lift); x.lineTo(0, -112 - lift); x.lineTo(9, -102 - lift); x.stroke(); }
    if (kind === 'game') { x.fillStyle = '#6c7ae0'; x.strokeStyle = ink; x.lineWidth = 5; x.beginPath(); x.roundRect(-46, -26, 92, 52, 24); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.fillRect(-30, -4, 22, 8); x.fillRect(-23, -11, 8, 22); x.beginPath(); x.arc(20, -8, 6, 0, 7); x.arc(32, 6, 6, 0, 7); x.fill();
      x.strokeStyle = '#e0452f'; x.lineWidth = 9; x.beginPath(); x.moveTo(-56, -42); x.lineTo(56, 42); x.stroke(); }
    if (kind === 'sun') { x.strokeStyle = ink; x.lineWidth = 5; x.fillStyle = '#ffd34d'; x.beginPath(); x.arc(-14, -14, 24, 0, 7); x.fill(); x.stroke(); x.lineWidth = 5; x.strokeStyle = '#ffb02e'; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; x.beginPath(); x.moveTo(-14 + Math.cos(a) * 32, -14 + Math.sin(a) * 32); x.lineTo(-14 + Math.cos(a) * 42, -14 + Math.sin(a) * 42); x.stroke(); }
      x.fillStyle = '#d9d2f0'; x.strokeStyle = ink; x.lineWidth = 5; x.beginPath(); x.roundRect(-4, 6, 56, 38, 14); x.fill(); x.stroke(); x.strokeStyle = '#e0452f'; x.lineWidth = 9; x.beginPath(); x.moveTo(-50, -46); x.lineTo(56, 50); x.stroke(); }
    x.restore();
  };
  const tipCard = (x, i, tt) => {
    const w = 800, h = 164, X = 54, Y = 860 + i * (h + 18), pop = eob(tt / .35), a = cl(tt / .15); x.save(); x.globalAlpha = a; x.translate(X + w / 2, Y + h / 2); x.scale(.9 + .1 * pop, .9 + .1 * pop); x.translate(-(X + w / 2), -(Y + h / 2));
    x.shadowColor = 'rgba(15,15,35,.4)'; x.shadowBlur = 22; x.shadowOffsetY = 8; x.beginPath(); x.roundRect(X, Y, w, h, 26); x.fillStyle = '#f6f1e7'; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 4; x.strokeStyle = '#1d2430'; x.stroke();
    x.beginPath(); x.arc(X + 62, Y + h / 2, 38, 0, 7); x.fillStyle = '#ff7a3d'; x.fill(); x.lineWidth = 4; x.stroke(); x.font = '900 46px InterX, Inter, sans-serif'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), X + 62, Y + h / 2 + 2);
    icon(x, TIPS[i].ic, X + 190, Y + h / 2, tt); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = '#1d2430'; x.font = '800 40px InterX, Inter, sans-serif';
    const words = TIPS[i].title.split(' '), lines = ['']; for (const wd of words) { const tr = (lines[lines.length - 1] + ' ' + wd).trim(); if (x.measureText(tr).width > w - 330 && lines[lines.length - 1]) lines.push(wd); else lines[lines.length - 1] = tr; }
    const y0 = Y + h / 2 - (lines.length - 1) * 26 + 14; lines.forEach((ln, k) => x.fillText(ln, X + 270, y0 + k * 52)); x.restore();
  };
  out.draw = (t, hx, S) => {
    hx.clearRect(0, 0, W, H); const ex = out.scene === 'ex', c = out.c || { id: '', k: 0 };
    // cincin zoom + jejak
    { let idx, name3 = 'Chip'; if (!ex) idx = (t < 2.25 || t >= T_OUT && roomK(t) < .5) ? 0 : 1; else { idx = c.k > .5 ? 3 : 2; name3 = NAME[c.id] || 'Chip'; }
      const tr = TRAIL.slice(); tr[3] = name3; if (t >= 21.25 && t < 23.39) idx = 2; TH.zoom(hx, { zoom: Math.max(1, Math.round(out.zoom)), trail: tr, idx, crumb: [tr[0], tr[idx]] }, Math.min(t, 1) + (ex ? 1 : 0)); }
    if (!ex && t < 2.25) { const v = new THREE.Vector3(PHONE.x, DESK.h + .3, PHONE.z).project(camR), X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H, pu = (t % 1.6) / 1.6; hx.save(); hx.strokeStyle = 'rgba(255,122,61,' + (.95 - pu * .95) + ')'; hx.lineWidth = 6; hx.beginPath(); hx.arc(X, Y, 20 + pu * 70, 0, 7); hx.stroke(); hx.restore(); }
    if (!ex && t >= 3.3 && t < 3.9) { const v = new THREE.Vector3(PHONE.x, DESK.h + .3, PHONE.z).project(camR), X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H, w = TH.measure('HP dicas', 'kabel masuk stopkontak'); hx.save(); hx.globalAlpha = cl((3.9 - t) / .25); TH.label(hx, { ax: X, ay: Y, bx: 54, uy: 760, attach: 'r', title: 'HP dicas', sub: 'kabel masuk stopkontak', w: w || undefined }, t - 3.3); hx.restore(); }
    if (ex) for (const L of LABELS) if (t >= L.t0 && t < L.t1) { const a = exp.proj(L.id, L.an), w = TH.measure(L.title, L.sub); hx.save(); hx.globalAlpha = cl((L.t1 - t) / .3); TH.label(hx, { ax: a[0], ay: a[1], bx: 54, uy: L.uy, attach: 'r', title: L.title, sub: L.sub, num: L.n, w: w || undefined }, t - L.t0); hx.restore(); }
    if (ex && t > 16.4 && t < 18.6) { const k = E((t - 16.4) / .5) * (1 - E((t - 18.2) / .4)); hx.save(); hx.globalCompositeOperation = 'lighter'; for (const [id, an] of [['pcb', 'soc'], ['battery', 'label']]) { const a = exp.proj(id, an), pu = .7 + .3 * Math.sin(t * 6 + (id === 'pcb' ? 0 : 2)), r = 120 * pu, g = hx.createRadialGradient(a[0], a[1], 4, a[0], a[1], r); g.addColorStop(0, `rgba(255,110,40,${.95 * k})`); g.addColorStop(.45, `rgba(255,60,20,${.45 * k})`); g.addColorStop(1, 'rgba(255,60,20,0)'); hx.fillStyle = g; hx.beginPath(); hx.arc(a[0], a[1], r, 0, 7); hx.fill(); } hx.restore(); }
    // gambar tekanan panas terkunci: pendar merah berdenyut
    if (ex && t > 21.25 && t < 23.6) { const k = E((t - 21.25) / 1.0) * (1 - E((t - 23.0) / .6)), pul = .75 + .25 * Math.sin(t * 6); hx.save(); hx.globalCompositeOperation = 'lighter'; const g = hx.createRadialGradient(W / 2, 880, 60, W / 2, 880, 760); g.addColorStop(0, `rgba(255,70,20,${.55 * k * pul})`); g.addColorStop(.6, `rgba(255,40,10,${.22 * k * pul})`); g.addColorStop(1, 'rgba(255,40,10,0)'); hx.fillStyle = g; hx.fillRect(0, 0, W, H); hx.restore(); }
    // stempel fakta
    if (ex && t >= 25.16 && t < 29.51) { const tt = t - 25.16, small = t >= 27.12 ? 'baterai Li-ion' : '', a = t > 29.16 ? cl((29.51 - t) / .35) : 1; hx.save(); hx.globalAlpha = a;
      TH.fact(hx, { top: 'DIISI CEPAT', big: '5-45 °C', small, sub: small ? 'aman saat mengisi' : '', src: SRC, cx: 640, cy: 430, r: 150, srcX: 640, srcY: 628 }, tt);
      hx.restore(); }
    // tiga tip
    if (ex) TIPS.forEach((q, i) => { if (t >= q.t0 && t < 35.05) { hx.save(); if (t > 34.65) hx.globalAlpha = cl((35.05 - t) / .4); tipCard(hx, i, t - q.t0); hx.restore(); } });
    // judul hook di atas adegan kamar (caption s01 disembunyikan selama judul tampil)
    if (!ex && t < 2.3) TH.hookTitle(hx, { kicker: 'HP KAMU', title: ['PANAS'], ribbon: 'waktu dicas sambil main game?', times: [.2, .5, .8], tOut: 2.25, outDur: .4, style: 'B' }, t);
    // caption per frasa
    for (const cp of CAPTIONS) { if (cp.t0 === 0 && t < 2.3) continue; if (t >= cp.t0 && t < cp.t1 + .12) { hx.save(); hx.globalAlpha = cl((cp.t1 + .12 - t) / .12); TH.caption(hx, cp.words.map(w => ({ ...w, t: w.t - cp.t0 })), t - cp.t0, { y: cp.y || 1500, cx: 500, maxW: 860 }); hx.restore(); } }
    drawVeil(hx, W, H, ve);
  };
  out.exp = exp; out.B = B;
  return out;
}
