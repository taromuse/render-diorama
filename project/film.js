// RumaHacks #2 "Nasi cepat basi dan bau". scene=room (set lebar) | video.
import { createStage } from './engine/stage.js';
import { getTheme } from './engine/theme.js';
import { buildVideo, buildRoomScene } from './video.js';
import { B } from './script.js';
const st = createStage(), { W, H, Q, rd } = st, SCENE = st.scene || 'room';
const TH = getTheme(Q.get('theme') || 'bongkar');
let post, cam, onFrame, vid = null, S = null;
if (SCENE === 'video') { vid = await buildVideo(st, TH); st.hud = 'video'; cam = vid.cam; post = vid.post; onFrame = vid.onFrame; }
else {
  S = buildRoomScene(st); cam = S.cam; post = S.post;
  onFrame = t => { S.dc.pose(1, { vw: [26, 26], from: [0, 5.2, 0], to: [0, 5.2, 0], zmax: 3 }); post.tilt.str.value = 2.6; post.tilt.center.value = .54; post.tilt.width.value = .22; post.tilt.haze.value = .07; rd.toneMappingExposure = 1.05; };
}
st.use({ cam, post, onFrame });
function drawHUD(t, hx, Sx) {
  if (vid) { vid.draw(t, hx, Sx); return; }
  hx.clearRect(0, 0, W, H); const h = t + Sx.ho;
  TH.zoom(hx, { zoom: 1, trail: ['Set', 'Rice Cooker'], idx: 0, crumb: ['RUMAHACKS', 'RICE COOKER'] }, h);
  if (st.hud === 'a') TH.hookTitle(hx, { kicker: 'NASIMU', title: ['CEPAT BASI', 'DAN BAU?'], ribbon: 'beresin sendiri, modal lap dan cuka', times: [.15, .45, .8], tOut: 99, outDur: .45, style: 'B', maxW: 780 }, h);
}
st.start({ draw: drawHUD });
