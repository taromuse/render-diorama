import React from 'react';
import { FONT, backOut, clamp } from '../../engine';

// Sets and creatures for "Kisah Semut Kecil dan Pasukan Raja" — a Kisah story
// episode in a native 1080x1920 world, told FIRST-PERSON by the ant herself.
// HARD RULES for this episode (see FACTS.md): Nabi Sulaiman is NEVER drawn in
// any form — the army exists only as giant blurred legs in the dust haze, a
// huge shadow, bird silhouettes far overhead and the sound of marching. Jinn
// are never depicted (unseen beings are never drawn in this series). The only
// creatures on screen are ants. The ant below is the user's LOCKED design,
// Bentuk A "Alami" (picked 2026-12-03, opening still approved "lolos" the same
// night): the Semut component and its palette constants are copied
// BYTE-FAITHFULLY from the approved design file src/semut-desain/makhluk.tsx
// (from the INK export to the end of that file) — do not edit that block.

export const INK = '#1D2033';

const BODY = '#8A4B24'; // head + petiole
const THORAX = '#94522A';
const GASTER = '#743C1C';
const HI = '#B06A32'; // top highlight
const LEG_NEAR = INK;
const LEG_FAR = '#241207';

export const Semut: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  // Legs: hip (on the thorax underside) -> knee (femur up) -> foot (tibia down
  // to the ground line y=0). Three per side; the far side is offset, thinner
  // and darker so the six stay countable without doubling the silhouette.
  const nearLegs = [
    'M -64 -52 L -106 -102 L -134 0', // front
    'M -30 -48 L -40 -108 L -36 0', // middle
    'M 6 -52 L 52 -100 L 92 0', // rear
  ];
  const farLegs = [
    'M -54 -54 L -90 -96 L -110 0', // front
    'M -20 -50 L -14 -100 L 6 0', // middle
    'M 16 -54 L 66 -92 L 118 0', // rear
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* contact shadow: one soft pool spanning all six feet */}
      <ellipse cx={-6} cy={5} rx={196} ry={15} fill="#000" opacity={0.22} />

      {/* far legs (behind the body) */}
      {farLegs.map((d, i) => (
        <path key={`f${i}`} d={d} stroke={LEG_FAR} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />
      ))}

      {/* gaster (abdomen): the big rear segment, subtle band shading */}
      <ellipse cx={128} cy={-88} rx={84} ry={60} transform="rotate(-10 128 -88)" fill={GASTER} stroke={INK} strokeWidth={5} />
      <path d="M 88 -138 Q 106 -88 90 -36" stroke="#4A2410" strokeWidth={5} fill="none" opacity={0.45} strokeLinecap="round" />
      <path d="M 126 -144 Q 144 -88 128 -32" stroke="#4A2410" strokeWidth={5} fill="none" opacity={0.4} strokeLinecap="round" />
      <ellipse cx={104} cy={-122} rx={40} ry={16} transform="rotate(-14 104 -122)" fill={HI} opacity={0.45} />

      {/* petiole: the pinched two-node waist between thorax and gaster */}
      <circle cx={56} cy={-76} r={11} fill={BODY} stroke={INK} strokeWidth={4} />
      <circle cx={34} cy={-74} r={12.5} fill={BODY} stroke={INK} strokeWidth={4} />

      {/* thorax (mesosoma): the middle segment all six legs hang from */}
      <ellipse cx={-32} cy={-76} rx={52} ry={34} transform="rotate(-4 -32 -76)" fill={THORAX} stroke={INK} strokeWidth={5} />
      <ellipse cx={-40} cy={-94} rx={26} ry={11} transform="rotate(-8 -40 -94)" fill={HI} opacity={0.4} />

      {/* head: front segment, slightly squarish jaw, no face */}
      <ellipse cx={-116} cy={-84} rx={47} ry={43} transform="rotate(-8 -116 -84)" fill={BODY} stroke={INK} strokeWidth={5} />
      <ellipse cx={-128} cy={-104} rx={20} ry={10} transform="rotate(-16 -128 -104)" fill={HI} opacity={0.4} />
      {/* one small dark eye — a plain oval, no white, no sparkle */}
      <ellipse cx={-122} cy={-90} rx={7} ry={9.5} transform="rotate(-10 -122 -90)" fill={INK} />
      {/* mandibles: two small curved jaws at the front of the head */}
      <path d="M -158 -72 Q -178 -66 -174 -48" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />
      <path d="M -156 -58 Q -172 -48 -164 -34" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />

      {/* antennae: elbowed — a long scape up from the head, then the funiculus
          bending forward, ending in a slight club. Far one thinner/darker. */}
      <path d="M -132 -116 L -84 -168" stroke={LEG_FAR} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M -84 -168 Q -106 -182 -132 -172" stroke={LEG_FAR} strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M -144 -110 L -100 -180" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M -100 -180 Q -128 -196 -158 -184" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />
      <ellipse cx={-163} cy={-182} rx={8.5} ry={5} transform="rotate(-18 -163 -182)" fill={INK} />

      {/* near legs (in front of the body line) */}
      {nearLegs.map((d, i) => (
        <path key={`n${i}`} d={d} stroke={LEG_NEAR} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </g>
  );
};

// ================================================================ episode sets
// Everything below is this episode's own scenery. The valley is drawn in raw
// 1080x1920 frame coordinates (shots add their own camera group on top).

export const SAND = '#E7CD97';
export const SAND_D = '#D3B478';
export const STONE = '#D9B98A';
export const STONE_D = '#BE9C66';
export const GELAP = '#2B2440';
export const EMAS = '#F2C14E';

/** All gradients/filters the valley and interior shots use. Include once per shot. */
export const LembahDefs: React.FC = () => (
  <defs>
    <linearGradient id="ks-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#C4743F" />
      <stop offset="0.55" stopColor="#E8B478" />
      <stop offset="1" stopColor="#F7E3B0" />
    </linearGradient>
    <linearGradient id="ks-sky-cerah" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#D98A4C" />
      <stop offset="0.55" stopColor="#F0BE82" />
      <stop offset="1" stopColor="#FBE9BC" />
    </linearGradient>
    <linearGradient id="ks-ground" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#EDD49E" />
      <stop offset="1" stopColor="#DDBB7E" />
    </linearGradient>
    <radialGradient id="ks-sun" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFE9A8" stopOpacity={0.55} />
      <stop offset="1" stopColor="#FFE9A8" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="ks-shadowfade" gradientUnits="userSpaceOnUse" x1="0" y1="856" x2="0" y2="1250">
      <stop offset="0" stopColor={GELAP} stopOpacity={0} />
      <stop offset="1" stopColor={GELAP} stopOpacity={1} />
    </linearGradient>
    <radialGradient id="ks-vig" cx="0.5" cy="0.46" r="0.85">
      <stop offset="0.62" stopColor="#140A05" stopOpacity={0} />
      <stop offset="1" stopColor="#140A05" stopOpacity={0.3} />
    </radialGradient>
    <radialGradient id="ks-glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFE9A8" stopOpacity={0.85} />
      <stop offset="0.55" stopColor="#FFE9A8" stopOpacity={0.35} />
      <stop offset="1" stopColor="#FFE9A8" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="ks-dalam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#241407" />
      <stop offset="0.6" stopColor="#170D06" />
      <stop offset="1" stopColor="#0E0703" />
    </linearGradient>
    <linearGradient id="ks-shade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#0E0703" stopOpacity={0} />
      <stop offset="0.42" stopColor="#0E0703" stopOpacity={0} />
      <stop offset="1" stopColor="#0E0703" stopOpacity={0.9} />
    </linearGradient>
    <filter id="ks-soft6" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation={6} />
    </filter>
    <filter id="ks-soft8" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation={8} />
    </filter>
    <filter id="ks-soft10" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation={10} />
    </filter>
  </defs>
);

/** The warm morning sky over the ant valley, low sun at the left. */
export const LangitLembah: React.FC<{ cerah?: boolean }> = ({ cerah = false }) => (
  <g>
    <rect x={-400} y={-200} width={1880} height={1500} fill={cerah ? 'url(#ks-sky-cerah)' : 'url(#ks-sky)'} />
    <circle cx={180} cy={380} r={340} fill="url(#ks-sun)" />
  </g>
);

/** The valley floor (its top edge sits at y=860, as in the approved still). */
export const LantaiLembah: React.FC = () => (
  <g>
    <rect x={-400} y={860} width={1880} height={1700} fill="url(#ks-ground)" />
    <ellipse cx={240} cy={1180} rx={190} ry={26} fill={SAND_D} opacity={0.35} />
    <ellipse cx={880} cy={1300} rx={220} ry={30} fill={SAND_D} opacity={0.3} />
    <ellipse cx={480} cy={1700} rx={260} ry={36} fill={SAND_D} opacity={0.28} />
  </g>
);

/** One sand grain at ant scale: a pebble with a contact shadow and a lit cap. */
export const Butir: React.FC<{ cx: number; cy: number; r: number; fill: string; sw?: number; dy?: number }> = ({ cx, cy, r, fill, sw = 4, dy = 0 }) => (
  <g transform={`translate(0 ${dy})`}>
    <ellipse cx={cx} cy={cy + r * 0.82} rx={r * 1.05} ry={r * 0.18} fill="#000" opacity={0.15} />
    <circle cx={cx} cy={cy} r={r} fill={fill} stroke={INK} strokeWidth={sw} />
    <ellipse cx={cx - r * 0.3} cy={cy - r * 0.38} rx={r * 0.42} ry={r * 0.2} transform={`rotate(-18 ${cx - r * 0.3} ${cy - r * 0.38})`} fill="#FFF3D0" opacity={0.35} />
  </g>
);

/** The nest: a crater mound with a dark hole, ringed by dug-out pebbles.
 *  (x, y) is the ground point at the mound's centre — the hole sits just above it,
 *  exactly as in the approved opening still (mound centre 745, ground 1470). */
export const Sarang: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -149 4 Q 0 -88 149 4 Q 75 22 0 20 Q -75 22 -149 4 Z" fill="#E0BE82" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <ellipse cx={0} cy={-22} rx={80} ry={27} fill="#1D1005" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={-18} rx={54} ry={17} fill="#000000" opacity={0.85} />
    <Butir cx={-117} cy={-28} r={13} fill={STONE} sw={3.5} />
    <Butir cx={-81} cy={-52} r={9} fill={STONE_D} sw={3} />
    <Butir cx={93} cy={-44} r={11} fill={STONE} sw={3.5} />
    <Butir cx={121} cy={-18} r={15} fill={STONE_D} sw={3.5} />
    <Butir cx={-45} cy={-64} r={8} fill={STONE} sw={3} />
    <Butir cx={51} cy={-68} r={9} fill={STONE_D} sw={3} />
    <Butir cx={-133} cy={-8} r={10} fill={STONE_D} sw={3} />
    <Butir cx={135} cy={0} r={9} fill={STONE} sw={3} />
  </g>
);

/** A giant leg of the unseen army, blurred by dust haze: a column and a foot,
 *  no body, no person — exactly the approved still's treatment. `lift` 0..1
 *  raises the foot for a mid-step leg; the ground point is (x, y). */
export const KakiRaksasa: React.FC<{ x: number; y: number; s?: number; op?: number; lift?: number }> = ({ x, y, s = 1, op = 0.55, lift = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#ks-soft8)" fill="#4A3644" opacity={op}>
    <path d={`M -86 -640 L 86 -640 L 72 ${-90 - lift * 150} Q 78 ${-52 - lift * 150} 34 ${-44 - lift * 150} L -92 ${-44 - lift * 150} Q -130 ${-52 - lift * 150} -122 ${-96 - lift * 150} Z`} />
    <ellipse cx={-4} cy={-34 - lift * 150} rx={188} ry={38} transform={`rotate(${-lift * 6} -4 ${-34 - lift * 150})`} opacity={1 - lift * 0.35} />
  </g>
);

/** The army's shadow fallen across the floor and over the nest, as approved.
 *  `geser` slides the whole shadow (its front edge creeps as the army nears). */
export const BayanganPasukan: React.FC<{ geser?: number; op?: number }> = ({ geser = 0, op = 0.48 }) => (
  <g transform={`translate(0 ${geser})`}>
    <path
      d="M -50 856 L 1130 856 L 1130 1540 Q 930 1505 745 1475 Q 520 1435 400 1330 Q 180 1175 -50 1090 Z"
      fill="url(#ks-shadowfade)"
      opacity={op}
      filter="url(#ks-soft10)"
    />
    <g filter="url(#ks-soft8)" fill={GELAP} opacity={0.32}>
      <ellipse cx={300} cy={1295} rx={120} ry={22} transform="rotate(18 300 1295)" />
      <ellipse cx={560} cy={1395} rx={130} ry={24} transform="rotate(12 560 1395)" />
      <ellipse cx={890} cy={1495} rx={125} ry={23} transform="rotate(8 890 1495)" />
    </g>
  </g>
);

/** A distant bird of the army's birds (QS 27:17), a small dark gull-mark. */
export const BurungJauh: React.FC<{ x: number; y: number; s?: number; op?: number }> = ({ x, y, s = 1, op = 0.75 }) => (
  <path
    d="M -30 4 Q -15 -13 0 -1 Q 15 -13 30 4"
    transform={`translate(${x} ${y}) scale(${s})`}
    stroke="#3A2A3E"
    strokeWidth={5.5}
    fill="none"
    strokeLinecap="round"
    opacity={op}
  />
);

/** A soft warm glow (the sakinah light of the prayer beats), radial and gentle. */
export const CahayaHangat: React.FC<{ x: number; y: number; r: number; kuat?: number }> = ({ x, y, r, kuat = 0.5 }) => (
  <circle cx={x} cy={y} r={r} fill="url(#ks-glow)" opacity={kuat} />
);

/** 8-point star (khatam geometry), as in the series' approved Zamrud E3 title. */
export const star8 = (cx: number, cy: number, R: number): string => {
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

/** The series' Zamrud E3 title with this episode's lines: white first line with
 *  a dark outline; the key line white on a deep emerald pill with the gold
 *  khatam lattice at 14% fading behind the text and a gold divider flourish
 *  under the pill. No crescent logo. Geometry follows the locked gua-tsur
 *  title; only the words change. */
export const JudulZamrud: React.FC<{ t: number }> = ({ t }) => {
  const stars: React.ReactNode[] = [];
  for (let row = 0; row < 2; row++) {
    const cy = row === 0 ? 578 : 650;
    const x0 = row === 0 ? 178 : 214;
    for (let x = x0; x <= 950; x += 72) {
      stars.push(<path key={`${row}-${x}`} d={star8(x, cy, 30)} />);
    }
  }
  const lt = t - 4;
  const popLine = backOut(clamp(lt / 10));
  const keyLt = t - 13;
  const popKey = backOut(clamp(keyLt / 10));
  return (
    <g>
      {lt > 0 && (
        <text
          x={540} y={452} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={88}
          fill="#FFFFFF" stroke="#1A1230" strokeWidth={9} paintOrder="stroke"
          opacity={Math.min(1, lt / 5)}
          transform={`translate(540 452) scale(${popLine}) translate(-540 -452)`}
        >
          KISAH SEMUT KECIL
        </text>
      )}
      {keyLt > 0 && (
        <g opacity={Math.min(1, keyLt / 5)} transform={`translate(540 614) scale(${popKey}) translate(-540 -614)`}>
          <defs>
            <clipPath id="ks-gpill">
              <rect x={90} y={542} width={900} height={144} rx={72} />
            </clipPath>
            <radialGradient id="ks-gfade" gradientUnits="userSpaceOnUse" cx={540} cy={614} r={480}>
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.08} />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.35} />
              <stop offset="75%" stopColor="#FFFFFF" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={1} />
            </radialGradient>
            <mask id="ks-gmask" maskUnits="userSpaceOnUse" x={90} y={542} width={900} height={144}>
              <rect x={90} y={542} width={900} height={144} fill="url(#ks-gfade)" />
            </mask>
          </defs>
          <rect x={90} y={542} width={900} height={144} rx={72} fill={TITLE_EMERALD} />
          <g clipPath="url(#ks-gpill)" mask="url(#ks-gmask)" fill={TITLE_GOLD} fillOpacity={0.14}>
            {stars}
          </g>
          <text x={540} y={640} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={74} fill="#FFFFFF">
            DAN PASUKAN RAJA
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

/** The approved opening still's hook pill, rebuilt as SVG text for the episode:
 *  the same three lines in a dark pill in the upper area, the last line gold.
 *  `o` is the pill's opacity (the shot fades it in and out). */
export const PilHook: React.FC<{ o: number }> = ({ o }) => (
  <g opacity={o}>
    <rect x={64} y={92} width={952} height={294} rx={30} fill="#100C0A" opacity={0.82} />
    <rect x={64} y={92} width={952} height={294} rx={30} fill="none" stroke="#FFDCAA" strokeOpacity={0.25} strokeWidth={2} />
    <text x={540} y={176} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={56} fill="#FFF7E8">
      Sepuluh langkah lagi dan
    </text>
    <text x={540} y={252} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={56} fill="#FFF7E8">
      sarang kami rata dengan tanah.
    </text>
    <text x={540} y={340} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={56} fill="#FFC46B">
      Aku cuma seekor semut.
    </text>
  </g>
);

/** The nest interior: dark walls, the entrance hole up at the left with its
 *  shaft of daylight. `cahaya` 0..1 sets how wide/bright the shaft burns. */
export const DalamSarang: React.FC<{ cahaya: number; kedip?: number }> = ({ cahaya, kedip = 0 }) => {
  const w = 130 + cahaya * 190;
  const o = (0.16 + cahaya * 0.4) * (1 - kedip * 0.45);
  return (
    <g>
      <rect x={-400} y={-200} width={1880} height={2320} fill="url(#ks-dalam)" />
      {/* earthen ceiling with root hairs and embedded pebbles */}
      <path d="M -400 620 Q 300 470 900 560 Q 1300 610 1480 540 L 1480 -200 L -400 -200 Z" fill="#2E1B0D" />
      <path d="M -400 620 Q 300 470 900 560 Q 1300 610 1480 540" stroke={INK} strokeWidth={5} fill="none" opacity={0.7} />
      <circle cx={240} cy={430} r={16} fill="#3D2412" stroke={INK} strokeWidth={3} />
      <circle cx={760} cy={390} r={11} fill="#3D2412" stroke={INK} strokeWidth={3} />
      <circle cx={1120} cy={450} r={19} fill="#3D2412" stroke={INK} strokeWidth={3} />
      {/* the floor the colony stands on */}
      <path d="M -400 1560 Q 400 1500 1480 1540 L 1480 2120 L -400 2120 Z" fill="#20130A" />
      <path d="M -400 1560 Q 400 1500 1480 1540" stroke={INK} strokeWidth={5} fill="none" opacity={0.6} />
      {/* the entrance: a bright hole in the ceiling at the upper left */}
      <ellipse cx={215} cy={520} rx={86} ry={30} fill="#FFE9A8" opacity={0.95} />
      <ellipse cx={215} cy={520} rx={86} ry={30} fill="none" stroke="#FFF6D8" strokeWidth={4} opacity={0.8} />
      {/* its shaft of daylight falling to the floor */}
      <path d={`M 150 540 L 280 540 L ${215 + w} 1545 L ${215 - w * 0.55} 1545 Z`} fill="#FFE9A8" opacity={o} />
      <ellipse cx={215} cy={1548} rx={w * 0.95} ry={20} fill="#FFE9A8" opacity={o * 0.8} />
    </g>
  );
};

/** A big leaf for the science coda, held high: blade, centre vein, stem. */
export const DaunLebar: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 0 0 Q -215 -60 -235 -235 Q -120 -300 30 -265 Q 185 -225 165 -60 Q 120 25 0 0 Z" fill="#4E9A3D" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 0 -8 Q -40 -130 -95 -245" stroke="#2F6B24" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M -30 -90 Q -90 -105 -140 -92 M -18 -160 Q -70 -185 -118 -182 M -42 -120 Q 10 -140 55 -128" stroke="#2F6B24" strokeWidth={4} fill="none" opacity={0.7} strokeLinecap="round" />
    <path d="M 0 0 Q 6 45 -4 78" stroke="#7A4B24" strokeWidth={9} fill="none" strokeLinecap="round" />
  </g>
);

/** The locked ant, optionally mirrored (the component itself faces -x;
 *  hadap -1 flips it to face +x without touching the locked drawing). */
export const SemutHadap: React.FC<{ x: number; y: number; s?: number; hadap?: 1 | -1 }> = ({ x, y, s = 1, hadap = 1 }) =>
  hadap === 1 ? (
    <Semut x={x} y={y} s={s} />
  ) : (
    <g transform={`translate(${2 * x} 0) scale(-1 1)`}>
      <Semut x={x} y={y} s={s} />
    </g>
  );
