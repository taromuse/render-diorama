import React from 'react';
import {
  C, FONT, Dust, Foreground, SCH, SchLabel, Sparkle,
  Pose, ShotProps, basePose, faceAt, walkPose, walkPhase, joints, toWorld, kf, clamp, lerp, easeInOut, backOut, settle, camV,
} from '../../engine';
import { Tokoh, UTAMA_PUTIH, TEMAN, NISA } from '../../engine/cast-islami';
import { DiningRoomV, TableFrontV, TableFood, DawnHouseV, StreetV, WartegV, SchematicV, Steam } from './sets';

// "Apa yang terjadi di tubuhmu saat puasa?" — twenty-five shots in a 1080x1920 world, one day from sahur to
// maghrib. The episode's motif (the clock + fuel chip) lives in the "hari" look's Overlay in index.tsx; the
// shots themselves only draw the world. Every shot is a pure function of its own clock t.

const SKIN_U = '#E9BC8C';
const MONO = 'monospace';

/** The sarung gait — ROUND 6, the user's final word on it: "mending sarung didiemin ajah, tapi
 *  kakinya jangan sampai keluar sarung" — freeze the sarung completely (cast-islami: the cloth
 *  and its waistband now carry no transform at all) and make the LEGS fit the static tube,
 *  with no accepted remainder: rounds 3–5 let the cloth chase the feet and still left the back
 *  sandal's heel poking ≤5.2 units past the cloth's side line, and the user rejected residuals
 *  outright. So the gait itself shrank until the every-frame harness (the real rig math, S1/S5/
 *  S10, feet/shins/sandal heels measured against the STATIC cloth silhouette) cleared every
 *  threshold with margin:
 *   - the stride: 3.5° forward / 3° back of thigh swing (the house cycle is 25°; round 3's
 *     11°/5° put the forward foot +10.8 units past a static hem in S10, whose tired 6° lean
 *     rotates the rigid tube away from the stepping foot — the forward swing is what binds).
 *   - the knee bend is damped to half (SARUNG_BEND): the cycle's knee-lift tucks the swinging
 *     foot ~18 units back under the body at near-vertical thigh, and that tuck — not the
 *     stride — was what pushed the trailing sandal's heel past the rear line (+2.9 units at
 *     any stride). Halved, the foot shuffles low under the tube, which is how a sarung is
 *     actually walked in: short steps, feet barely leaving the ground.
 *   - travels are shortened to the new stride length (140 · (sin 3.5° + sin 3°) ≈ 15.9 units)
 *     so the approved cadences hold: S1 ≈1.12, S5 ≈1.13, S10 ≈1.00 steps a second, every x
 *     still on a LINEAR kf (constant speed = constant cadence).
 *  Final harness numbers (worst over every frame): FOOT-B −6.8, SHIN-B −7.6, SANDAL-B −6.2
 *  units — foot centre, shin and the whole sandal, heel included, inside the frozen cloth at
 *  every frame of all three walks. */
const SARUNG_AMP = 3.5;
const SARUNG_AMP_B = 3;
const SARUNG_BEND = 0.5;
const LINEAR = (t: number) => t;

/** A walk on the sarung gait: the house cycle on the short asymmetric stride, its knee bend
 *  damped to half so the swinging foot shuffles under the frozen cloth instead of tucking
 *  back out of it. `dist` is how far the body has travelled from the walk's start. `ground`
 *  is the floor the feet plant on — 1500 on the street sets, whose road band runs 1440-1560,
 *  but the indoor sets floor at 1560, so an indoor walk must pass its own ground or the feet
 *  plant 60 units above the floorboards (round 8, see S1). */
const sarungWalk = (x: number, dist: number, scale: number, extra: Partial<Pose>, ground = 1500): Pose => {
  const p = walkPose(x, walkPhase(dist, scale, SARUNG_AMP, SARUNG_AMP_B), ground, scale, extra, 1, SARUNG_AMP, SARUNG_AMP_B);
  return {
    ...p,
    legL: { a: p.legL.a, b: p.legL.b * SARUNG_BEND },
    legR: { a: p.legR.a, b: p.legR.b * SARUNG_BEND },
  };
};

const Frame: React.FC<{ cam: string; children: React.ReactNode }> = ({ cam, children }) => <g transform={cam}>{children}</g>;

/** A figure seated at the dining table: hips on the seat line, legs folded — the table's front panel,
 *  drawn after him, covers the legs and sells the sitting. */
const seatedAt = (x: number, extra: Partial<Pose>): Pose => ({
  ...basePose,
  x,
  y: 1318,
  scale: 1.45,
  legL: { a: 80, b: -80 },
  legR: { a: 80, b: -80 },
  armL: { a: 58, b: -40 },
  armR: { a: 64, b: -44 },
  ...extra,
});

/** Blends two poses field by field (numbers and limb angles), for easing a walk into a stand. */
const lerpPose = (A: Pose, B: Pose, t: number): Pose => {
  const L = (a: number, b: number) => a + (b - a) * t;
  const limb = (a: { a: number; b: number }, b: { a: number; b: number }) => ({ a: L(a.a, b.a), b: L(a.b, b.b) });
  return {
    ...B,
    x: L(A.x, B.x),
    y: L(A.y, B.y),
    scale: L(A.scale, B.scale),
    tilt: L(A.tilt, B.tilt),
    spin: L(A.spin, B.spin),
    headTilt: L(A.headTilt, B.headTilt),
    armL: limb(A.armL, B.armL),
    armR: limb(A.armR, B.armR),
    legL: limb(A.legL, B.legL),
    legR: limb(A.legR, B.legR),
    blink: L(A.blink, B.blink),
    look: L(A.look, B.look),
    glasses: L(A.glasses, B.glasses),
    yaw: L(A.yaw, B.yaw),
    squash: L(A.squash, B.squash),
    sway: L(A.sway, B.sway),
    expr: t < 0.5 ? A.expr : B.expr,
    facing: B.facing,
    handL: B.handL,
    handR: B.handR,
  };
};

/** The lead's arm drawn big for an insert (the rig's own hand can't be scaled up): white koko sleeve,
 *  a cuff band, a plain mitten hand. The hand sits at the group's origin. */
const KokoArm: React.FC<{ x: number; y: number; rot: number; len?: number }> = ({ x, y, rot, len = 620 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M ${-len} -56 L -30 -38 L -16 48 L ${-len} 98 Z`} fill={UTAMA_PUTIH.top} stroke={C.ink} strokeWidth={7} />
    <path d="M -118 -42 L -104 50" stroke="#D8CFB8" strokeWidth={20} />
    <circle cx={0} cy={0} r={37} fill={SKIN_U} stroke={C.ink} strokeWidth={5} />
    {/* ROUND 9: the little arc that used to sit on the palm is gone — on the S2
        close-up it read as a stray curved line floating on the ball of the hand. */}
  </g>
);

/** The lead's arm for the glass insert (S2b): the same koko sleeve as KokoArm, but the hand is
 *  a plain palm disc with NO fingers and no knuckle marks. In S2b the palm sits BEHIND the
 *  glass — the glass is drawn over it — so the grip is only implied by a smooth sliver of palm
 *  showing at the glass's left edge. (The wrapped-finger grip drawn over the glass front in
 *  rounds 1-6 never read right to the user; his final word was "jari hilangkan ajh".) The hand
 *  sits at the group's origin. */
const PalmArm: React.FC<{ x: number; y: number; rot: number; len?: number }> = ({ x, y, rot, len = 700 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M ${-len} -56 L -30 -38 L -16 48 L ${-len} 98 Z`} fill={UTAMA_PUTIH.top} stroke={C.ink} strokeWidth={7} />
    <path d="M -118 -42 L -104 50" stroke="#D8CFB8" strokeWidth={20} />
    {/* no outline on the palm: seen through the glass and water it must read as a soft
        skin-tone mass (a hand behind glass), never as a ring floating in the water */}
    <circle cx={0} cy={0} r={42} fill={SKIN_U} />
  </g>
);

/** The friend's arm for an insert: bare forearm, orange tee cuff. */
const TemanArm: React.FC<{ x: number; y: number; rot: number; len?: number }> = ({ x, y, rot, len = 620 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M ${-len} -50 L -30 -34 L -16 44 L ${-len} 88 Z`} fill="#C68850" stroke={C.ink} strokeWidth={7} />
    <path d="M -150 -44 L -138 52" stroke={TEMAN.top} strokeWidth={52} />
    <circle cx={0} cy={0} r={36} fill="#C68850" stroke={C.ink} strokeWidth={5} />
  </g>
);

const Spoon: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-8} y={-5} width={118} height={10} rx={5} fill="#B9C1CC" />
    <ellipse cx={128} cy={0} rx={30} ry={14} fill="#DDE3EA" stroke="#AEB9C6" strokeWidth={3} />
  </g>
);

/** A plate of rice with a fried egg, drawn centred at (x, y) at scale s.
 *  ROUND 9 — "nasi gk keliatan": the rice mound used to be a flat pure-white path
 *  on the plate's white inner ellipse and vanished into it. The mound is now a
 *  warm off-white dome with a shaded underside, a soft rim and a few grain ticks,
 *  big enough to read as a pile of rice next to the egg at phone size. */
const RicePlate: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse rx={190} ry={62} fill="#DAD2BE" />
    <ellipse rx={158} ry={50} fill="#FBF7EA" />
    <g transform="translate(-34 0)">
      <ellipse cx={0} cy={10} rx={112} ry={36} fill="#D9C9A3" opacity={0.6} />
      <ellipse cx={0} cy={2} rx={112} ry={37} fill="#F1E6CC" stroke="#D9C9A3" strokeWidth={3} />
      <ellipse cx={-18} cy={-8} rx={72} ry={24} fill="#F8F1DC" />
      <g stroke="#E3D3AC" strokeWidth={4} strokeLinecap="round">
        <path d="M -70 8 l 16 -4" />
        <path d="M -30 16 l 16 -4" />
        <path d="M 14 6 l 16 -4" />
        <path d="M -48 -2 l 14 -4" />
      </g>
    </g>
    <g transform="translate(88 -6)">
      <path d="M -52 10 a 54 30 0 1 1 108 0 a 54 26 0 1 1 -108 0" fill="#FFFFFF" stroke="#E4DCC8" strokeWidth={3} />
      <circle r={21} fill="#F2A03C" />
      <circle cx={-6} cy={-6} r={7} fill="#FFC978" />
    </g>
  </g>
);

/** A glass of water, drawn with its base at (x, y). */
const WaterGlass: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -52 -190 L 52 -190 L 40 0 L -40 0 Z" fill="#BFE0EA" opacity={0.4} stroke="#EAF6FA" strokeWidth={6} />
    <path d="M -47 -120 L 47 -120 L 40 0 L -40 0 Z" fill="#7FC4DE" opacity={0.6} />
    <path d="M -34 -170 L -26 -20" stroke="#FFFFFF" strokeWidth={7} opacity={0.5} strokeLinecap="round" />
  </g>
);

/** Wavy smell lines drifting in from (x, y) — the warteg's aroma reaching his nose. */
const Aroma: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g fill="none" stroke="#FFE1A3" strokeLinecap="round">
    {[0, 1, 2].map((i) => {
      const ph = (t * 0.014 + i / 3) % 1;
      const xx = x - ph * 300;
      const yy = y + (i - 1) * 74 + Math.sin(ph * 6 + i * 2) * 12;
      return <path key={i} d={`M ${xx} ${yy} q 26 -20 52 0 q 26 20 52 0`} strokeWidth={9} opacity={0.75 * Math.sin(ph * Math.PI)} />;
    })}
  </g>
);

// ---------------------------------------------------------------- S1: sahur, he comes to the table
const S1: React.FC<ShotProps> = ({ t, f, len }) => {
  // He walks in from the left and STOPS BESIDE the table's left end. The phase follows the
  // distance covered (feet grip, no skating) on the round-6 sarung gait, at a constant ≈1.12
  // steps a second (linear x, the same 50-unit walk and the same settle blend as before), and
  // the last frames blend the stride away into a true standing pose at x 58.
  // ROUND 7 — the user, on the re-rendered final: "itu nembus meja badan nya". He was right:
  // the old arrival (x 338) put him INSIDE the table's span (the slab runs x 150-930), so the
  // slab passed behind his torso and the first glass and plate (drawn after him) printed over
  // his belly and hand. He now stops fully LEFT of the slab's tip (x 150), and the camera pans
  // left with him (cx 540 -> 440) so his head stays in frame — at scale 1.5 his silhouette is
  // ~190 units wide and the room left of the table is only ~130, so no in-frame spot beside
  // the table exists without the pan. Measured with the every-frame harness (the real rig
  // joints, his silhouette sampled against the slab, both legs and every table item, t 0..70):
  // worst clearance to the slab 20.2 units (his forearm at the settle), to the table's left
  // leg 33.0 (his floor shadow), to the nearest tableware 181.9 — no intersection anywhere,
  // on the walk-in path or at the settle.
  // ROUND 8 — grounding. The user, on final v3: "kaki melayang" (in S8, but the audit below
  // found the same fault here). This shot's walk and stand were authored on ground 1500 —
  // the STREET sets' ground — but the dining room floors at 1560 (the table legs, the
  // sideboard and their shadows all land there). Measured with the rig's own joints math:
  // his planted sandal bottom sat at 1519-1522 and his contact shadow at 1510, a full 50
  // units above the floor line, the shadow pooling on the WALL. The grounded reference is
  // S4 (never flagged): sandal bottom = floor + 12, shadow on the floor. So the walk's
  // ground is now 1550 (planted sandal 1569-1572 across all 70 frames) and the stand pose
  // drops 50 to y 1340: sandal bottom 1572, contact shadow at y + 140·scale + 10 = 1560,
  // exactly on the floor line. The x path, the settle timing and the round-7 table clearance
  // are untouched — the move is purely vertical, and the settle frame was re-checked
  // against the slab after the drop.
  const wx = kf(t, [[0, 8], [56, 58], [len, 58]], LINEAR);
  const wp = sarungWalk(wx, wx - 8, 1.5, { yaw: 0.72 }, 1550);
  const stand: Pose = {
    ...basePose,
    x: 58,
    y: 1340,
    scale: 1.5,
    yaw: 0.72,
    legL: { a: 4, b: -2 },
    legR: { a: -4, b: -2 },
    armL: { a: 14, b: -10 },
    armR: { a: 14, b: -10 },
  };
  const b = easeInOut(clamp((t - 50) / 18));
  const pose = { ...(b <= 0 ? wp : b >= 1 ? stand : lerpPose(wp, stand, b)), ...faceAt(t, [[0, 'neutral']]) };
  return (
    <Frame cam={camV(440, 1000, 1.04)}>
      <DiningRoomV t={t} id="s1" mode="sahur" />
      <Tokoh pose={pose} look={UTAMA_PUTIH} />
      <TableFood t={t} mode="sahur" />
      <Dust t={t} seed={5} x0={-100} y0={150} w={1300} h={1500} n={26} o={0.5} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S2: the plate, close
const S2: React.FC<ShotProps> = ({ t }) => {
  const scoop = Math.sin(t * 0.16) * 7;
  return (
    <Frame cam={camV(560, 980, 1.55)}>
      <rect x={-700} y={-500} width={2500} height={2500} fill="#7A5747" />
      {[-200, 60, 320, 580, 840].map((y) => (
        <line key={y} x1={-700} y1={y + 500} x2={1800} y2={y + 500} stroke="#5B4038" strokeWidth={6} opacity={0.6} />
      ))}
      <ellipse cx={520} cy={990} rx={560} ry={330} fill="#FFC978" opacity={0.13} />
      <RicePlate x={520} y={1000} s={1.3} />
      <WaterGlass x={872} y={1005} s={1.0} />
      <Steam x={470} y={880} t={t} n={3} s={1.3} />
      <g transform={`rotate(${scoop * 0.4} 420 950)`}>
        {/* ROUND 9: the spoon is drawn FIRST, the arm over it — the handle's end now
            disappears behind the hand disc (which spans x 361-435 over the handle's
            start at 412), so the hand reads as gripping the spoon instead of the
            handle piercing the ball of the hand. */}
        <Spoon x={420} y={956} rot={18} s={1.05} />
        <KokoArm x={398} y={946} rot={-12 + scoop * 0.3} len={760} />
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S2b: the glass of water
const S2b: React.FC<ShotProps> = ({ t }) => {
  const lift = settle(t, 4, 12) * 14;
  return (
    <Frame cam={camV(560, 990, 1.9)}>
      <rect x={-700} y={-500} width={2500} height={2500} fill="#2A2438" />
      <ellipse cx={580} cy={900} rx={520} ry={420} fill="#FFC978" opacity={0.16} />
      <rect x={-700} y={1180} width={2500} height={820} fill="#5B4038" />
      <g transform={`translate(0 ${-lift})`}>
        {/* ROUND 7 — the fingers are GONE, at the user's word ("jari hilangkan ajh"): the
            wrapped-finger grip that used to be drawn over the glass's front is deleted, and
            the hand is now a plain palm disc placed FULLY BEHIND the glass (PalmArm, drawn
            first, the glass over it): the disc's leftmost point (x 535) stays right of the
            glass's slanted left edge at every height, so no part of the hand sticks out —
            the sleeve simply runs into the glass's edge and the grip is implied, with the
            palm showing only dimly through the glass and water, the way a real hand behind
            a real glass does. (A palm left peeking at the edge read as a ball on the wrist.)
            Nothing at all is drawn on the glass's front; the glass, the water and the lift
            are unchanged. */}
        <PalmArm x={575} y={1000} rot={6} len={700} />
        <WaterGlass x={618} y={1146} s={1.9} />
      </g>
      <rect x={-700} y={1290} width={2500} height={400} fill="#3A2826" />
    </Frame>
  );
};

// ---------------------------------------------------------------- S3: at the table; the friend nods off
const S3: React.FC<ShotProps> = ({ t }) => {
  const nod = kf(t % 44, [[0, 3], [13, 15], [19, 5], [25, 15], [44, 3]]);
  const scoop = 60 + Math.sin(t * 0.16) * 5;
  const utama = seatedAt(415, { yaw: 0.5, ...faceAt(t, [[0, 'neutral']]), armR: { a: scoop, b: -46 } });
  const teman = seatedAt(688, {
    yaw: -0.35,
    scale: 1.42,
    headTilt: nod,
    squash: 0.03,
    ...faceAt(t, [[0, 'tired']]),
    blink: 0.88,
    armL: { a: 10, b: -8 },
    armR: { a: 12, b: -10 },
  });
  return (
    <Frame cam={camV(540, 1060, 1.28)}>
      <DiningRoomV t={t} id="s3" mode="sahur" />
      <Tokoh pose={utama} look={UTAMA_PUTIH} />
      <Tokoh pose={teman} look={TEMAN} />
      <TableFrontV />
      <TableFood t={t} mode="sahur" />
      <Dust t={t} seed={8} x0={-100} y0={150} w={1300} h={1500} n={26} o={0.5} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S4: the title over the house at dawn
/** 8-point star (khatam / Rub el Hizb geometry): two squares overlaid at 45° — outer
 *  vertices on the circumradius R at every 45°, inner vertices at 0.765R on the bisectors
 *  (the exact square-edge intersection radius). One vertex points up. */
const star8 = (cx: number, cy: number, R: number): string => {
  const rIn = R * 0.765;
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const ang = (Math.PI / 8) * i - Math.PI / 2;
    const r = i % 2 === 0 ? R : rIn;
    pts.push(`${i === 0 ? 'M' : 'L'} ${(cx + r * Math.cos(ang)).toFixed(1)} ${(cy + r * Math.sin(ang)).toFixed(1)}`);
  }
  return pts.join(' ') + ' Z';
};

const TITLE_EMERALD = '#0E7A4F';
const TITLE_GOLD = '#F2C14E';

const StackedTitle: React.FC<{ t: number }> = ({ t }) => {
  // ROUND 12 — the title's final form, picked by the user across rounds 8–11 ("Zamrud",
  // JudulE3 in the JudulOpsi scratch, now ported here and the scratch deleted): lines 1–2
  // plain white; the key line white on a deep emerald pill (#0E7A4F; width = measured ink
  // 738 + 2×42 padding = 822, centred on x 540) with a tone-on-tone gold 8-point star
  // lattice inside it — 14% opacity, tiled symmetrically about the text centre and
  // radially faded toward the text, so it reads as texture at the pill's ends and never
  // competes with the letters — plus a thin gold divider flourish under the pill (rule,
  // small 8-point star at its centre, a diamond at each end). The gold crescent+star
  // accent tried in E2 was cut in E3 at the user's word ("ada logo bulan aneh"). The
  // entrance is the shipped one, unchanged: every line pops in with backOut on its own
  // clock (t − 5 − i×8, opacity over 5); the pill, lattice and flourish live inside the
  // key line's group, so they ride its pop exactly — nothing arrives out of sync.
  const stars: React.ReactNode[] = [];
  for (let row = 0; row < 2; row++) {
    const cy = row === 0 ? 652 : 728;
    const x0 = row === 0 ? 108 : 144;
    for (let x = x0; x <= 972; x += 72) {
      stars.push(<path key={`${row}-${x}`} d={star8(x, cy, 30)} />);
    }
  }
  const keyLt = t - 5 - 2 * 8;
  const keyS = backOut(clamp(keyLt / 10));
  return (
    <g>
      {['APA YANG TERJADI', 'DI TUBUHMU'].map((txt, i) => {
        const lt = t - 5 - i * 8;
        const s = backOut(clamp(lt / 10));
        if (s <= 0) return null;
        return (
          <text
            key={i}
            x={540}
            y={452 + i * 138}
            textAnchor="middle"
            fontFamily={FONT.title}
            fontWeight={800}
            fontSize={112}
            fill="#FFFFFF"
            stroke="#1A1230"
            strokeWidth={9}
            paintOrder="stroke"
            opacity={clamp(lt / 5)}
            transform={`translate(540 ${452 + i * 138}) scale(${s}) translate(-540 ${-452 - i * 138})`}
          >
            {txt}
          </text>
        );
      })}
      {keyS > 0 && (
        <g
          opacity={clamp(keyLt / 5)}
          transform={`translate(540 728) scale(${keyS}) translate(-540 -728)`}
        >
          <defs>
            <clipPath id="s4pill">
              <rect x={129} y={616} width={822} height={148} rx={74} />
            </clipPath>
            <radialGradient id="s4fade" gradientUnits="userSpaceOnUse" cx={540} cy={690} r={430}>
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.08} />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.35} />
              <stop offset="75%" stopColor="#FFFFFF" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={1} />
            </radialGradient>
            <mask id="s4mask" maskUnits="userSpaceOnUse" x={129} y={616} width={822} height={148}>
              <rect x={129} y={616} width={822} height={148} fill="url(#s4fade)" />
            </mask>
          </defs>
          <rect x={129} y={616} width={822} height={148} rx={74} fill={TITLE_EMERALD} />
          <g clipPath="url(#s4pill)" mask="url(#s4mask)" fill={TITLE_GOLD} fillOpacity={0.14}>
            {stars}
          </g>
          <text x={540} y={728} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={112} fill="#FFFFFF">
            SAAT PUASA?
          </text>
          <g stroke={TITLE_GOLD} strokeWidth={3} strokeLinecap="round">
            <line x1={330} y1={806} x2={498} y2={806} />
            <line x1={582} y1={806} x2={750} y2={806} />
          </g>
          <path d={star8(540, 806, 17)} fill={TITLE_GOLD} />
          <path d="M 318 799 L 325 806 L 318 813 L 311 806 Z" fill={TITLE_GOLD} />
          <path d="M 762 799 L 769 806 L 762 813 L 755 806 Z" fill={TITLE_GOLD} />
        </g>
      )}
    </g>
  );
};

const S4: React.FC<ShotProps> = ({ t }) => {
  const utama: Pose = { ...basePose, x: 540, y: 1305, scale: 0.95, yaw: 0.1, headTilt: -7, ...faceAt(t, [[0, 'happy']]) };
  return (
    <Frame cam={camV(540, 960, 1.0)}>
      <DawnHouseV t={t} id="s4" />
      <Tokoh pose={utama} look={UTAMA_PUTIH} />
      <StackedTitle t={t} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S5: morning, still fresh
const S5: React.FC<ShotProps> = ({ t, f, len }) => {
  const x = kf(t, [[0, 320], [len, 380]], LINEAR);
  // the phase follows the distance covered on the round-6 sarung gait, and the x runs linear, so the
  // cadence is a constant ≈1.13 steps a second the whole shot. (Round 1's geometry gave "~1.5 steps
  // a second" only as an average — the eased x peaked at ~2.3 mid-shot, and at the old 25° stride his
  // feet landed far in front of the sarung. He crosses less of the street now: a sarung walk is in
  // no hurry, and he is still mid-stride, fresh, when the shot cuts.)
  const pose = { ...sarungWalk(x, x - 320, 1.45, { yaw: 0.75 }), ...faceAt(t, [[0, 'happy']]) };
  return (
    <Frame cam={camV(540, 1020, 1.14)}>
      <StreetV t={t} id="s5" phase="pagi" />
      <Tokoh pose={pose} look={UTAMA_PUTIH} />
      <g stroke="#3A3230" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7}>
        <path d={`M ${300 + t * 1.6} ${330 - Math.sin(t * 0.2) * 10} q 14 -12 28 0 q 14 -12 28 0`} />
        <path d={`M ${420 + t * 1.6} ${260 - Math.cos(t * 0.17) * 8} q 11 -10 22 0 q 11 -10 22 0`} />
      </g>
      <Foreground blur={8}><g opacity={0.8}>
        <ellipse cx={60} cy={1620} rx={260} ry={120} fill="#22301C" />
        <ellipse cx={1010} cy={1640} rx={300} ry={130} fill="#22301C" />
      </g></Foreground>
    </Frame>
  );
};

// ---------------------------------------------------------------- S7: midday, the stomach speaks
const S7: React.FC<ShotProps> = ({ t }) => {
  const utama: Pose = {
    ...basePose,
    x: 545,
    y: 1290,
    scale: 1.5,
    yaw: 0.35,
    headTilt: 9,
    ...faceAt(t, [[0, 'oops']]),
    look: 0.1,
    armL: { a: 16, b: -14 },
    armR: { a: 20, b: -18 },
  };
  const pulse = 0.6 + 0.4 * Math.sin(t * 0.55);
  return (
    <Frame cam={camV(550, 1000, 1.5)}>
      <StreetV t={t} id="s7" phase="siang" />
      <Tokoh pose={utama} look={UTAMA_PUTIH} />
      <g transform="translate(676 1218)" fill="none" stroke="#FF8A3D" strokeLinecap="round" opacity={pulse}>
        <path d="M 0 -34 q 26 34 0 68" strokeWidth={9} />
        <path d="M 30 -52 q 40 52 0 104" strokeWidth={9} opacity={0.75} />
        <path d="M 62 -70 q 54 70 0 140" strokeWidth={9} opacity={0.5} />
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S8: the warteg; the friend eats
const S8: React.FC<ShotProps> = ({ t }) => {
  // ROUND 9 — Teman's feet plant on the floor and his shadow sits under them. His
  // legs were {80,-80}: ankle at local y 80.5, shoe bottom at world 1557 — near the
  // floor, but his Tokoh shadow (the standing formula, pose.y + LEG_LEN*scale) pooled
  // at (828, 1631), ~95 units right of his shoes and below the floor line: a stray
  // dark ellipse with nothing standing in it, while the shoes themselves had no
  // contact shadow at all. Now the shin hangs vertical ({79,-79}: ankle local y
  // 81.7, shoe bottom 1559.3 — on the floor line 1560), the Tokoh shadow is off,
  // and a contact ellipse is drawn under the shoes (world x ~716, computed from the
  // same joints math: ankle x = 828 - 70.7*1.42 ≈ 727, shoe centre ~715).
  const temanPose: Pose = {
    ...basePose,
    x: 828,
    y: 1422,
    scale: 1.42,
    yaw: 0.92,
    facing: -1,
    ...faceAt(t, [[0, 'happy']]),
    legL: { a: 79, b: -79 },
    legR: { a: 79, b: -79 },
    armL: { a: 52, b: -30 },
    armR: { a: 58 + Math.sin(t * 0.18) * 6, b: -52 },
  };
  const j = joints(temanPose);
  const handL = toWorld(temanPose, j.armL.end);
  // ROUND 8 — grounding, the shot the user flagged in final v3 ("kaki melayang"): he stood
  // on y 1297, the street shots' hip height, so his sandal bottoms sat at 1521 and his
  // contact shadow at 1510 — 39-50 units above the warteg's floor line (1560), the shadow
  // pooling on the counter's front panel and the sandals hanging right beside the blue
  // stool, reading as standing ON it. Now y 1348 (sandal bottom 1572 = floor + 12, the
  // grounded S4 convention; shadow at 1561, on the floor) and x 320 -> 345, clear of the
  // stool at 240 (its seat ends at x 292, its floor shadow at 306; his sandals land at
  // ~338-363). Teman's seat is untouched.
  const utama: Pose = { ...basePose, x: 345, y: 1348, scale: 1.45, yaw: 0.82, ...faceAt(t, [[0, 'neutral']]), look: 0.75, armL: { a: 14, b: -12 }, armR: { a: 18, b: -14 } };
  return (
    <Frame cam={camV(540, 1030, 1.15)}>
      <WartegV t={t} id="s8" />
      <ellipse cx={716} cy={1564} rx={58} ry={9} fill="#000000" opacity={0.22} />
      <Tokoh pose={temanPose} look={TEMAN} shadow={0} />
      <g transform={`translate(${handL.x} ${handL.y + 16})`}>
        <ellipse rx={86} ry={24} fill="#E9E2D2" />
        <ellipse rx={62} ry={17} fill="#FFFFFF" />
        <ellipse cx={-16} cy={-4} rx={20} ry={9} fill="#8A4A26" />
        <ellipse cx={22} cy={-2} rx={14} ry={7} fill="#B3402A" />
      </g>
      <Steam x={handL.x} y={handL.y - 16} t={t} n={2} s={0.7} />
      <Tokoh pose={utama} look={UTAMA_PUTIH} />
      <Foreground blur={8}><g opacity={0.75}>
        <path d="M 1050 -100 q 60 200 -10 330 q -90 -160 -40 -330 Z" fill="#1E2B18" />
        <path d="M 980 -80 q 90 150 60 300 q -110 -120 -60 -300 Z" fill="#1E2B18" />
      </g></Foreground>
    </Frame>
  );
};

// ---------------------------------------------------------------- S8b: the friend's plate, close
const S8b: React.FC<ShotProps> = ({ t }) => {
  const scoop = Math.sin(t * 0.2) * 8;
  return (
    <Frame cam={camV(540, 980, 1.85)}>
      <rect x={-700} y={-500} width={2500} height={2500} fill="#8A6242" />
      {[-100, 160, 420, 680].map((y) => (
        <line key={y} x1={-700} y1={y + 500} x2={1800} y2={y + 500} stroke="#6B4A33" strokeWidth={7} opacity={0.6} />
      ))}
      <ellipse cx={540} cy={1000} rx={580} ry={340} fill="#FFD9A0" opacity={0.14} />
      <g transform="translate(540 1010)">
        <ellipse rx={330} ry={112} fill="#DAD2BE" />
        <ellipse rx={282} ry={94} fill="#FBF7EA" />
        <path d="M -190 8 a 195 62 0 0 1 390 0 a 130 40 0 0 1 -60 20 a 100 32 0 0 1 -270 0 a 130 40 0 0 1 -60 -20 Z" fill="#FFFFFF" stroke="#E4DCC8" strokeWidth={4} />
        {/* rendang chunks, sambal, cucumber, egg half */}
        <g fill="#6E3A1E">
          <rect x={-58} y={-38} width={62} height={48} rx={14} transform="rotate(-12)" />
          <rect x={16} y={-20} width={54} height={42} rx={13} transform="rotate(9)" />
          <rect x={-20} y={18} width={48} height={38} rx={12} transform="rotate(-4)" />
        </g>
        <ellipse cx={128} cy={16} rx={42} ry={20} fill="#B3402A" />
        <ellipse cx={120} cy={10} rx={24} ry={10} fill="#C94F33" />
        <g>
          <circle cx={-140} cy={26} r={27} fill="#7A9A4A" />
          <circle cx={-140} cy={26} r={18} fill="#B9CC8E" />
          <circle cx={-96} cy={40} r={24} fill="#7A9A4A" />
          <circle cx={-96} cy={40} r={15} fill="#B9CC8E" />
        </g>
        <g transform="translate(168 -34)">
          <path d="M -40 12 a 42 24 0 1 1 84 0 a 42 20 0 1 1 -84 0" fill="#FFFFFF" stroke="#E4DCC8" strokeWidth={3} />
          <circle r={16} fill="#F2A03C" />
        </g>
      </g>
      <Steam x={480} y={830} t={t} n={3} s={1.5} />
      <Steam x={640} y={850} t={t + 7} n={2} s={1.2} />
      <g transform={`rotate(${scoop * 0.35} 350 830)`}>
        {/* ROUND 10 (v5): same swap as S2 in round 9 — the spoon is drawn FIRST, the
            arm over it, so the handle's end disappears behind the hand disc and the
            hand reads as gripping the spoon instead of it piercing the hand. */}
        <Spoon x={368} y={850} rot={14} s={1.3} />
        <TemanArm x={345} y={838} rot={-24 + scoop * 0.25} len={720} />
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S9: his face, the gulp
const S9: React.FC<ShotProps> = ({ t }) => {
  const utama: Pose = { ...basePose, x: 495, y: 1420, scale: 3.1, yaw: 0.55, headTilt: 3, ...faceAt(t, [[0, 'oops']]), look: 0.85 };
  return (
    <Frame cam={camV(540, 990, 1.42)}>
      <g opacity={0.5}>
        <WartegV t={t} id="s9" />
      </g>
      <rect x={-700} y={-500} width={2500} height={2500} fill="#1A1426" opacity={0.3} />
      <Tokoh pose={utama} look={UTAMA_PUTIH} />
      <Aroma x={1010} y={830} t={t} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S9b: he turns away and holds on
const S9b: React.FC<ShotProps> = ({ t }) => {
  // ROUND 8 — grounding: same warteg floor as S8, same 39-unit float (sandal 1521 vs floor
  // 1560, shadow on the counter front). y 1297 -> 1348: sandal bottom 1572, shadow 1561.
  const utama: Pose = {
    ...basePose,
    x: 420,
    y: 1348,
    scale: 1.45,
    yaw: -0.72,
    headTilt: -5,
    ...faceAt(t, [[0, 'neutral']]),
    look: -0.5,
    armL: { a: 36, b: -14 },
    armR: { a: 36, b: -14 },
    // ROUND 9: a standing stagger so the two sandals read as two. basePose's ±5°
    // legs land the feet 11 local units apart and the sandal ellipses (rx 22)
    // merge into one blob under the sarung; the stagger lands them ~42 apart
    // (shoe centres at local +25.7 / -15.9, sandal bottoms 1569.7 / 1567.5 —
    // the standing convention), still inside the frozen sarung's hem (half-width
    // 43.5 at the hem line — the shins cross it at |x| ≈ 14-19). He is standing,
    // not walking, so the round-6 walk harness is untouched.
    legL: { a: 12, b: -5 },
    legR: { a: -12, b: -2 },
  };
  // ROUND 9 — same dangling-foot fix as S8, worse here: at scale 1.34 the old
  // {80,-80} legs put Teman's shoe bottom at world 1550, ~10 above the floor, and
  // his Tokoh shadow pooled at (845, 1620), ~95 units right of the shoes — the
  // disconnected mid-floor ellipse. The legs now reach the floor (legL {70,-49}:
  // ankle local y 88.1, shoe bottom 1560.2; legR {69,-47}: 88.8, bottom 1561.1),
  // the Tokoh shadow is off, and a contact ellipse sits under the shoes (world
  // x ~710: ankle x = 845 - 92*1.34 ≈ 722, shoe centre ~710).
  const temanPose: Pose = {
    ...basePose,
    x: 845,
    y: 1422,
    scale: 1.34,
    yaw: 0.92,
    facing: -1,
    ...faceAt(t, [[0, 'happy']]),
    legL: { a: 70, b: -49 },
    legR: { a: 69, b: -47 },
    armL: { a: 52, b: -30 },
    armR: { a: 58, b: -52 },
  };
  return (
    <Frame cam={camV(560, 1010, 1.22)}>
      <WartegV t={t} id="s9b" />
      <ellipse cx={712} cy={1564} rx={58} ry={9} fill="#000000" opacity={0.22} />
      <g opacity={0.88}>
        <Tokoh pose={temanPose} look={TEMAN} shadow={0} />
      </g>
      <Tokoh pose={utama} look={UTAMA_PUTIH} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S10: afternoon, the energy dips
const S10: React.FC<ShotProps> = ({ t, len }) => {
  // The tired walk home runs on the same distance-tied sarung cycle as the fresh morning walk (S5),
  // just slower over the ground — a constant ≈1.0 steps a second — head and shoulders down, arms
  // barely swinging. (The old cut hand-rolled its own cycle whose knee bend rotated the shin the
  // wrong way — a forward kick, not a knee.)
  const x = kf(t, [[0, 330], [len, 383]], LINEAR);
  const wp = sarungWalk(x, x - 330, 1.45, { yaw: 0.6, tilt: 6, headTilt: 8 });
  const utama: Pose = {
    ...wp,
    ...faceAt(t, [[0, 'tired']]),
    armL: { a: wp.armL.a * 0.35, b: -6 },
    armR: { a: wp.armR.a * 0.35, b: -6 },
  };
  return (
    <Frame cam={camV(540, 1020, 1.18)}>
      <StreetV t={t} id="s10" phase="sore" />
      <Tokoh pose={utama} look={UTAMA_PUTIH} />
      <Foreground blur={8}><g opacity={0.8}>
        <ellipse cx={90} cy={1630} rx={280} ry={120} fill="#241A20" />
      </g></Foreground>
    </Frame>
  );
};

// ---------------------------------------------------------------- schematics: body, bars, cell
/** The flat body icon for the inside-body schematics: peci on the head, a stomach window in the torso.
 *  With `burn`, the fat stores at the belly glow and sparks rise off them. */
const BodySilhouette: React.FC<{ t: number; burn?: boolean }> = ({ t, burn }) => (
  <g>
    <circle cx={540} cy={428} r={96} fill="#16233A" stroke={SCH.line} strokeWidth={5} />
    <rect x={456} y={322} width={168} height={54} rx={14} fill="#0D1524" stroke={SCH.line} strokeWidth={4} />
    <rect x={448} y={518} width={184} height={472} rx={70} fill="#16233A" stroke={SCH.line} strokeWidth={5} />
    <path d="M 452 580 L 384 892" stroke="#16233A" strokeWidth={42} strokeLinecap="round" />
    <path d="M 628 580 L 696 892" stroke="#16233A" strokeWidth={42} strokeLinecap="round" />
    <rect x={460} y={978} width={68} height={428} rx={26} fill="#16233A" stroke={SCH.line} strokeWidth={5} />
    <rect x={552} y={978} width={68} height={428} rx={26} fill="#16233A" stroke={SCH.line} strokeWidth={5} />
    <ellipse cx={540} cy={742} rx={58} ry={76} fill="none" stroke={SCH.dim} strokeWidth={4} />
    {burn ? (
      <g>
        <ellipse cx={540} cy={862} rx={88} ry={118} fill={SCH.live} opacity={0.16} />
        <ellipse cx={540} cy={862} rx={56} ry={82} fill={SCH.live} opacity={0.3 + 0.12 * Math.sin(t * 0.3)} />
        {Array.from({ length: 8 }).map((_, i) => {
          const ph = (t * 0.016 + i / 8) % 1;
          return <circle key={i} cx={492 + ((i * 53) % 110) + Math.sin(ph * 5 + i) * 8} cy={905 - ph * 275} r={7} fill={SCH.glow} opacity={0.9 * (1 - ph)} />;
        })}
      </g>
    ) : (
      <g fill={SCH.glow}>
        <circle cx={518} cy={716} r={11} />
        <circle cx={556} cy={748} r={9} />
        <circle cx={524} cy={776} r={8} />
      </g>
    )}
  </g>
);

const FuelBar: React.FC<{ t: number; y: number; fill: number; label: string; color: string }> = ({ t, y, fill, label, color }) => (
  <g>
    <SchLabel x={540} y={y - 46} t={t} text={label} size={42} />
    <rect x={215} y={y} width={650} height={66} rx={16} fill="none" stroke={SCH.line} strokeWidth={5} />
    <rect x={228} y={y + 13} width={624 * clamp(fill)} height={40} rx={10} fill={color} />
    {[0.25, 0.5, 0.75].map((q) => (
      <line key={q} x1={215 + 650 * q} y1={y + 6} x2={215 + 650 * q} y2={y + 60} stroke={SCH.ground} strokeWidth={4} opacity={0.6} />
    ))}
  </g>
);

// ---------------------------------------------------------------- S6: the fuel is still sugar
const S6: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 960, 1.0)}>
    <SchematicV t={t} id="s6" />
    <BodySilhouette t={t} />
    <SchLabel x={700} y={742} t={t} text="GULA DARI SAHUR" size={30} color={SCH.dim} anchor="start" />
    <line x1={606} y1={742} x2={688} y2={742} stroke={SCH.dim} strokeWidth={3} />
    <FuelBar t={t} y={1530} fill={0.92} label="BAHAN BAKAR: GLUKOSA" color="#5BE08A" />
  </Frame>
);

// ---------------------------------------------------------------- S11: the gauge, nearly empty
const S11: React.FC<ShotProps> = ({ t }) => {
  const fillX = 170 + 740 * 0.06;
  return (
    <Frame cam={camV(540, 960, 1.04)}>
      <SchematicV t={t} id="s11" />
      <SchLabel x={540} y={600} t={t} text="GLUKOSA" size={72} />
      <g>
        <rect x={170} y={820} width={740} height={128} rx={20} fill="#16233A" stroke={SCH.line} strokeWidth={6} />
        <rect x={182} y={832} width={740 * 0.14 - 12} height={104} fill="#FF5A4A" opacity={0.22} />
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={i} x1={182 + i * 30} y1={940} x2={182 + i * 30 + 18} y2={838} stroke="#FF5A4A" strokeWidth={4} opacity={0.4} />
        ))}
        <rect x={182} y={832} width={740 * 0.06 - 12} height={104} fill="#FF5A4A" />
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={i} x1={170 + i * 74} y1={796} x2={170 + i * 74} y2={820} stroke={SCH.dim} strokeWidth={4} />
        ))}
        <path d={`M ${fillX - 20} 742 L ${fillX + 20} 742 L ${fillX} 792 Z`} fill="#FF5A4A" />
        <text x={196} y={1030} fontFamily={FONT.ui} fontSize={40} fill="#FF5A4A">E</text>
        <text x={862} y={1030} fontFamily={FONT.ui} fontSize={40} fill={SCH.dim}>F</text>
      </g>
      <g opacity={0.55 + 0.45 * Math.sin(t * 0.4)}>
        <path d="M 540 1108 L 612 1236 L 468 1236 Z" fill="none" stroke="#FF5A4A" strokeWidth={9} strokeLinejoin="round" />
        <text x={540} y={1214} textAnchor="middle" fontFamily={FONT.ui} fontSize={64} fill="#FF5A4A">!</text>
      </g>
      <text x={540} y={1360} textAnchor="middle" fontFamily={MONO} fontSize={43} fill={SCH.live} letterSpacing={2}>
        CADANGAN GULA: HAMPIR HABIS
      </text>
    </Frame>
  );
};

// ---------------------------------------------------------------- S12: the switch flips to fat
const S12: React.FC<ShotProps> = ({ t, len }) => {
  const p = clamp(t / len);
  const lever = lerp(-42, 42, clamp(p / 0.35));
  const lemakFill = 0.12 + 0.68 * (1 - Math.pow(1 - clamp((p - 0.3) / 0.7), 3));
  const sparkT = t - Math.round(0.34 * len);
  return (
    <Frame cam={camV(540, 960, 1.0)}>
      <SchematicV t={t} id="s12" />
      <SchLabel x={215} y={520} t={t} text="GLUKOSA" size={40} color={SCH.dim} anchor="start" />
      <rect x={215} y={548} width={650} height={58} rx={14} fill="none" stroke={SCH.dim} strokeWidth={5} />
      <rect x={226} y={559} width={624 * 0.03} height={36} rx={8} fill={SCH.dim} />
      <text x={892} y={592} fontFamily={MONO} fontSize={34} fill={SCH.dim}>0%</text>
      {/* the switch box */}
      <rect x={428} y={712} width={224} height={176} rx={18} fill="#1E3050" stroke={SCH.line} strokeWidth={5} />
      <g transform={`translate(540 800) rotate(${lever})`}>
        <line x1={0} y1={30} x2={0} y2={-58} stroke={SCH.line} strokeWidth={13} strokeLinecap="round" />
        <circle cx={0} cy={-66} r={21} fill={SCH.live} stroke={SCH.line} strokeWidth={4} />
      </g>
      <circle cx={540} cy={800} r={15} fill={SCH.dim} />
      <path d="M 300 660 L 300 800 L 412 800" fill="none" stroke={SCH.dim} strokeWidth={4} strokeDasharray="8 9" />
      <path d="M 668 800 L 780 800 L 780 950" fill="none" stroke={SCH.live} strokeWidth={4} strokeDasharray="8 9" />
      {sparkT > 0 && sparkT < 18 ? <Sparkle x={618} y={726} t={sparkT} s={1.1} /> : null}
      <SchLabel x={215} y={986} t={t} text="LEMAK" size={40} color={SCH.live} anchor="start" />
      <rect x={215} y={1014} width={650} height={58} rx={14} fill="none" stroke={SCH.line} strokeWidth={5} />
      <rect x={226} y={1025} width={624 * lemakFill} height={36} rx={8} fill={SCH.live} />
      <text x={540} y={1210} textAnchor="middle" fontFamily={MONO} fontSize={42} fill={SCH.live} letterSpacing={2}>
        SAKLAR BAHAN BAKAR: LEMAK
      </text>
    </Frame>
  );
};

// ---------------------------------------------------------------- S13: fat burns
const S13: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 960, 1.0)}>
    <SchematicV t={t} id="s13" />
    <BodySilhouette t={t} burn />
    <FuelBar t={t} y={1530} fill={0.78} label="BAHAN BAKAR: LEMAK" color={SCH.live} />
  </Frame>
);

// ---------------------------------------------------------------- S14: twelve hours in
const S14: React.FC<ShotProps> = ({ t }) => {
  const C14 = 2 * Math.PI * 292;
  return (
    <Frame cam={camV(540, 960, 1.0)}>
      <SchematicV t={t} id="s14" />
      <g>
        <circle cx={540} cy={712} r={292} fill="#16233A" stroke={SCH.line} strokeWidth={7} />
        <circle cx={540} cy={712} r={292} fill="none" stroke={SCH.live} strokeWidth={15} strokeDasharray={`${C14 * 0.83} ${C14}`} transform="rotate(-90 540 712)" strokeLinecap="round" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * Math.PI) / 6;
          const x1 = 540 + Math.sin(a) * 252;
          const y1 = 712 - Math.cos(a) * 252;
          const x2 = 540 + Math.sin(a) * 276;
          const y2 = 712 - Math.cos(a) * 276;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={SCH.dim} strokeWidth={i % 3 === 0 ? 8 : 4} />;
        })}
        <line x1={540} y1={712} x2={540 + Math.sin(2.36) * 158} y2={712 - Math.cos(2.36) * 158} stroke={SCH.line} strokeWidth={17} strokeLinecap="round" />
        <line x1={540} y1={712} x2={540} y2={712 + 228} stroke={SCH.line} strokeWidth={12} strokeLinecap="round" />
        <circle cx={540} cy={712} r={17} fill={SCH.live} />
      </g>
      <text x={540} y={1212} textAnchor="middle" fontFamily={MONO} fontSize={57} fill={SCH.line} letterSpacing={2}>
        ±12 JAM TANPA MAKAN
      </text>
      <text x={540} y={1296} textAnchor="middle" fontFamily={MONO} fontSize={39} fill={SCH.live} letterSpacing={2}>
        KETON 0,2–0,5 mM
      </text>
      <g>
        <rect x={215} y={1408} width={650} height={26} rx={13} fill="none" stroke={SCH.dim} strokeWidth={4} />
        <rect x={221} y={1414} width={638 * 0.889} height={14} rx={7} fill={SCH.dim} />
        <path d="M 782 1372 L 796 1396 L 768 1396 Z" fill={SCH.live} />
        <text x={782} y={1352} textAnchor="middle" fontFamily={MONO} fontSize={30} fill={SCH.live}>16.30</text>
        <text x={215} y={1484} fontFamily={MONO} fontSize={29} fill={SCH.dim}>SAHUR 04.30</text>
        <text x={865} y={1484} textAnchor="end" fontFamily={MONO} fontSize={29} fill={SCH.dim}>MAGRIB 18.00</text>
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- the cell and its damaged parts
const GearPart: React.FC<{ x: number; y: number; s?: number; bright?: boolean }> = ({ x, y, s = 1, bright }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={bright ? 1 : 0.85}>
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x={-11} y={-74} width={22} height={30} rx={5} fill={bright ? '#33507E' : '#22355A'} stroke={bright ? SCH.line : SCH.dim} strokeWidth={4} transform={`rotate(${i * 45})`} />
    ))}
    <circle r={52} fill={bright ? '#33507E' : '#22355A'} stroke={bright ? SCH.line : SCH.dim} strokeWidth={5} />
    <circle r={19} fill="#141F36" stroke={bright ? SCH.line : SCH.dim} strokeWidth={4} />
    {!bright && <path d="M -38 -30 L -8 2 L -20 26 L 12 52" fill="none" stroke="#0D1524" strokeWidth={6} />}
  </g>
);

const SpringPart: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <path d={`M ${x - 62} ${y} l 18 -34 l 20 56 l 20 -62 l 20 50 l 18 -28`} fill="none" stroke={SCH.dim} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
);

const BatteryPart: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} opacity={0.85}>
    <rect x={-58} y={-34} width={116} height={68} rx={10} fill="#22355A" stroke={SCH.dim} strokeWidth={5} />
    <rect x={58} y={-13} width={14} height={26} fill={SCH.dim} />
    <path d="M -20 -34 L -4 0 L -18 34" fill="none" stroke="#0D1524" strokeWidth={6} />
    <line x1={-40} y1={0} x2={-26} y2={0} stroke={SCH.dim} strokeWidth={5} />
  </g>
);

const CellBase: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g>
    <circle cx={540} cy={930} r={445} fill="#141F36" stroke={SCH.line} strokeWidth={6} />
    <circle cx={540} cy={930} r={410} fill="none" stroke={SCH.dim} strokeWidth={3} strokeDasharray="10 12" opacity={0.55} />
    <circle cx={392} cy={800} r={146} fill="#1E3050" stroke={SCH.dim} strokeWidth={5} />
    <circle cx={392} cy={800} r={56} fill="#263B5E" />
    <g fill="#2A4066">
      <circle cx={362} cy={772} r={10} />
      <circle cx={424} cy={826} r={8} />
      <circle cx={398} cy={756} r={6} />
    </g>
    <g transform="translate(760 640) rotate(24)" opacity={0.7}>
      <ellipse rx={74} ry={34} fill="none" stroke={SCH.dim} strokeWidth={5} />
      <path d="M -44 0 q 22 -16 44 0 q 22 16 44 0" fill="none" stroke={SCH.dim} strokeWidth={4} />
    </g>
    {children}
  </g>
);

// ---------------------------------------------------------------- S15: inside the cell
const S15: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 960, 1.0)}>
    <SchematicV t={t} id="s15" />
    <SchLabel x={540} y={330} t={t} text="DI DALAM SATU SEL" size={44} />
    <CellBase>
      <GearPart x={712} y={952} />
      <SpringPart x={560} y={1140} />
      <BatteryPart x={836} y={1120} />
      <circle cx={712} cy={952} r={104} fill="none" stroke={SCH.live} strokeWidth={4} strokeDasharray="12 12" opacity={0.4 + 0.3 * Math.sin(t * 0.3)} />
    </CellBase>
  </Frame>
);

// ---------------------------------------------------------------- S16: the bubble wraps a damaged part
const S16: React.FC<ShotProps> = ({ t, len }) => {
  const p = clamp(t / len);
  const r = 44 + 62 * (1 - Math.pow(1 - clamp(p * 1.2), 3));
  return (
    <Frame cam={camV(620, 950, 1.16)}>
      <SchematicV t={t} id="s16" />
      <CellBase>
        <g opacity={0.45}>
          <SpringPart x={520} y={1150} />
          <BatteryPart x={850} y={1130} />
        </g>
        <GearPart x={712} y={952} />
        <circle cx={712} cy={952} r={r} fill={SCH.live} opacity={0.1} />
        <circle cx={712} cy={952} r={r} fill="none" stroke={SCH.live} strokeWidth={6} />
        <circle cx={712} cy={952} r={r * 0.86} fill="none" stroke={SCH.glow} strokeWidth={3} opacity={0.7} />
      </CellBase>
      <line x1={712} y1={952 - r - 8} x2={712} y2={600} stroke={SCH.live} strokeWidth={3} strokeDasharray="7 8" />
      <SchLabel x={712} y={566} t={t} text="DIBUNGKUS MEMBRAN" size={36} color={SCH.live} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S16b: recycled, back as new
const S16b: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(600, 950, 1.42)}>
    <SchematicV t={t} id="s16b" />
    <SchLabel x={600} y={430} t={t} text="AUTOFAGI" size={58} color={SCH.live} />
    <text x={600} y={492} textAnchor="middle" fontFamily={MONO} fontSize={27} fill={SCH.dim}>
      auto = diri sendiri · phagein = makan
    </text>
    {/* the recycling sac */}
    <circle cx={825} cy={1005} r={138} fill="#233457" stroke={SCH.live} strokeWidth={5} />
    <circle cx={825} cy={1005} r={104} fill="none" stroke={SCH.dim} strokeWidth={3} strokeDasharray="8 10" opacity={0.6} />
    {/* the bubble, fused with the sac, its part dissolving */}
    <circle cx={630} cy={920} r={106} fill={SCH.live} opacity={0.1} />
    <circle cx={630} cy={920} r={106} fill="none" stroke={SCH.live} strokeWidth={6} />
    <g opacity={0.45}>
      <GearPart x={630} y={920} s={0.92} />
    </g>
    {/* the same part, back as new */}
    <GearPart x={345} y={875} s={1.05} bright />
    <path d="M 345 757 l 7 20 20 7 -20 7 -7 20 -7 -20 -20 -7 20 -7 Z" fill="#FFE27A" opacity={0.7 + 0.3 * Math.sin(t * 0.4)} />
    <path d="M 443 947 l 5 14 14 5 -14 5 -5 14 -5 -14 -14 -5 14 -5 Z" fill="#FFE27A" opacity={0.6 + 0.3 * Math.cos(t * 0.35)} />
    {/* recycled building blocks */}
    <g fill={SCH.live}>
      <rect x={500} y={1216} width={52} height={52} rx={10} opacity={0.9} />
      <rect x={572} y={1216} width={52} height={52} rx={10} opacity={0.7} />
      <rect x={644} y={1216} width={52} height={52} rx={10} opacity={0.5} />
    </g>
    <SchLabel x={598} y={1330} t={t} text="BAHAN BAKU BARU" size={30} color={SCH.dim} />
  </Frame>
);

// ---------------------------------------------------------------- S17: the Nobel readout
const S17: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 960, 1.0)}>
    <SchematicV t={t} id="s17" />
    <SchLabel x={540} y={298} t={t} text="AUTOFAGI" size={46} color={SCH.dim} />
    <g transform="translate(0 68)">
      <path d="M 486 268 L 540 268 L 540 520 L 470 520 Z" fill="#2E4A7A" />
      <path d="M 594 268 L 540 268 L 540 520 L 610 520 Z" fill="#7A2E3A" />
      <rect x={486} y={268} width={108} height={26} fill="#C8A165" />
      <circle cx={540} cy={540} r={27} fill="none" stroke="#C9973F" strokeWidth={9} />
      <circle cx={540} cy={712} r={152} fill="#D9A94F" stroke="#8A6A3E" strokeWidth={6} />
      <circle cx={540} cy={712} r={152} fill="none" stroke="#F2CE7A" strokeWidth={26} opacity={0.35} />
      <circle cx={540} cy={712} r={116} fill="none" stroke="#8A6A3E" strokeWidth={5} />
      <circle cx={540} cy={712} r={44} fill="#C9973F" stroke="#8A6A3E" strokeWidth={4} />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * Math.PI) / 4 + 0.39;
        return <line key={i} x1={540 + Math.sin(a) * 56} y1={712 - Math.cos(a) * 56} x2={540 + Math.sin(a) * 96} y2={712 - Math.cos(a) * 96} stroke="#8A6A3E" strokeWidth={7} strokeLinecap="round" />;
      })}
      {([[330, 580], [756, 620], [648, 906]] as [number, number][]).map(([x, y], i) => (
        <path key={i} d={`M ${x} ${y - 26} l 6 20 20 6 -20 6 -6 20 -6 -20 -20 -6 20 -6 Z`} fill="#FFE27A" opacity={0.55 + 0.3 * Math.sin(t * 0.35 + i * 2)} />
      ))}
    </g>
    <text x={540} y={1096} textAnchor="middle" fontFamily={MONO} fontSize={53} fill={SCH.line} letterSpacing={2}>
      NOBEL KEDOKTERAN 2016
    </text>
    <text x={540} y={1178} textAnchor="middle" fontFamily={MONO} fontSize={38} fill={SCH.glow} letterSpacing={3}>
      YOSHINORI OHSUMI
    </text>
    <text x={540} y={1252} textAnchor="middle" fontFamily={MONO} fontSize={29} fill={SCH.dim}>
      PENEMU MEKANISME AUTOFAGI
    </text>
  </Frame>
);

// ---------------------------------------------------------------- S18: maghrib, everyone at the table
const S18: React.FC<ShotProps> = ({ t }) => {
  const utama = seatedAt(330, { yaw: 0.35, ...faceAt(t, [[0, 'happy']]) });
  const teman = seatedAt(562, { yaw: -0.2, scale: 1.42, ...faceAt(t, [[0, 'happy']]), armR: { a: 34, b: -64 } });
  const nisa = seatedAt(786, { facing: -1, yaw: 0.4, scale: 1.4, ...faceAt(t, [[0, 'happy']]), armL: { a: 60, b: -42 }, armR: { a: 60, b: -42 } });
  return (
    <Frame cam={camV(540, 1050, 1.14)}>
      <DiningRoomV t={t} id="s18" mode="maghrib" />
      <Tokoh pose={utama} look={UTAMA_PUTIH} />
      <Tokoh pose={teman} look={TEMAN} />
      <Tokoh pose={nisa} look={NISA} />
      <TableFrontV />
      <TableFood t={t} mode="maghrib" />
      <Dust t={t} seed={11} x0={-100} y0={150} w={1300} h={1500} n={26} o={0.5} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S19: a hand takes a kurma
const S19: React.FC<ShotProps> = ({ t }) => {
  const lift = settle(t, 6, 14) * 16;
  return (
    <Frame cam={camV(560, 990, 1.8)}>
      <rect x={-700} y={-500} width={2500} height={2500} fill="#7A5747" />
      {[-200, 60, 320, 580, 840].map((y) => (
        <line key={y} x1={-700} y1={y + 500} x2={1800} y2={y + 500} stroke="#5B4038" strokeWidth={6} opacity={0.6} />
      ))}
      <ellipse cx={520} cy={990} rx={580} ry={340} fill="#FFC978" opacity={0.15} />
      <g transform="translate(480 1040)">
        <ellipse rx={300} ry={98} fill="#DAD2BE" />
        <ellipse rx={252} ry={80} fill="#FBF7EA" />
        {([[-120, -16], [-52, -30], [20, -34], [92, -20], [140, 4], [-88, 12], [-16, 2], [58, 14], [4, -64]] as [number, number][]).map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 41 - 70})`}>
            <ellipse rx={34} ry={20} fill="#7A4A26" />
            <ellipse cx={-8} cy={-6} rx={13} ry={6} fill="#A9743F" />
          </g>
        ))}
      </g>
      <WaterGlass x={795} y={1085} s={1.5} />
      <g transform={`translate(0 ${-lift})`}>
        <KokoArm x={425} y={905} rot={32} len={720} />
        <g transform="translate(455 948) rotate(28)">
          <ellipse rx={30} ry={18} fill="#7A4A26" />
          <ellipse cx={-7} cy={-5} rx={11} ry={5.5} fill="#A9743F" />
        </g>
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S20: the first bite
const S20: React.FC<ShotProps> = ({ t }) => {
  const utama = seatedAt(430, { yaw: 0.3, headTilt: -3, ...faceAt(t, [[0, 'happy']]), blink: 0.92, armR: { a: 118, b: -64 } });
  const j = joints(utama);
  const hand = toWorld(utama, j.armR.end);
  const teman = seatedAt(772, { yaw: -0.3, scale: 1.42, ...faceAt(t, [[0, 'happy']]) });
  return (
    <Frame cam={camV(450, 1030, 1.5)}>
      <DiningRoomV t={t} id="s20" mode="maghrib" />
      <Tokoh pose={teman} look={TEMAN} />
      <Tokoh pose={utama} look={UTAMA_PUTIH} />
      <g transform={`translate(${hand.x} ${hand.y}) rotate(24)`}>
        <ellipse rx={26} ry={16} fill="#7A4A26" />
        <ellipse cx={-6} cy={-5} rx={10} ry={5} fill="#A9743F" />
      </g>
      <TableFrontV />
      <TableFood t={t} mode="maghrib" />
      <path d="M 308 936 l 6 19 19 6 -19 6 -6 19 -6 -19 -19 -6 19 -6 Z" fill="#FFE27A" opacity={0.6 + 0.3 * Math.sin(t * 0.4)} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S21: the calendar — Senin and Kamis
const S21: React.FC<ShotProps> = ({ t }) => {
  // ROUND 8 — grounding: this room's floor line is 1560 (the seam drawn below) but he stood
  // at the street hip height, sandal bottom 1521, shadow at 1510 on the wall. y 1297 -> 1348:
  // sandal bottom 1572 (floor + 12, the S4 convention), shadow at 1561 on the floor.
  const utama: Pose = {
    ...basePose,
    x: 348,
    y: 1348,
    scale: 1.45,
    yaw: 0.12,
    ...faceAt(t, [[0, 'happy']]),
    armR: { a: 76, b: -10 },
    handR: 'point',
    armL: { a: 12, b: -10 },
  };
  const circled: Record<string, string> = { '0,0': 'SENIN', '0,3': 'KAMIS' };
  return (
    <Frame cam={camV(540, 990, 1.1)}>
      <rect x={-700} y={-500} width={2500} height={2060} fill="#3A2A33" />
      <rect x={-700} y={1560} width={2500} height={900} fill="#2E2228" />
      <line x1={-700} y1={1560} x2={1800} y2={1560} stroke="#1D1420" strokeWidth={8} />
      <g transform="translate(175 325)">
        <rect x={-70} y={-52} width={140} height={104} rx={6} fill="#31473C" stroke="#241A20" strokeWidth={8} />
        <path d="M -70 22 L -24 -14 L 8 8 L 34 -20 L 70 16 L 70 52 L -70 52 Z" fill="#47685A" />
      </g>
      {/* the wall calendar — ROUND 9: the day grid is rescaled to fit INSIDE the
          board. The old pitch (54.5, cells 47 wide from x -164) put the last
          column's right edge at +210 against the board's +196: the whole Minggu
          column stuck out past the paper. Now pitch 50, cells 44 wide from
          x -172: the grid spans -172..+172, an even 24 units of margin inside
          the board on both sides; rows end at +198, 38 above the board's bottom
          edge. Header letters and the SENIN/KAMIS labels sit on the same column
          centres (-150 for Senin, 0 for Kamis). */}
      <g transform="translate(762 596)">
        <rect x={-196} y={-236} width={392} height={472} rx={14} fill="#EFE9DA" stroke="#241A20" strokeWidth={8} />
        <rect x={-196} y={-236} width={392} height={62} fill="#C65F2E" />
        {[-90, 0, 90].map((x) => (
          <circle key={x} cx={x} cy={-205} r={9} fill="#EFE9DA" />
        ))}
        {['S', 'S', 'R', 'K', 'J', 'S', 'M'].map((d, j) => (
          <text key={j} x={-172 + j * 50 + 22} y={-128} textAnchor="middle" fontFamily={FONT.ui} fontSize={25} fill="#8A7A66">
            {d}
          </text>
        ))}
        {Array.from({ length: 5 }).map((_, i) =>
          Array.from({ length: 7 }).map((_, j) => {
            const cx = -172 + j * 50;
            const cy = -104 + i * 62;
            const hit = circled[`${i},${j}`];
            return (
              <g key={`${i}-${j}`}>
                <rect x={cx} y={cy} width={44} height={54} rx={7} fill={hit ? '#FFE3C2' : '#FFFFFF'} stroke="#D8CFB8" strokeWidth={2.5} />
                <circle cx={cx + 22} cy={cy + 27} r={7} fill="#C9BBA0" opacity={0.8} />
                {hit && <ellipse cx={cx + 22} cy={cy + 27} rx={28} ry={33} fill="none" stroke="#FF8A3D" strokeWidth={7} />}
              </g>
            );
          }),
        )}
        {Object.entries(circled).map(([k, label]) => {
          const [i, j] = k.split(',').map(Number);
          return (
            <text key={k} x={-172 + j * 50 + 22} y={282} textAnchor="middle" fontFamily={FONT.ui} fontSize={31} fill="#FF8A3D" letterSpacing={2}>
              {label}
            </text>
          );
        })}
      </g>
      <Tokoh pose={utama} look={UTAMA_PUTIH} />
    </Frame>
  );
};

export const shots: Record<string, React.FC<ShotProps>> = {
  S1, S2, S2b, S3, S4, S5, S6, S7, S8, S8b, S9, S9b, S10, S11, S12, S13, S14, S15, S16, S16b, S17, S18, S19, S20, S21,
};
