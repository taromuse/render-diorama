import React from 'react';
import {
  FONT, ShotProps, clamp, lerp, easeOut, backOut, camV,
} from '../../engine';
import {
  INK, Figur, Cahaya, PadangLembah, Langit, JejakLurus, RumahBesar, LerengGua,
  GunungTsur, LangkanGua, TerasDepan, Obor, LabaLabaKecil, JaringLabaLaba, Merpati, MulutGua,
} from './sets';

// "Kisah Gua Tsur dan Laba-Laba Kecil" — 20 shots in a native 1080x1920 world.
// HARD RULES (see sets.tsx and FACTS.md): Rasulullah ﷺ and Abu Bakr are never drawn
// in any form; the cave interior is always empty; the spider (locked variant E) and
// the two doves appear ONLY in the sirah-framed sequence, shots S7–S10. The pursuers
// are generic men on the locked Figur standard. Every shot is a pure function of t.

const Frame: React.FC<{ cam: string; children: React.ReactNode }> = ({ cam, children }) => <g transform={cam}>{children}</g>;

const ROBE = '#6B4A3A';
const ROCK = '#8A6A4E';
const ROCK_D = '#6E5138';
const ROBE2 = '#5A4034';
const ROBE3 = '#77604A';
const NIGHT_ROBE = '#3E3A55';
const NIGHT_ROBE2 = '#463F5C';

/** A small dark cave mark for the wide mountain framings (where the full MulutGua
 *  cliff would be out of scale): just the arched opening, dark and empty. */
const TandaGua: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M -70 42 L -70 -28 Q -70 -96 0 -102 Q 70 -96 70 -28 L 70 42 Q 0 54 -70 42 Z"
      fill="#1A1428"
      stroke={INK}
      strokeWidth={4}
      strokeLinejoin="round"
    />
  </g>
);

// ---------------------------------------------------------------- S1: the night of the hijrah
const S1: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1080, 0.95)}>
    <Langit id="s1" t={t} fase="malam" />
    <rect x={-700} y={1560} width={2500} height={900} fill="#4E3B31" />
    <rect x={-700} y={1560} width={2500} height={14} fill="#3A2C24" />
    <RumahBesar x={560} y={1420} s={1.05} />
    {/* generic Quraysh men ring the house in the dark; two torches burn */}
    <Obor x={262} y={1580} s={1} t={t} />
    <Obor x={838} y={1580} s={1} t={t + 7} />
    <Figur x={170} y={1580} s={0.8} baju={NIGHT_ROBE} pose="berdiri" hadap={1} />
    <Figur x={345} y={1590} s={0.76} baju={NIGHT_ROBE2} pose="silang" hadap={1} />
    <Figur x={770} y={1590} s={0.76} baju={NIGHT_ROBE2} pose="berdiri" hadap={-1} />
    <Figur x={955} y={1580} s={0.8} baju={NIGHT_ROBE} pose="silang" hadap={-1} />
  </Frame>
);

// ---------------------------------------------------------------- S2: he leaves by night
const S2: React.FC<ShotProps> = ({ t }) => {
  const pintu = easeOut(clamp((t - 8) / 30));
  return (
    <Frame cam={camV(540, 1150, 1.3)}>
      <Langit id="s2" t={t} fase="malam" />
      <rect x={-700} y={1420} width={2500} height={1040} fill="#4E3B31" />
      <RumahBesar x={540} y={1420} s={1.25} pintu={pintu} />
      {/* footprints lead away from the door, down the empty street — nobody drawn */}
      <g opacity={pintu}>
        <JejakLurus x1={545} y1={1470} x2={880} y2={1790} n={8} s={1.1} warna="#7A6A86" op={0.75} />
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S3: the title over the road south
/** 8-point star (khatam geometry), as in the series' approved Zamrud E3 title. */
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

/** The series' Zamrud E3 title: white first line with a dark outline; the key line
 *  white on a deep emerald pill with the gold khatam lattice at 14% fading behind
 *  the text and a gold divider flourish under the pill. No crescent logo. */
const JudulZamrud: React.FC<{ t: number }> = ({ t }) => {
  const stars: React.ReactNode[] = [];
  for (let row = 0; row < 2; row++) {
    const cy = row === 0 ? 578 : 650;
    const x0 = row === 0 ? 178 : 214;
    for (let x = x0; x <= 950; x += 72) {
      stars.push(<path key={`${row}-${x}`} d={star8(x, cy, 30)} />);
    }
  }
  const lt = t - 4;
  const sLine = backOut(clamp(lt / 10));
  const keyLt = t - 13;
  const keyS = backOut(clamp(keyLt / 10));
  return (
    <g>
      {sLine > 0 && (
        <text
          x={540} y={452} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={88}
          fill="#FFFFFF" stroke="#1A1230" strokeWidth={9} paintOrder="stroke"
          opacity={clamp(lt / 5)}
          transform={`translate(540 452) scale(${sLine}) translate(-540 -452)`}
        >
          KISAH GUA TSUR
        </text>
      )}
      {keyS > 0 && (
        <g opacity={clamp(keyLt / 5)} transform={`translate(540 614) scale(${keyS}) translate(-540 -614)`}>
          <defs>
            <clipPath id="gpill">
              <rect x={90} y={542} width={900} height={144} rx={72} />
            </clipPath>
            <radialGradient id="gfade" gradientUnits="userSpaceOnUse" cx={540} cy={614} r={480}>
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.08} />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.35} />
              <stop offset="75%" stopColor="#FFFFFF" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={1} />
            </radialGradient>
            <mask id="gmask" maskUnits="userSpaceOnUse" x={90} y={542} width={900} height={144}>
              <rect x={90} y={542} width={900} height={144} fill="url(#gfade)" />
            </mask>
          </defs>
          <rect x={90} y={542} width={900} height={144} rx={72} fill={TITLE_EMERALD} />
          <g clipPath="url(#gpill)" mask="url(#gmask)" fill={TITLE_GOLD} fillOpacity={0.14}>
            {stars}
          </g>
          <text x={540} y={640} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={74} fill="#FFFFFF">
            DAN LABA-LABA KECIL
          </text>
          <g stroke={TITLE_GOLD} strokeWidth={3} strokeLinecap="round">
            <line x1={330} y1={724} x2={498} y2={724} />
            <line x1={582} y1={724} x2={750} y2={724} />
          </g>
          <path d={star8(540, 724, 17)} fill={TITLE_GOLD} />
          <path d="M 318 717 L 325 724 L 318 731 L 311 724 Z" fill={TITLE_GOLD} />
          <path d="M 762 717 L 769 724 L 762 731 L 755 724 Z" fill={TITLE_GOLD} />
        </g>
      )}
    </g>
  );
};

const S3: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1000, 0.9)}>
    <Langit id="s3" t={t} fase="malam" />
    <GunungTsur gelap={0.85} />
    <TandaGua x={830} y={990} />
    <JejakLurus x1={60} y1={1880} x2={450} y2={1775} n={7} s={0.9} warna="#8A7A9E" op={0.65} />
    <JudulZamrud t={t} />
  </Frame>
);

// ---------------------------------------------------------------- S4: in the cave they hide
const S4: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1030, 0.92)}>
    <Langit id="s4" t={t} fase="fajar" />
    <Cahaya id="s4-glow" x={540} y={1010} r={430} kuat={0.35} />
    <LerengGua />
    <MulutGua x={540} y={1080} />
    {/* the last footprints climb the slope to the mouth — and stop */}
    <JejakLurus x1={240} y1={1690} x2={470} y2={1455} n={7} s={0.9} warna="#5E4630" op={0.5} />
  </Frame>
);

// ---------------------------------------------------------------- S5: the trail ends
const S5: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1060, 1.0)}>
    <PadangLembah id="s5" t={t} />
    {/* a bare rock slab on the valley floor: here the footprints give out —
        outlined and top-lit like every other rock in the series, so it reads
        as stone, not as a shadow lying on the sand */}
    <path d="M 620 1562 Q 800 1498 1120 1538 L 1180 1625 Q 820 1602 640 1625 Z" fill={ROCK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 648 1552 Q 810 1506 1096 1544" stroke="#A3805E" strokeWidth={10} fill="none" opacity={0.8} strokeLinecap="round" />
    <path d="M 700 1560 Q 860 1525 1000 1545" stroke={ROCK_D} strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />
    {/* the trail runs to the slab's edge — and stops there */}
    <JejakLurus x1={60} y1={1700} x2={545} y2={1590} n={9} />
    {/* the trackers: one bends over the last print, the others look about */}
    <Figur x={500} y={1560} s={0.9} baju={ROBE} pose="tunduk" hadap={1} surban={false} />
    <Figur x={735} y={1560} s={0.8} baju={ROBE2} pose="berdiri" hadap={-1} surban={false} />
    <Figur x={970} y={1560} s={0.75} baju={ROBE3} pose="berdiri" hadap={-1} surban={false} />
  </Frame>
);

// ---------------------------------------------------------------- S6: they climb
const S6: React.FC<ShotProps> = ({ t }) => {
  const bob = (i: number) => Math.sin(t * 0.22 + i * 1.4) * 4;
  // every figure stands ON the GunungTsur path's centreline (points sampled from
  // its beziers in sets.tsx) — feet-to-centreline distance 0, plus the ±4 bob
  const folk: [number, number, number, string][] = [
    [300, 1776, 0.52, ROBE], [650, 1477, 0.47, ROBE2], [875, 1277, 0.43, ROBE3],
  ];
  return (
    <Frame cam={camV(540, 1000, 0.9)}>
      <Langit id="s6" t={t} fase="siang" />
      <GunungTsur />
      <TandaGua x={830} y={990} />
      {folk.map(([fx, fy, fs, c], i) => (
        <g key={i} transform={`translate(0 ${bob(i)})`}>
          <Figur x={fx} y={fy} s={fs} baju={c} pose="belakang" hadap={1} surban={false} />
        </g>
      ))}
    </Frame>
  );
};

// ---------------------------------------------------------------- S7: the web (sirah-framed)
const S7: React.FC<ShotProps> = ({ t }) => {
  const webIn = clamp((t - 4) / 22);
  const spiderIn = easeOut(clamp((t - 12) / 26));
  return (
    <Frame cam={camV(540, 1030, 0.92)}>
      <PadangLembah id="s7" t={t} />
      <LerengGua />
      <Cahaya id="s7-glow" x={540} y={1010} r={430} kuat={0.55} />
      <MulutGua x={540} y={1080} />
      {/* the web is spun across the mouth during this beat */}
      <g opacity={webIn}>
        <JaringLabaLaba x={540} y={1050} rx={212} ry={296} />
      </g>
      {/* the locked spider E settles at the web's upper right, hanging on its thread */}
      <g opacity={spiderIn}>
        <LabaLabaKecil x={700} y={786 + 44 * spiderIn} s={0.55} />
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S8: the doves (sirah-framed)
const S8: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1000, 0.9)}>
    <PadangLembah id="s8" t={t} />
    <path d="M -100 1560 L 1180 1560 L 1180 2000 L -100 2000 Z" fill="#6E5138" />
    <Cahaya id="s8-glow" x={200} y={860} r={520} kuat={0.5} />
    <MulutGua x={180} y={900} s={1.5} />
    <g opacity={clamp(t / 10)}>
      <JaringLabaLaba x={180} y={880} rx={308} ry={452} />
    </g>
    <g opacity={clamp((t - 2) / 10)}>
      <LabaLabaKecil x={415} y={600} s={0.75} />
    </g>
    {/* the cliff's own foot behind the ledge (no outline: receding slope) */}
    <path d="M 380 1300 L 1060 1300 L 1060 1620 L 380 1620 Z" fill="#6E5138" opacity={0.55} />
    {/* the rock ledge beside the opening; the nests sit ON its top line */}
    <path
      d="M 505 1195 Q 700 1148 905 1168 Q 1000 1176 1035 1160 L 1035 1235 Q 900 1300 700 1318 Q 560 1328 520 1290 Q 500 1245 505 1195 Z"
      fill={ROCK}
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <path d="M 505 1195 Q 700 1148 905 1168 Q 1000 1176 1035 1160 L 1035 1215 Q 760 1188 520 1230 Z" fill="#A3805E" opacity={0.6} />
    <path d="M 560 1265 Q 720 1295 900 1270" stroke={ROCK_D} strokeWidth={5} fill="none" opacity={0.55} strokeLinecap="round" />
    <ellipse cx={655} cy={1158} rx={86} ry={12} fill="#000" opacity={0.2} />
    <ellipse cx={862} cy={1172} rx={74} ry={11} fill="#000" opacity={0.2} />
    <Merpati x={655} y={1126} s={1.18} />
    <g transform={`rotate(${Math.sin(t * 0.15) * 1.2} 862 1166)`}>
      <Merpati x={862} y={1142} s={1.02} hadap={-1} />
    </g>
  </Frame>
);

// ---------------------------------------------------------------- S9: "this web would be broken" (sirah-framed)
const S9: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1000, 0.9)}>
    <PadangLembah id="s9" t={t} />
    <LerengGua />
    <MulutGua x={500} y={1060} s={0.95} />
    <JaringLabaLaba x={500} y={1032} rx={200} ry={280} />
    <LabaLabaKecil x={655} y={782} s={0.5} />
    {/* a rock shelf at the mouth's lower right, clear of the standing figures;
        the doves' nests sit ON its top line (700→1272, 805→1267, sunk 4) */}
    <path
      d="M 620 1300 Q 745 1258 885 1282 L 890 1338 Q 745 1368 645 1352 Q 618 1328 620 1300 Z"
      fill={ROCK}
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <ellipse cx={700} cy={1268} rx={58} ry={9} fill="#000" opacity={0.2} />
    <ellipse cx={805} cy={1263} rx={48} ry={8} fill="#000" opacity={0.2} />
    <Merpati x={700} y={1252} s={0.66} />
    <Merpati x={805} y={1249} s={0.58} hadap={-1} />
    <TerasDepan />
    {/* the pursuers on the terrace before the mouth; one points up at the web */}
    <Figur x={215} y={1524} s={0.8} baju={ROBE} pose="berdiri" hadap={1} surban={false} />
    <Figur x={480} y={1503} s={0.85} baju={ROBE2} pose="pegang" hadap={1} surban={false} />
    <Figur x={935} y={1496} s={0.78} baju={ROBE3} pose="berdiri" hadap={-1} surban={false} />
  </Frame>
);

// ---------------------------------------------------------------- S10: they leave (sirah-framed sequence ends)
const S10: React.FC<ShotProps> = ({ t }) => {
  const drift = t * 1.6;
  return (
    <Frame cam={camV(540, 1000, 0.9)}>
      <PadangLembah id="s10" t={t} />
      <LerengGua />
      <MulutGua x={500} y={1060} s={0.95} />
      <JaringLabaLaba x={500} y={1032} rx={200} ry={280} />
      <LabaLabaKecil x={655} y={782} s={0.5} />
      <path
        d="M 620 1300 Q 745 1258 885 1282 L 890 1338 Q 745 1368 645 1352 Q 618 1328 620 1300 Z"
        fill={ROCK}
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <ellipse cx={700} cy={1268} rx={58} ry={9} fill="#000" opacity={0.2} />
      <ellipse cx={805} cy={1263} rx={48} ry={8} fill="#000" opacity={0.2} />
      <Merpati x={700} y={1252} s={0.66} />
      <Merpati x={805} y={1249} s={0.58} hadap={-1} />
      <TerasDepan />
      {/* they turn away and walk off, backs to the cave — the web stays whole */}
      <g transform={`translate(${drift} 0)`}>
        <Figur x={300} y={1520} s={0.8} baju={ROBE} pose="belakang" hadap={1} surban={false} />
        <Figur x={520} y={1505} s={0.85} baju={ROBE2} pose="belakang" hadap={1} surban={false} />
        <Figur x={760} y={1496} s={0.78} baju={ROBE3} pose="belakang" hadap={1} surban={false} />
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S11: feet above them (sahih)
const S11: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1150, 1.0)}>
    <Langit id="s11" t={t} fase="siang" />
    <LangkanGua />
    {/* the pursuers stand on the ledge directly above the cave, feet at its edge —
        every pair stands ON the ledge's top line (sets.tsx LangkanGua) */}
    <Figur x={140} y={1165} s={0.82} baju={ROBE} pose="berdiri" hadap={1} surban={false} />
    <Figur x={360} y={1138} s={0.88} baju={ROBE2} pose="berdiri" hadap={1} surban={false} />
    <Figur x={560} y={1145} s={0.9} baju={ROBE3} pose="berdiri" hadap={-1} surban={false} />
    <Figur x={790} y={1162} s={0.84} baju={ROBE} pose="berdiri" hadap={-1} surban={false} />
    <Figur x={1000} y={1150} s={0.8} baju={ROBE2} pose="berdiri" hadap={-1} surban={false} />
  </Frame>
);

// ---------------------------------------------------------------- S12: "if they look down…" (sahih)
const S12: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(560, 1130, 1.22)}>
    <Langit id="s12" t={t} fase="siang" />
    <LangkanGua />
    {/* the front man bows his head at the edge, peering down; the others wait */}
    <Figur x={430} y={1142} s={1.05} baju={ROBE} pose="tunduk" hadap={1} surban={false} />
    <Figur x={700} y={1158} s={0.95} baju={ROBE2} pose="berdiri" hadap={-1} surban={false} />
    <Figur x={930} y={1150} s={0.9} baju={ROBE3} pose="silang" hadap={-1} surban={false} />
  </Frame>
);

// ---------------------------------------------------------------- S13–S15: the answer and the calm
const S13: React.FC<ShotProps> = ({ t, len }) => (
  <Frame cam={camV(540, 1030, 0.92)}>
    <PadangLembah id="s13" t={t} />
    <LerengGua />
    <MulutGua x={540} y={1080} />
    {/* the sakinah glow gathers around the mouth as the answer begins */}
    <Cahaya id="s13-glow" x={540} y={1010} r={430} kuat={0.25 + 0.3 * clamp(t / Math.max(1, len))} />
  </Frame>
);

const S14: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1000, 0.86)}>
    <PadangLembah id="s14" t={t} />
    <LerengGua />
    <MulutGua x={540} y={1080} />
    {/* the verse: the glow at its warmest, breathing very slowly */}
    <Cahaya id="s14-glow" x={540} y={1010} r={460} kuat={0.56 + 0.08 * Math.sin(t * 0.08)} />
  </Frame>
);

const S15: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1060, 1.02)}>
    <PadangLembah id="s15" t={t} />
    <LerengGua />
    <MulutGua x={540} y={1080} />
    <Cahaya id="s15-glow" x={540} y={1010} r={430} kuat={0.42} />
  </Frame>
);

// ---------------------------------------------------------------- S16: three nights
const S16: React.FC<ShotProps> = ({ t, len }) => {
  const p = clamp(t / Math.max(1, len));
  const cyc = Math.min(2.999, p * 3);
  const f = cyc - Math.floor(cyc);
  const moonO = clamp(Math.min(f, 1 - f) * 6);
  return (
    <Frame cam={camV(540, 1000, 0.9)}>
      <Langit id="s16" t={t} fase="malam" bulan={false} />
      {/* the travelling moon: one crossing per night, three nights over the dome */}
      <circle cx={lerp(150, 900, f)} cy={560 - Math.sin(f * Math.PI) * 180} r={40} fill="#FFE9A8" opacity={moonO} />
      <GunungTsur gelap={0.85} />
      <TandaGua x={830} y={990} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S17: sakinah at dawn
const S17: React.FC<ShotProps> = ({ t, len }) => {
  const lift = clamp(t / Math.max(1, len * 0.7));
  return (
    <Frame cam={camV(540, 1000, 0.9)}>
      <Langit id="s17" t={t} fase="fajar" />
      <GunungTsur gelap={0.35 * (1 - lift)} />
      <TandaGua x={830} y={990} />
      <Cahaya id="s17-glow" x={830} y={990} r={280} kuat={0.3 + 0.3 * clamp(t / Math.max(1, len))} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S18: the hero line
const S18: React.FC<ShotProps> = ({ t }) => {
  const pop = backOut(clamp((t - 4) / 9));
  return (
    <Frame cam={camV(540, 1000, 0.9)}>
      <Langit id="s18" t={t} fase="pagi" />
      <GunungTsur />
      <TandaGua x={830} y={990} />
      <rect x={-700} y={-500} width={2500} height={2460} fill="#10182B" opacity={0.32} />
      <g transform={`translate(540 700) scale(${pop})`}>
        <text textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={150} fill="#FFFFFF" stroke="#1A1230" strokeWidth={12} paintOrder="stroke">
          DUA ORANG
        </text>
        <text y={92} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={48} letterSpacing={2} fill="#FFE9A8" stroke="#1A1230" strokeWidth={7} paintOrder="stroke">
          DAN YANG KETIGA ADALAH ALLAH
        </text>
      </g>
      <g transform="translate(540 1005)" opacity={clamp((t - 14) / 10)}>
        {/* source pill: fully opaque, sized to the ink + pads, centred — the line
            is the sahih hadith's, not a verse, and the pill says so */}
        <rect x={-350} y={-23} width={700} height={46} rx={23} fill="#0B0816" />
        <text x={1} y={11} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} letterSpacing={2} fill="#F6EFE3">
          HADIS SAHIH · BUKHARI &amp; MUSLIM
        </text>
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S19: the coda (modern fact, separate)
const Chip: React.FC<{ x: number; y: number; text: string }> = ({ x, y, text }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-36} width={text.length * 21.5 + 44} height={72} rx={36} fill="#0B0816" opacity={0.66} />
    <text x={22} y={13} fontFamily={FONT.ui} fontSize={33} letterSpacing={3} fill="#F6EFE3">
      {text}
    </text>
  </g>
);

const S19: React.FC<ShotProps> = ({ t }) => {
  const draw = easeOut(clamp((t - 8) / 22));
  return (
    <Frame cam={camV(540, 960, 1.0)}>
      <rect x={-700} y={-500} width={2500} height={2460} fill="#0D4258" />
      <rect x={-700} y={1560} width={2500} height={900} fill="#083048" />
      {/* the mountain in profile, slate against the teal */}
      <path
        d="M 40 1560 Q 200 900 480 700 Q 640 615 800 700 Q 1040 830 1060 1560 Z"
        fill="#7E8CA0"
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      {/* the cave, marked near the top — a gold ring around the small dark arch */}
      <circle cx={700} cy={762} r={46} fill="none" stroke="#F2C14E" strokeWidth={5} opacity={draw} />
      <g transform="translate(700 762) scale(0.5)">
        <path d="M -70 42 L -70 -28 Q -70 -96 0 -102 Q 70 -96 70 -28 L 70 42 Q 0 54 -70 42 Z" fill="#1A1428" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
      {/* the height bracket: summit line to base line, drawn on */}
      <g opacity={draw}>
        <line x1={920} y1={640} x2={920} y2={lerp(640, 1560, draw)} stroke="#FFE9A8" strokeWidth={6} />
        <line x1={888} y1={640} x2={952} y2={640} stroke="#FFE9A8" strokeWidth={6} />
        {draw > 0.95 ? <line x1={888} y1={1560} x2={952} y2={1560} stroke="#FFE9A8" strokeWidth={6} /> : null}
        <text x={920} y={572} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={88} fill="#FFE9A8" stroke="#1A1230" strokeWidth={8} paintOrder="stroke">
          750 M
        </text>
      </g>
      <Chip x={56} y={120} text="JABAL TSUR" />
    </Frame>
  );
};

// ---------------------------------------------------------------- S20: closing wide
const S20: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1000, 0.9)}>
    <Langit id="s20" t={t} fase="pagi" />
    <GunungTsur />
    <TandaGua x={830} y={990} />
    <Cahaya id="s20-glow" x={830} y={990} r={300} kuat={0.3} />
    {/* the foreground sand the viewer stands on, and two small townsmen on it */}
    <path d="M -200 1830 Q 540 1760 1280 1820 L 1280 1960 L -200 1960 Z" fill="#D3B478" />
    <Figur x={330} y={1799} s={0.5} baju="#A9805A" pose="berdiri" />
    <Figur x={720} y={1795} s={0.5} baju="#8A6844" pose="berdiri" hadap={-1} />
  </Frame>
);

export const shots = {
  S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20,
};
