// Rice cooker untuk RumaHacks #2 — dibangun untuk DIBONGKAR-PASANG
// mengikuti langkah tips: panci dalam, tutup dalam, katup uap, dan gelas
// penampung air bisa lepas ke meja; kotoran adalah lapisan material
// terpisah yang bisa memudar (dibersihkan): pati di tutup dalam + katup,
// kerak di panci, air keruh di penampung, kotoran di karet, noda di pelat
// pemanas. Badan TIDAK dibuka dan TIDAK direndam (keselamatan, FACTS.md).
// Kerangka: grup berdiri di permukaan meja (y=0 lokal), depan menghadap
// +Z (penonton). Tutup berengsel di belakang (pivot z=-1.5, y=2.55).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mulberry } from './engine/rng.js';

const std = o => new THREE.MeshStandardMaterial(o);
const phys = o => new THREE.MeshPhysicalMaterial(o);
const CREAM = '#e9e4d8', CREAM2 = '#ddd5c2', INK = '#2b3038', ORANGE = '#ff7a3d', TEAL = '#2fa79b';
const dirtMat = (color, op) => new THREE.MeshStandardMaterial({ color, roughness: 1, transparent: true, opacity: op });

export function buildRiceCooker() {
  const g = new THREE.Group(), api = { group: g, hideExtra: [] };
  const cream = phys({ color: CREAM, roughness: .4, clearcoat: .35 }), cream2 = phys({ color: CREAM2, roughness: .5, clearcoat: .2 });
  const dark = phys({ color: INK, roughness: .5, metalness: .3, clearcoat: .3 });
  // ───── badan: kaki + bodi + panel depan + lampu indikator
  for (const [fx, fz] of [[-1.2, 1.2], [1.2, 1.2], [-1.2, -1.2], [1.2, -1.2]]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(.22, .26, .18, 12), dark); foot.position.set(fx, .09, fz); g.add(foot);
  }
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.98, 2.3, 36), cream); body.position.y = 1.32; g.add(body);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.84, .34, 36), phys({ color: ORANGE, roughness: .45, clearcoat: .4 })); band.position.y = .62; g.add(band);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.74, .07, 10, 48), cream2); rim.rotation.x = Math.PI / 2; rim.position.y = 2.47; g.add(rim);
  const panel = new THREE.Mesh(new RoundedBoxGeometry(1.15, .62, .18, 3, .07), cream2); panel.position.set(0, 1.28, 1.86); g.add(panel);
  const lever = new THREE.Mesh(new RoundedBoxGeometry(.5, .2, .14, 2, .05), dark); lever.position.set(0, 1.12, 1.97); g.add(lever);
  const cookMat = std({ color: '#e2483d', roughness: .4, emissive: '#e2483d', emissiveIntensity: .05 });
  const cookDot = new THREE.Mesh(new THREE.SphereGeometry(.085, 12, 10), cookMat); cookDot.position.set(-.28, 1.42, 1.97); g.add(cookDot);
  const warmMat = std({ color: '#e8a23a', roughness: .4, emissive: '#e8a23a', emissiveIntensity: .8 });
  const warmDot = new THREE.Mesh(new THREE.SphereGeometry(.085, 12, 10), warmMat); warmDot.position.set(.28, 1.42, 1.97); g.add(warmDot);
  api.cookLight = cookMat; api.warmLight = warmMat;
  // ───── rongga + pelat pemanas + noda bakar (hanya terlihat saat panci
  // diangkat keluar — pelat tertutup panci saat panci terpasang)
  const plateG = new THREE.Group(); g.add(plateG); api.plateG = plateG;
  const cavity = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.56, .1, 32), std({ color: '#3a3f46', roughness: .8 })); cavity.position.y = 2.42; plateG.add(cavity);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.34, 1.34, .09, 32), std({ color: '#8f959c', roughness: .35, metalness: .85 })); plate.position.y = 2.46; plateG.add(plate);
  const sensor = new THREE.Mesh(new THREE.CylinderGeometry(.3, .34, .12, 18), std({ color: '#6d7278', roughness: .4, metalness: .8 })); sensor.position.y = 2.52; plateG.add(sensor);
  const stainMat = dirtMat('#4a3a26', .8);
  const R = mulberry(31);
  for (let i = 0; i < 4; i++) { const a = R() * Math.PI * 2, rr = .45 + R() * .7, st = new THREE.Mesh(new THREE.CircleGeometry(.16 + R() * .14, 10), stainMat);
    st.rotation.x = -Math.PI / 2; st.position.set(Math.cos(a) * rr, 2.512, Math.sin(a) * rr); plateG.add(st); }
  // ───── panci dalam (grup bisa lepas ke meja) + nasi + kerak
  const potG = new THREE.Group(); potG.position.set(0, .98, 0); g.add(potG); api.potG = potG;
  const potOut = phys({ color: '#33373d', roughness: .45, metalness: .35, clearcoat: .3 });
  const potWall = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.32, 1.5, 32, 1, true), potOut); potWall.position.y = .75; potWall.material.side = THREE.DoubleSide; potG.add(potWall);
  const potBot = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, .08, 32), potOut); potBot.position.y = .04; potG.add(potBot);
  const potRim = new THREE.Mesh(new THREE.TorusGeometry(1.5, .055, 10, 44), std({ color: '#9aa0a8', roughness: .3, metalness: .9 })); potRim.rotation.x = Math.PI / 2; potRim.position.y = 1.5; potG.add(potRim);
  for (const sd of [-1, 1]) { const hd = new THREE.Mesh(new THREE.TorusGeometry(.3, .05, 8, 18, Math.PI), potOut); hd.position.set(sd * 1.52, 1.28, 0); hd.rotation.z = sd * Math.PI / 2; potG.add(hd); }
  const kerakMat = dirtMat('#8a6b3a', .9);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + R() * .5, kr = new THREE.Mesh(new THREE.CircleGeometry(.2 + R() * .13, 9), kerakMat);
    kr.position.set(Math.cos(a) * .95, .1, Math.sin(a) * .95); kr.rotation.x = -Math.PI / 2; potG.add(kr); }
  const riceMat = phys({ color: '#cfc39f', roughness: .95, transparent: true, opacity: 1 });
  const rice = new THREE.Mesh(new THREE.SphereGeometry(1.34, 24, 12), riceMat); rice.scale.y = .38; rice.position.y = 1.24; potG.add(rice);
  api.riceMat = riceMat;
  potG.userData.home = { p: potG.position.clone(), q: potG.quaternion.clone() };
  // ───── tutup luar (engsel belakang) + pegangan
  const lidG = new THREE.Group(); lidG.position.set(0, 2.62, -1.5); g.add(lidG); api.lidG = lidG;
  // kubah = CAP bola pipih dua sisi (bukan bola penuh — bola penuh terbaca
  // sebagai "bola" saat tutup terbuka, temuan golden frame ronde 1)
  const domeMat = phys({ color: CREAM, roughness: .4, clearcoat: .35, side: THREE.DoubleSide });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.82, 32, 16, 0, Math.PI * 2, 0, Math.PI * .55), domeMat); dome.scale.y = .45; dome.position.set(0, .1, 1.5); lidG.add(dome);
  const lidRim = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.84, .22, 36), cream2); lidRim.position.set(0, .02, 1.5); lidG.add(lidRim);
  const handle = new THREE.Mesh(new RoundedBoxGeometry(1.1, .18, .34, 2, .07), dark); handle.position.set(0, .78, 1.5); lidG.add(handle);
  const lidBtn = new THREE.Mesh(new RoundedBoxGeometry(.44, .16, .2, 2, .06), phys({ color: ORANGE, roughness: .45 })); lidBtn.position.set(0, .18, 3.28); lidG.add(lidBtn);
  // ───── katup uap (anak tutup; bisa lepas — pose lokal dihitung ulang
  // terhadap tutup terbuka di video.js lewat matriks, lihat buildVideo)
  const valveG = new THREE.Group(); valveG.position.set(-.78, .78, 2.15); lidG.add(valveG); api.valveG = valveG;
  const vBase = new THREE.Mesh(new THREE.CylinderGeometry(.21, .25, .18, 16), cream2); vBase.position.y = .02; valveG.add(vBase);
  const vCap = new THREE.Mesh(new THREE.SphereGeometry(.21, 16, 10), phys({ color: TEAL, roughness: .4, clearcoat: .4 })); vCap.scale.y = .75; vCap.position.y = .16; valveG.add(vCap);
  const patiValveMat = dirtMat('#a68d54', .9);
  const vGunk = new THREE.Mesh(new THREE.TorusGeometry(.13, .05, 8, 16), patiValveMat); vGunk.rotation.x = Math.PI / 2; vGunk.position.y = .1; valveG.add(vGunk);
  valveG.userData.home = { p: valveG.position.clone(), q: valveG.quaternion.clone() };
  // ───── tutup dalam + karet (anak tutup; bisa lepas seperti katup)
  const innerLidG = new THREE.Group(); innerLidG.position.set(0, -.02, 1.5); lidG.add(innerLidG); api.innerLidG = innerLidG;
  const ilPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, .1, 32), std({ color: '#d6d9de', roughness: .38, metalness: .35 })); innerLidG.add(ilPlate);
  const ilKnob = new THREE.Mesh(new THREE.SphereGeometry(.16, 14, 10), dark); ilKnob.position.y = -.12; innerLidG.add(ilKnob);
  const patiLidMat = dirtMat('#cbb98a', .8);
  const pati = new THREE.Mesh(new THREE.CylinderGeometry(1.46, 1.46, .03, 32), patiLidMat); pati.position.y = -.06; innerLidG.add(pati);
  const grimeMat = dirtMat('#7d724f', .7);
  const gasket = new THREE.Mesh(new THREE.TorusGeometry(1.44, .085, 10, 44), std({ color: '#5a5148', roughness: .9 })); gasket.rotation.x = Math.PI / 2; gasket.position.y = -.04; innerLidG.add(gasket);
  const grime = new THREE.Mesh(new THREE.TorusGeometry(1.44, .095, 10, 44), grimeMat); grime.rotation.x = Math.PI / 2; grime.position.y = -.04; innerLidG.add(grime);
  innerLidG.userData.home = { p: innerLidG.position.clone(), q: innerLidG.quaternion.clone() };
  // ───── gelas penampung air kondensasi di sisi kiri badan + air keruh
  const collectorG = new THREE.Group(); collectorG.position.set(-2.02, 1.35, -.2); g.add(collectorG); api.collectorG = collectorG;
  const cup = new THREE.Mesh(new RoundedBoxGeometry(.62, 1.05, .85, 2, .08), phys({ color: '#b9c8cf', roughness: .15, clearcoat: .5, transparent: true, opacity: .55 })); collectorG.add(cup);
  const murkMat = dirtMat('#6f6136', .85);
  const murk = new THREE.Mesh(new RoundedBoxGeometry(.5, .78, .73, 2, .06), murkMat); murk.position.y = -.06; collectorG.add(murk);
  api.murkMat = murkMat;
  collectorG.userData.home = { p: collectorG.position.clone(), q: collectorG.quaternion.clone() };
  api.dirtMats = { patiLid: patiLidMat, patiValve: patiValveMat, kerak: kerakMat, grime: grimeMat, stain: stainMat };
  // ───── terminal listrik di meja + colokan + kabel (pola sama video #1)
  const strip = new THREE.Group(); strip.position.set(-3.6, 0, -1.9); g.add(strip);
  const sBody = new THREE.Mesh(new RoundedBoxGeometry(1.9, .26, .8, 3, .08), phys({ color: '#f0ece2', roughness: .4, clearcoat: .3 })); sBody.position.y = .13; strip.add(sBody);
  for (const sx of [-.5, .35]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .04, 14), std({ color: '#d8d2c2', roughness: .5 })); s.position.set(sx, .27, 0); strip.add(s); }
  const sDot = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), std({ color: '#e2483d', roughness: .4, emissive: '#e2483d', emissiveIntensity: .7 })); sDot.position.set(.78, .28, 0); strip.add(sDot); api.stripLight = sDot.material;
  const plugG = new THREE.Group(); g.add(plugG); api.plugG = plugG;
  const pBody = new THREE.Mesh(new RoundedBoxGeometry(.36, .24, .55, 3, .07), std({ color: INK, roughness: .5 })); plugG.add(pBody);
  for (const px of [-.09, .09]) { const pr = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .22, 8), std({ color: '#c8ccd2', metalness: .9, roughness: .3 })); pr.position.set(px, -.2, .05); plugG.add(pr); }
  plugG.userData.home = { p: new THREE.Vector3(-3.25, .42, -1.9), q: new THREE.Quaternion() };
  plugG.userData.out = { p: new THREE.Vector3(-2.45, .16, -1.05), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(.2, .6, 1.45)) };
  plugG.position.copy(plugG.userData.home.p);
  const cableMat = std({ color: '#23262c', roughness: .65 });
  let cable = null;
  api.updateCable = () => {
    const a = new THREE.Vector3(-.9, .55, -1.75), b = new THREE.Vector3(-2.2, .08, -2.6);
    const c = plugG.position.clone(); c.z -= .3;
    const geo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, b, c), 20, .05, 6);
    if (!cable) { cable = new THREE.Mesh(geo, cableMat); g.add(cable); } else { cable.geometry.dispose(); cable.geometry = geo; }
  };
  api.updateCable();
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return api;
}
// ───── baskom rendaman (air hangat + sabun + sedikit cuka untuk bagian lepas)
export function buildBasin() {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 1.6, .95, 28, 1, true), phys({ color: TEAL, roughness: .5, clearcoat: .3, side: THREE.DoubleSide })); wall.position.y = .48; g.add(wall);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, .07, 28), phys({ color: TEAL, roughness: .5 })); bot.position.y = .04; g.add(bot);
  const rimB = new THREE.Mesh(new THREE.TorusGeometry(2.05, .06, 8, 40), phys({ color: '#26857a', roughness: .5 })); rimB.rotation.x = Math.PI / 2; rimB.position.y = .95; g.add(rimB);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, .05, 28), phys({ color: '#bcd8d2', roughness: .1, clearcoat: .8, transparent: true, opacity: .8 })); water.position.y = .78; g.add(water);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
// ───── botol cuka dapur kecil
export function buildVinegarBottle() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.3, .33, .78, 16), phys({ color: '#e8e2cc', roughness: .12, clearcoat: .6, transparent: true, opacity: .8 })); g.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.11, .26, .3, 12), phys({ color: '#e8e2cc', roughness: .12, clearcoat: .6, transparent: true, opacity: .8 })); neck.position.y = .53; g.add(neck);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .16, 12), std({ color: '#e2483d', roughness: .45 })); cap.position.y = .74; g.add(cap);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
// ───── lap kain (mengelap karet + pelat pemanas) dan spons + kuas (cuci)
export function buildCloth() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new RoundedBoxGeometry(.95, .14, .7, 2, .06), std({ color: '#7cc2ff', roughness: 1 })); g.add(c);
  const c2 = new THREE.Mesh(new RoundedBoxGeometry(.8, .1, .55, 2, .05), std({ color: '#a8d4f5', roughness: 1 })); c2.position.set(.08, .1, .05); c2.rotation.y = .3; g.add(c2);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
export function buildSponge() {
  const g = new THREE.Group();
  const s = new THREE.Mesh(new RoundedBoxGeometry(.85, .3, .58, 2, .09), std({ color: '#f2c230', roughness: 1 })); g.add(s);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(.85, .07, .58), std({ color: '#3f7d4e', roughness: 1 })); pad.position.y = .18; g.add(pad);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
export function buildBrush() {
  const g = new THREE.Group();
  const h = new THREE.Mesh(new RoundedBoxGeometry(.16, .78, .12, 2, .05), phys({ color: ORANGE, roughness: .45 })); g.add(h);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.3, .26, .16), std({ color: '#d9d2c0', roughness: 1 })); b.position.y = -.5; g.add(b);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
