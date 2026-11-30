import React from 'react';
import {
  Hero, Cat, Pose, basePose, poseAt, faceAt, walkPose, joints, toWorld, kf, clamp, lerp, easeIn, backOut, settle,
  LOOKS, C, S3 as PAL3, Glow, Sparkle, DizzyStars, Foreground, FONT, SCH, SchLabel, camV, rnd, ShotProps,
} from '../../engine';
import { HouseFrontV, DoorCutV, CorridorV, BedroomV, FridgeV, FridgeInsideV, LivingRoomV, SchematicV, EarthBands, SkyV, FLOOR_ROOM, FLOOR_LIVE } from './sets';

// "Bagaimana kalau kamu bisa tembus dinding?" — thirteen shots in a 1080 x 1920 world. The power's look: while
// Pip phases, he ghosts (half-transparent), his eyes glint cyan, and ripple rings open on the surface he crosses.
// Every shot is a pure function of its own clock t.

const PIP = LOOKS.pipHood;
const CYAN = '#8FF0FF';

/** A paper grocery bag with the shopping poking out, hung from a hand point. */
const Bag: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={-12} cy={-16} r={14} fill="#7FB069" />
    <circle cx={13} cy={-18} r={12} fill="#C0392B" />
    <path d="M 0 -12 Q 5 -30 16 -36" stroke="#5E8C4A" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M -36 -4 L 36 -4 L 29 88 L -29 88 Z" fill="#C8A165" stroke="#8A6A3E" strokeWidth={3} />
    <path d="M -36 -4 L 36 -4 L 31 16 L -31 16 Z" fill="#B28D54" />
    <path d="M -20 30 L 22 30 M -22 56 L 24 56" stroke="#A37F47" strokeWidth={3} opacity={0.7} />
  </g>
);

/** A drinks can for the fridge: silver with an orange band. Drawn with its base at (x, y). */
const Can: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-30} y={-96} width={60} height={96} rx={9} fill="#C9D2DC" />
    <rect x={-30} y={-64} width={60} height={30} fill={C.orange} />
    <rect x={-30} y={-96} width={9} height={96} fill="#FFFFFF" opacity={0.55} />
    <ellipse cx={0} cy={-96} rx={30} ry={8} fill="#AEB9C6" />
  </g>
);

/** Ripple rings opening on a surface while Pip phases through it (vertical plane or a door's face). */
const PhaseRings: React.FC<{ x: number; y: number; t: number; on: boolean; vertical?: boolean }> = ({ x, y, t, on, vertical }) => {
  if (!on) return null;
  return (
    <g>
      {[0, 1].map((k) => {
        const p = ((t * 2.2 + k * 18) % 36) / 36;
        const rx = vertical ? 15 + p * 30 : 28 + p * 115;
        const ry = vertical ? 120 + p * 200 : (28 + p * 115) * 0.42;
        return <ellipse key={k} cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={CYAN} strokeWidth={5} opacity={(1 - p) * 0.8} />;
      })}
    </g>
  );
};

// ---------- S1: wide, the house front: he walks up the path with the shopping ----------
export const S1: React.FC<ShotProps> = ({ t }) => {
  const ground = (x: number) => lerp(1852, 1668, clamp((x - 400) / 120));
  const x = kf(t, [[0, 400], [62, 520]]);
  const pose = walkPose(x, kf(t, [[0, 0], [62, 33]]), ground, 1.35, { armL: { a: 18, b: -14 }, armR: { a: 18, b: -14 }, yaw: 0.55 });
  const j = joints(pose);
  const hL = toWorld(pose, j.armL.end);
  const hR = toWorld(pose, j.armR.end);
  return (
    <g transform={camV(540, kf(t, [[0, 1000], [62, 1022]]), kf(t, [[0, 0.96], [62, 1.03]]))}>
      <HouseFrontV t={t} id="s1" />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} shadow={0.5} rimId="rimR" />
      <Bag x={hL.x} y={hL.y + 4} s={1.05} />
      <Bag x={hR.x} y={hR.y + 4} s={1.05} />
    </g>
  );
};

// ---------- S2: medium, the door in profile: he walks straight through it ----------
export const S2: React.FC<ShotProps> = ({ t }) => {
  const x = kf(t, [[0, 250], [26, 560], [34, 700], [43, 800]]);
  const pose = walkPose(x, kf(t, [[0, 0], [26, 15], [43, 16.5]]), 1500, 1.5, { armR: { a: 16, b: -10 } });
  const g = clamp((x - 468) / 60) * clamp((648 - x) / 60);
  const hR = toWorld(pose, joints(pose).armR.end);
  return (
    <g transform={camV(540, 1030, 1.14)}>
      <DoorCutV t={t} id="s2" />
      <PhaseRings x={542} y={1000} t={t} on={g > 0.03} vertical />
      <Glow x={542} y={1000} r={270} kind="cool" o={0.38 * g} />
      <g opacity={1 - 0.52 * g}>
        <Hero look={PIP} pose={{ ...pose, glint: g, glintColor: CYAN, ...faceAt(t, [[0, 'neutral'], [30, 'smug']]) }} shadow={0.4} rimId="rimR" />
      </g>
      <Bag x={hR.x} y={hR.y + 4} s={1.1} />
      <Foreground blur={10}>
        <rect x={992} y={-200} width={150} height={2400} fill="#0D0916" />
      </Foreground>
    </g>
  );
};

// ---------- S3: medium wide, the corridor: he stops at his bedroom wall, looks at the door, decides ----------
export const S3: React.FC<ShotProps> = ({ t }) => {
  const x = kf(t, [[0, 170], [24, 428], [39, 438]]);
  const pose = walkPose(x, kf(t, [[0, 0], [24, 13], [39, 13.8]]), 1560, 1.45, { yaw: 0.7 });
  return (
    <g transform={camV(500, 1000, 1.08)}>
      <CorridorV t={t} id="s3" />
      <Hero look={PIP} pose={{ ...pose, look: kf(t, [[25, 0], [31, 1], [39, 1]]), ...faceAt(t, [[0, 'neutral'], [30, 'smug']]) }} shadow={0.5} rimId="rimL" />
    </g>
  );
};

// ---------- S4: close-up, inside the bedroom: he emerges through the wall, the cat wakes ----------
export const S4: React.FC<ShotProps> = ({ t }) => {
  const x = kf(t, [[0, 40], [20, 300], [52, 470]]);
  const pose = walkPose(x, kf(t, [[0, 0], [20, 11], [52, 13]]), FLOOR_ROOM, 1.45, {});
  const g = clamp(x / 70) * clamp((330 - x) / 90);
  return (
    <g transform={camV(430, kf(t, [[0, 1030], [52, 1010]]), kf(t, [[0, 1.15], [52, 1.24]]))}>
      <BedroomV t={t} id="s4" />
      <PhaseRings x={60} y={990} t={t} on={g > 0.03} vertical />
      <Glow x={60} y={990} r={250} kind="cool" o={0.35 * g} />
      <g transform="translate(712 1412) scale(0.95)">
        <Cat x={0} y={0} mood={t >= 18 ? 'alert' : 'sleep'} f={t} />
      </g>
      <g opacity={1 - 0.52 * g}>
        <Hero look={PIP} pose={{ ...pose, glint: g, glintColor: CYAN, ...faceAt(t, [[0, 'neutral'], [8, 'happy'], [30, 'smug']]) }} shadow={0.4} rimId="rimR" />
      </g>
    </g>
  );
};

// ---------- S5: macro insert, the fridge door: his arm reaches in and starts to phase ----------
export const S5: React.FC<ShotProps> = ({ t }) => {
  const hx = kf(t, [[0, 175], [18, 412], [30, 468], [55, 498]]);
  const hy = kf(t, [[0, 690], [18, 798], [30, 828], [55, 842]]);
  const phasing = clamp((t - 18) / 10);
  return (
    <g transform={camV(560, 950, 1.5)}>
      <FridgeV t={t} id="s5" />
      <PhaseRings x={448} y={836} t={t} on={phasing > 0.03} />
      <Glow x={448} y={836} r={210} kind="cool" o={0.35 * phasing} />
      <g filter="url(#rimR)">
        <path d={`M ${hx - 16} ${hy - 20} Q ${hx - 260} ${hy - 180} ${hx - 470} ${hy - 430}`} stroke={PIP.line} strokeWidth={118} fill="none" strokeLinecap="round" />
        <path d={`M ${hx - 16} ${hy - 20} Q ${hx - 260} ${hy - 180} ${hx - 470} ${hy - 430}`} stroke={PIP.limb} strokeWidth={94} fill="none" strokeLinecap="round" />
      </g>
      <g opacity={1 - 0.55 * phasing}>
        <circle cx={hx} cy={hy} r={52} fill={PIP.hand} stroke={PIP.line} strokeWidth={7} />
        <circle cx={hx + 34} cy={hy + 30} r={21} fill={PIP.hand} stroke={PIP.line} strokeWidth={6} />
      </g>
      <Foreground blur={10}>
        <rect x={-160} y={1560} width={1500} height={130} fill="#17131F" />
        <path d="M -160 1560 L 1340 1560" stroke={PAL3.warm} strokeWidth={4} opacity={0.3} />
      </Foreground>
    </g>
  );
};

// ---------- S6: insert, inside the fridge: the hand comes through and takes a can ----------
export const S6: React.FC<ShotProps> = ({ t }) => {
  const hx = kf(t, [[0, 30], [20, 556], [26, 582], [46, 165]]);
  const hy = 908 + Math.sin(t / 5) * 5;
  const grabbed = t >= 24;
  const canX = grabbed ? hx + 58 : 640;
  return (
    <g transform={camV(540, 960, 1.02)}>
      <FridgeInsideV t={t} id="s6" />
      <Can x={canX} y={grabbed ? 950 : 980} />
      <g filter="url(#rimBlue)">
        <path d={`M ${hx - 14} ${hy - 16} Q ${hx - 220} ${hy - 120} ${hx - 400} -200`} stroke={PIP.line} strokeWidth={104} fill="none" strokeLinecap="round" />
        <path d={`M ${hx - 14} ${hy - 16} Q ${hx - 220} ${hy - 120} ${hx - 400} -200`} stroke={PIP.limb} strokeWidth={82} fill="none" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={50} fill={PIP.hand} stroke={PIP.line} strokeWidth={7} />
        <circle cx={hx + 32} cy={hy + 28} r={20} fill={PIP.hand} stroke={PIP.line} strokeWidth={6} />
      </g>
      <Sparkle x={640} y={872} t={t - 24} s={0.85} />
    </g>
  );
};

// ---------- S7: the title, wide over the house: the premise, stacked for vertical ----------
const StackedTitle: React.FC<{ t: number }> = ({ t }) => {
  const pop = (d: number) => backOut(clamp((t - d) / 9));
  const pulse = t >= 40 && t < 52 ? 1 + 0.13 * Math.sin(((t - 40) / 12) * Math.PI) : 1;
  const small = { textAnchor: 'middle' as const, fontFamily: FONT.title, fontWeight: 600, fontSize: 57, letterSpacing: 5, fill: '#F6EFE3', stroke: '#1A1230', strokeWidth: 8, paintOrder: 'stroke' as const };
  return (
    <g>
      <g transform={`translate(540 262) scale(${pop(2)})`}>
        <text {...small}>BAGAIMANA KALAU</text>
      </g>
      <g transform={`translate(540 348) scale(${pop(5)})`}>
        <text {...small}>KAMU BISA</text>
      </g>
      <g transform={`translate(540 508) scale(${pop(8)})`}>
        <text textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={106} fill={C.orange} stroke="#1A1230" strokeWidth={12} paintOrder="stroke" style={{ filter: 'drop-shadow(0 0 22px rgba(255,138,61,0.55))' }}>
          TEMBUS <tspan fill="#FFE27A" fontSize={106 * pulse}>DINDING?</tspan>
        </text>
      </g>
    </g>
  );
};
export const S7: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 540, y: 1427, scale: 0.95, yaw: 0, armL: { a: 16, b: 6 }, armR: { a: 16, b: 6 } } },
    { f: 24, p: {} },
    { f: 33, p: { armL: { a: 152, b: 10 }, armR: { a: 152, b: 10 } }, ease: backOut },
  ]);
  return (
    <g transform={camV(540, 1000, 0.94)}>
      <HouseFrontV t={t + 40} id="s7" />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'happy']]) }} shadow={0.6} rimId="rimR" />
      <StackedTitle t={t} />
    </g>
  );
};

// ---------- S8: low angle, medium: arms folded against the sunset — sounds amazing ----------
export const S8: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 540, y: 1432, scale: 2.2, yaw: 0.15, armL: { a: 42, b: 118 }, armR: { a: 42, b: 118 } } },
    { f: 13, p: { glasses: backOut(clamp((t - 13) / 6)) } },
  ]);
  return (
    <g transform={camV(540, 940, kf(t, [[0, 1.0], [42, 1.05]]))}>
      <SkyV t={t} id="s8" sunX={640} sunY={520} />
      {/* string lights and the parapet he stands on */}
      <path d="M -100 300 Q 540 460 1180 280" stroke="#1E1424" strokeWidth={5} fill="none" />
      {Array.from({ length: 9 }).map((_, i) => {
        const x = -40 + i * 145;
        const y = 318 + Math.sin((i / 8) * Math.PI) * 62 - i * 3;
        return (
          <g key={i}>
            <circle cx={x} cy={y + 16} r={11} fill="#FFD39A" />
            <Glow x={x} y={y + 16} r={52} o={0.5} />
          </g>
        );
      })}
      <rect x={-300} y={1706} width={1680} height={400} fill="#17102A" />
      <rect x={-300} y={1706} width={1680} height={10} fill={PAL3.warm} opacity={0.4} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'smug'], [13, 'cool']]) }} shadow={0} rimId="rimR" />
      <Sparkle x={252} y={730} t={t - 6} s={1.4} />
      <Sparkle x={836} y={660} t={t - 12} s={1.1} />
      <Foreground blur={10}>
        <path d="M -300 2100 L -300 1790 Q -60 1740 60 1830 L 90 2100 Z" fill="#0D0916" />
        <path d="M 1380 2100 L 1380 1800 Q 1180 1746 1060 1840 L 1030 2100 Z" fill="#0D0916" />
      </Foreground>
    </g>
  );
};

// ---------- S9: medium, the living room: one step too far ----------
export const S9: React.FC<ShotProps> = ({ t }) => {
  const x = kf(t, [[0, 190], [50, 520], [64, 545]]);
  const pose = walkPose(x, kf(t, [[0, 0], [50, 27], [64, 28.5]]), FLOOR_LIVE, 1.5, { yaw: 0.8 });
  return (
    <g transform={camV(540, kf(t, [[0, 1080], [64, 1100]]), kf(t, [[0, 1.06], [64, 1.12]]))}>
      <LivingRoomV t={t} id="s9" />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} shadow={0.5} rimId="rimL" />
    </g>
  );
};

// ---------- S10: medium close-up: the floor lets him through too ----------
export const S10: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 540, y: 1350, scale: 1.5, yaw: 0.25, armL: { a: 14, b: -6 }, armR: { a: 14, b: -6 } } },
    { f: 10, p: { y: 1362 } },
    { f: 16, p: { y: 1425, armL: { a: 82, b: 20 }, armR: { a: 76, b: 16 } } },
    { f: 28, p: { y: 1548, armL: { a: 122, b: 30 }, armR: { a: 112, b: 26 } } },
    { f: 40, p: { y: 1568 } },
    { f: 52, p: { y: 1578 } },
  ]);
  const sinking = clamp((t - 8) / 20);
  return (
    <g transform={camV(540, 1170, 1.48)}>
      <LivingRoomV t={t} id="s10" />
      <Hero look={PIP} pose={{ ...pose, headTilt: settle(t - 10, 5), ...faceAt(t, [[0, 'neutral'], [10, 'shock']]) }} shadow={0} rimId="rimR" />
      {/* the floor's near band drawn over him: as he sinks, the floor hides his legs */}
      <rect x={-500} y={FLOOR_LIVE} width={2080} height={720} fill={PAL3.floor} />
      {Array.from({ length: 10 }).map((_, i) => (
        <path key={i} d={`M ${-500 + i * 200} ${FLOOR_LIVE} L ${-560 + i * 200} 2280`} stroke="#22181D" strokeWidth={4} />
      ))}
      <path d="M 240 1660 L 840 1660 L 920 1880 L 170 1880 Z" fill="#5E3A52" />
      <path d="M 240 1660 L 840 1660 L 920 1880 L 170 1880 Z" fill="none" stroke="#7A4A68" strokeWidth={5} />
      {/* cracks and ripple rings where the floor gives: short, jagged, branching, kept inside the floor band */}
      <g opacity={sinking} stroke="#140D18" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 540 1566 L 486 1596 L 500 1630 L 452 1652" />
        <path d="M 486 1596 L 442 1606" />
        <path d="M 540 1566 L 596 1592 L 584 1626 L 632 1648" />
        <path d="M 596 1592 L 644 1598" />
        <path d="M 540 1566 L 528 1612 L 548 1640" />
      </g>
      {[0, 1].map((k) => {
        const p = ((Math.max(0, t - 8) * 2.2 + k * 18) % 36) / 36;
        return t > 8 ? <ellipse key={k} cx={540} cy={1592} rx={56 + p * 175} ry={(56 + p * 175) * 0.3} fill="none" stroke={CYAN} strokeWidth={5} opacity={(1 - p) * 0.7 * sinking + 0.001} /> : null;
      })}
      <Foreground blur={10}>
        <rect x={-240} y={1330} width={210} height={300} rx={24} fill="#10131C" />
      </Foreground>
    </g>
  );
};

// ---------- S11: schematic: the atom is almost all empty space ----------
const PCT = '99,9999999999996%';
export const S11: React.FC<ShotProps> = ({ t }) => {
  const cx = 540;
  const cy = 730;
  const orbits = [-32, 32, 90];
  const typed = PCT.slice(0, Math.floor(clamp((t - 10) / 20) * PCT.length));
  return (
    <g>
      <SchematicV t={t} id="s11" />
      <SchLabel x={540} y={252} t={t - 4} text="ATOM" size={42} />
      {/* the nucleus: a tight cluster holding almost all the mass */}
      <circle cx={cx} cy={cy} r={31} fill="#FF8A3D" />
      <circle cx={cx - 25} cy={cy + 15} r={22} fill="#F6EFE3" />
      <circle cx={cx + 27} cy={cy + 17} r={22} fill="#FFB15A" />
      <circle cx={cx + 4} cy={cy - 27} r={20} fill="#F6EFE3" />
      {/* three electron orbits, fading in one by one, with their electrons running */}
      {orbits.map((rot, i) => {
        const a = t * 0.055 + i * 2.09;
        const lx = 312 * Math.cos(a);
        const ly = 128 * Math.sin(a);
        const th = (rot * Math.PI) / 180;
        const ex = cx + lx * Math.cos(th) - ly * Math.sin(th);
        const ey = cy + lx * Math.sin(th) + ly * Math.cos(th);
        return (
          <g key={i} opacity={clamp((t - 2 - i * 3) / 8)}>
            <ellipse cx={cx} cy={cy} rx={312} ry={128} fill="none" stroke={SCH.line} strokeWidth={3} opacity={0.5} transform={`rotate(${rot} ${cx} ${cy})`} />
            <circle cx={ex} cy={ey} r={26} fill={SCH.live} opacity={0.3} />
            <circle cx={ex} cy={ey} r={14} fill={SCH.live} />
          </g>
        );
      })}
      <path d="M 300 520 L 498 700" stroke={SCH.dim} strokeWidth={3} />
      <SchLabel x={292} y={506} t={t - 12} text="INTI ATOM" size={30} anchor="end" color={SCH.dim} />
      <path d="M 800 500 L 762 596" stroke={SCH.dim} strokeWidth={3} />
      <SchLabel x={808} y={486} t={t - 14} text="ELEKTRON" size={30} anchor="start" color={SCH.dim} />
      {/* the readout: the share of the atom that is empty space, typed on digit by digit */}
      <text x={540} y={1310} textAnchor="middle" fontFamily={FONT.ui} fontSize={82} fill={SCH.live}>
        {typed}
      </text>
      <SchLabel x={540} y={1412} t={t - 26} text="RUANG KOSONG" size={44} />
      {/* and the solid part, to scale: a sliver */}
      <rect x={190} y={1520} width={700} height={32} fill="none" stroke={SCH.dim} strokeWidth={3} />
      <rect x={190} y={1520} width={4} height={32} fill={SCH.live} />
      <SchLabel x={190} y={1496} t={t - 30} text="PADAT" size={26} anchor="start" color={SCH.dim} />
      <SchLabel x={890} y={1496} t={t - 30} text="KOSONG" size={26} anchor="end" color={SCH.dim} />
    </g>
  );
};

// ---------- S12: schematic: everyone alive, with the empty space removed, fits in one sugar cube ----------
const Figure: React.FC<{ x: number; y: number; s: number; o: number; fill: string }> = ({ x, y, s, o, fill }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle cx={0} cy={-27} r={15} fill={fill} />
    <path d="M -13 30 L -9 -8 Q 0 -17 9 -8 L 13 30 Z" fill={fill} />
  </g>
);
export const S12: React.FC<ShotProps> = ({ t }) => {
  const cube = { x: 540, y: 1310 };
  const figs = Array.from({ length: 40 }).map((_, i) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    return { x: 148 + col * 106 + (row % 2) * 26, y: 372 + row * 116, d: rnd(5, i) * 8, fill: i % 3 ? SCH.dim : '#A8BAD4' };
  });
  return (
    <g>
      <SchematicV t={t} id="s12" />
      <SchLabel x={540} y={238} t={t - 2} text="8 MILIAR MANUSIA" size={46} />
      {figs.map((f, i) => {
        const p = easeIn(clamp((t - 16 - f.d) / 34));
        return <Figure key={i} x={lerp(f.x, cube.x, p)} y={lerp(f.y, cube.y, p)} s={lerp(1, 0.1, p)} o={1 - clamp((p - 0.72) / 0.28)} fill={f.fill} />;
      })}
      <Glow x={cube.x} y={cube.y} r={250} o={0.2 + 0.35 * clamp((t - 30) / 30)} />
      {/* the sugar cube */}
      <g transform={`translate(${cube.x} ${cube.y})`}>
        <path d="M -60 -60 L 60 -60 L 96 -96 L -24 -96 Z" fill="#FFFFFF" />
        <path d="M 60 -60 L 96 -96 L 96 24 L 60 60 Z" fill="#CFC8BA" />
        <rect x={-60} y={-60} width={120} height={120} fill="#F4F1EA" />
        <path d="M -60 -60 L 60 -60 L 96 -96 L -24 -96 Z M 60 -60 L 96 -96 L 96 24 L 60 60 Z" fill="none" stroke="#8A94A6" strokeWidth={4} />
        <rect x={-60} y={-60} width={120} height={120} fill="none" stroke="#8A94A6" strokeWidth={4} />
      </g>
      <SchLabel x={540} y={1526} t={t - 44} text="1 GULA BATU" size={48} color={SCH.live} />
      <text x={540} y={1630} textAnchor="middle" fontFamily={FONT.ui} fontSize={34} fill={SCH.dim} opacity={clamp((t - 54) / 8)}>
        = 400 JUTA TON
      </text>
      <Sparkle x={452} y={1206} t={t - 52} s={1} />
      <Sparkle x={646} y={1176} t={t - 58} s={1.15} />
    </g>
  );
};

// ---------- S13: high angle: falling through the earth, still falling ----------
export const S13: React.FC<ShotProps> = ({ t }) => {
  const spin = t * 1.4;
  const th = (spin * Math.PI) / 180;
  const head = { x: 540 + 229 * Math.sin(th), y: 900 - 229 * Math.cos(th) };
  const pose: Pose = {
    ...basePose,
    x: 540,
    y: 900,
    scale: 1.3,
    spin,
    armL: { a: 150 + Math.sin(t * 0.45) * 26, b: 20 },
    armR: { a: 140 + Math.cos(t * 0.5) * 26, b: 16 },
    legL: { a: 30 * Math.sin(t * 0.4), b: -20 },
    legR: { a: -25 * Math.sin(t * 0.4), b: -15 },
    ...faceAt(t, [[0, 'dizzy'], [58, 'worried']]),
  };
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#241A20" />
      <g transform={`translate(0 ${-((t * 13) % 2240)})`}>
        <EarthBands />
      </g>
      <Glow x={540} y={2060} r={640} kind="red" o={0.22 + 0.45 * clamp(t / 97)} />
      {/* speed lines rushing up */}
      {Array.from({ length: 10 }).map((_, i) => {
        const x = 90 + rnd(51, i) * 900;
        const y = ((rnd(52, i) * 2200 + t * 34) % 2200) - 140;
        return <rect key={i} x={x} y={y} width={5} height={90 + rnd(53, i) * 90} rx={2.5} fill="#FFFFFF" opacity={0.13} />;
      })}
      <Hero look={PIP} pose={pose} shadow={0} rimId={t > 58 ? 'rimRed' : 'rimR'} />
      <DizzyStars x={head.x} y={head.y - 46} t={t < 56 ? t : -1} />
      <Foreground blur={10}>
        <path d="M -300 2100 L -300 1760 Q -80 1700 30 1830 L 60 2100 Z" fill="#140D12" />
        <path d="M 1380 2100 L 1380 1780 Q 1180 1710 1080 1840 L 1050 2100 Z" fill="#140D12" />
      </Foreground>
    </g>
  );
};
