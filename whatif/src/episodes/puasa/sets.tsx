import React from 'react';
import { SCH, S3 } from '../../engine';

/**
 * The vertical (1080x1920) sets for puasa, built in the episode folder like
 * tembus-dinding's: the dining room (pre-dawn for sahur, warm dusk for
 * maghrib), the house at dawn for the title, the street through the day, the
 * warteg stall at noon, and the blueprint schematic ground. Floors sit around
 * y 1500-1560, like the rest of the vertical sets.
 */

const wood = '#6B4A33';
const woodDark = '#4A3122';
const woodLight = '#8A6242';

/** Steam wisps rising from a point, looping on the shot clock. */
export const Steam: React.FC<{ x: number; y: number; t: number; n?: number; s?: number }> = ({ x, y, t, n = 3, s = 1 }) => (
  <g fill="none" stroke="#FFFFFF" strokeLinecap="round" opacity={0.5}>
    {Array.from({ length: n }).map((_, i) => {
      const ph = (t * 0.02 + i / n) % 1;
      const yy = y - ph * 90 * s;
      const xx = x + (i - (n - 1) / 2) * 26 * s + Math.sin(ph * 5 + i * 2) * 10 * s;
      return <path key={i} d={`M ${xx} ${yy} q ${8 * s} ${-16 * s} 0 ${-34 * s} q ${-8 * s} ${-16 * s} 0 ${-30 * s}`} strokeWidth={6 * s} opacity={0.65 * (1 - ph)} />;
    })}
  </g>
);

/**
 * The family dining room. `mode` picks the hour: 'sahur' (deep blue window,
 * one warm pendant) or 'maghrib' (orange dusk window, the room gone warm).
 * The table's front panel runs to the floor, so seated figures are drawn
 * behind it and read as sitting at the table.
 */
export const DiningRoomV: React.FC<{ t: number; id: string; mode: 'sahur' | 'maghrib' }> = ({ t, id, mode }) => {
  const sahur = mode === 'sahur';
  const skyA = sahur ? '#0B1533' : '#3A2350';
  const skyB = sahur ? '#1D3260' : '#C65F2E';
  const skyC = sahur ? '#2E4A7A' : '#F2A65A';
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-win`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyA} />
          <stop offset="0.62" stopColor={skyB} />
          <stop offset="1" stopColor={skyC} />
        </linearGradient>
        <radialGradient id={`${id}-pool`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFC978" stopOpacity={sahur ? 0.34 : 0.26} />
          <stop offset="1" stopColor="#FFC978" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-700} y={-500} width={2500} height={2060} fill={sahur ? '#2A2438' : '#3A2A33'} />
      <rect x={-700} y={1560} width={2500} height={900} fill={S3.floor} />
      {[-420, -60, 300, 660, 1020].map((x) => (
        <line key={x} x1={x} y1={1560} x2={x - 160} y2={2460} stroke="#241A20" strokeWidth={5} opacity={0.6} />
      ))}
      {/* window, back-left: the hour outside */}
      <g>
        <rect x={70} y={300} width={330} height={520} rx={10} fill={`url(#${id}-win)`} />
        {sahur ? (
          <g fill="#DCE8FF">
            {[[140, 380], [300, 350], [210, 470], [340, 560], [120, 620]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={3.4} opacity={0.85} />
            ))}
            <circle cx={320} cy={400} r={26} fill="#E9EEFB" />
            <circle cx={310} cy={392} r={22} fill={skyA} opacity={0.55} />
          </g>
        ) : (
          <circle cx={235} cy={720} r={58} fill="#FFD9A0" opacity={0.95} />
        )}
        <rect x={70} y={300} width={330} height={520} rx={10} fill="none" stroke={woodDark} strokeWidth={16} />
        <line x1={235} y1={300} x2={235} y2={820} stroke={woodDark} strokeWidth={10} />
        <line x1={70} y1={560} x2={400} y2={560} stroke={woodDark} strokeWidth={10} />
        <rect x={52} y={820} width={366} height={18} rx={6} fill={wood} />
      </g>
      {/* a small wall clock and a framed picture, back-right */}
      <g transform="translate(880 430)">
        <circle r={64} fill="#EFE6D2" stroke={woodDark} strokeWidth={10} />
        <line x1={0} y1={0} x2={sahur ? 24 : 0} y2={sahur ? 24 : 34} stroke="#3A3230" strokeWidth={8} strokeLinecap="round" />
        <line x1={0} y1={0} x2={0} y2={sahur ? 36 : -36} stroke="#3A3230" strokeWidth={8} strokeLinecap="round" />
        <circle r={7} fill="#B3402A" />
      </g>
      {/* pendant lamp over the table */}
      <g>
        <line x1={540} y1={-500} x2={540} y2={210} stroke="#171019" strokeWidth={8} />
        <path d="M 430 300 L 650 300 L 592 208 L 488 208 Z" fill={sahur ? '#31456B' : '#5B3A2E'} stroke="#171019" strokeWidth={5} />
        <circle cx={540} cy={308} r={17} fill="#FFE1A3" />
        <ellipse cx={540} cy={1120} rx={560} ry={330} fill={`url(#${id}-pool)`} />
      </g>
      {/* sideboard with the day's things, far right */}
      <g>
        <ellipse cx={1070} cy={1565} rx={132} ry={10} fill="#000000" opacity={0.2} />
        <rect x={950} y={1180} width={240} height={26} rx={6} fill={woodLight} />
        <rect x={966} y={1206} width={20} height={354} fill={woodDark} />
        <rect x={1154} y={1206} width={20} height={354} fill={woodDark} />
        <rect x={986} y={1080} width={52} height={100} rx={8} fill="#7A4A8C" />
        <rect x={1050} y={1106} width={86} height={74} rx={8} fill="#31597F" />
        <circle cx={1093} cy={1106} r={12} fill="#22303E" />
      </g>
      {/* the table: top slab here; the front panel is drawn by TableFrontV
          AFTER the seated figures, so their legs sit behind it. The table's
          own legs run to the floor (1560) with contact shadows — in the
          seated shots the panel covers them, but in S1 (no panel) they are
          what grounds the slab instead of leaving it floating. */}
      <ellipse cx={209} cy={1565} rx={46} ry={9} fill="#000000" opacity={0.25} />
      <ellipse cx={871} cy={1565} rx={46} ry={9} fill="#000000" opacity={0.25} />
      <rect x={196} y={1270} width={26} height={290} fill={woodDark} />
      <rect x={858} y={1270} width={26} height={290} fill={woodDark} />
      <TableTopBand />
    </g>
  );
};

/** The dining table's top, drawn as a visible SURFACE, not a thin edge: a lighter
 *  wood plane (1218-1264) with two plank seams, over a darker front edge (1264-1276)
 *  that meets the front panel. ROUND 9 — the old slab was a 34-unit edge band whose
 *  top line sat at 1236, so the plates (centred 1248, back rims at 1222) and the
 *  glasses (bases at 1236) printed against the seated figures' bellies with no
 *  surface under them and read as stuck ON the bodies ("gelas melayang"). Now the
 *  whole band 1218-1276 is tabletop: every plate disc (1222-1274) and every glass
 *  base (1236) lands inside it. DiningRoomV draws it behind the figures (S1, where
 *  he stands beside the table); TableFrontV draws the same band AFTER the seated
 *  figures, so in S3/S18/S20 its top edge cuts across their bellies at table
 *  height — the way a real table occludes people sitting at it — and the food,
 *  drawn after that again, visibly sits on the surface in front of them. */
export const TableTopBand: React.FC = () => (
  <g>
    <rect x={150} y={1218} width={780} height={46} fill={woodLight} />
    {[1233, 1249].map((y) => (
      <line key={y} x1={158} y1={y} x2={922} y2={y} stroke={wood} strokeWidth={3} opacity={0.35} />
    ))}
    <rect x={150} y={1264} width={780} height={12} fill={wood} />
  </g>
);

/** The dining table's front panel, drawn over seated figures' legs. A soft
 *  shadow pools on the floor under the panel and a darker contact strip runs
 *  along its bottom edge, so the solid block reads as standing on the floor
 *  instead of hanging over the floorboards. */
export const TableFrontV: React.FC = () => (
  <g>
    <ellipse cx={540} cy={1568} rx={400} ry={14} fill="#000000" opacity={0.3} />
    {/* ROUND 9: the tabletop surface band first (see TableTopBand) — drawn over the
        seated figures' bellies, under the food — then the front panel as before. */}
    <TableTopBand />
    <rect x={168} y={1276} width={744} height={284} fill={wood} />
    <rect x={168} y={1276} width={744} height={284} fill="none" stroke={woodDark} strokeWidth={6} />
    {[300, 500, 700].map((x) => (
      <line key={x} x1={x} y1={1290} x2={x} y2={1546} stroke={woodDark} strokeWidth={4} opacity={0.45} />
    ))}
    <rect x={168} y={1546} width={744} height={14} fill={woodDark} opacity={0.35} />
  </g>
);

/** What's on the dining table: plates, glasses, the kurma plate at maghrib.
 *  The glasses and pitcher stand with their bases on the tabletop line
 *  (1236). The plates LIE on the slab: their centres sit at 1248, inside the
 *  slab's band (1236-1276), so the whole disc rests on the table's top face
 *  with its front rim at the slab's front edge, and a soft contact shadow
 *  spills just under each rim. (They used to be centred at 1224, above the
 *  tabletop line, with no shadow — the discs hung in mid-air in front of the
 *  seated figures' bellies.) */
/** Rice + a fried egg on one of the dining plates (local coords, plate centre at
 *  the origin). ROUND 9 — the rice used to be a pure-white ellipse on the white
 *  plate: invisible ("nasi gk keliatan"). The mound is now a warm off-white with a
 *  shaded underside and a soft rim, so it reads as a pile of rice at phone size. */
const RiceEggOnPlate: React.FC<{ eggSide?: 1 | -1 }> = ({ eggSide = 1 }) => (
  <g>
    <ellipse cx={-14 * eggSide} cy={-3} rx={54} ry={16} fill="#D9C9A3" opacity={0.55} />
    <ellipse cx={-14 * eggSide} cy={-6} rx={54} ry={16} fill="#F1E6CC" />
    <ellipse cx={-26 * eggSide} cy={-10} rx={30} ry={9} fill="#F8F1DC" />
    <g transform={`translate(${40 * eggSide} -2)`}>
      <ellipse rx={27} ry={12} fill="#FFFFFF" stroke="#E4DCC8" strokeWidth={2.5} />
      <circle r={8.5} fill="#F2A03C" />
      <circle cx={-2.5} cy={-2.5} r={3} fill="#FFC978" />
    </g>
  </g>
);

export const TableFood: React.FC<{ t: number; mode: 'sahur' | 'maghrib' }> = ({ t, mode }) => (
  <g>
    {/* a glass pitcher and glasses — ROUND 9: a soft contact shadow under each base
        (bases on the tabletop line 1236, on the visible surface), so they stand on
        the table instead of floating over whatever is behind them */}
    <ellipse cx={838} cy={1241} rx={42} ry={7} fill="#20130B" opacity={0.18} />
    <g transform="translate(838 1158)">
      <path d="M -34 0 L 34 0 L 26 78 L -26 78 Z" fill="#BFE0EA" opacity={0.5} stroke="#E8F4F8" strokeWidth={4} />
      <path d="M -30 26 L 30 26 L 26 78 L -26 78 Z" fill="#7FC4DE" opacity={0.65} />
      <path d="M 34 8 q 26 10 6 34" fill="none" stroke="#E8F4F8" strokeWidth={6} />
    </g>
    {[352, 560].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={1241} rx={30} ry={6} fill="#20130B" opacity={0.18} />
        <g transform={`translate(${x} 1184)`}>
          <path d="M -24 0 L 24 0 L 19 52 L -19 52 Z" fill="#BFE0EA" opacity={0.45} stroke="#E8F4F8" strokeWidth={3.5} />
          <path d="M -21 16 L 21 16 L 19 52 L -19 52 Z" fill="#7FC4DE" opacity={0.6} />
        </g>
      </g>
    ))}
    {mode === 'sahur' ? (
      <g>
        <g transform="translate(430 1248)">
          <ellipse cy={20} rx={114} ry={10} fill="#20130B" opacity={0.25} />
          <ellipse rx={104} ry={26} fill="#E9E2D2" />
          <ellipse rx={78} ry={19} fill="#FBF7EA" />
          <RiceEggOnPlate />
        </g>
        <g transform="translate(648 1248)">
          <ellipse cy={20} rx={102} ry={10} fill="#20130B" opacity={0.25} />
          <ellipse rx={92} ry={23} fill="#E9E2D2" />
          <ellipse rx={66} ry={16} fill="#FBF7EA" />
          <RiceEggOnPlate eggSide={-1} />
        </g>
        <Steam x={430} y={1192} t={t} n={2} s={0.8} />
      </g>
    ) : (
      <g>
        {/* the kurma plate, centre-front of the lead seat */}
        <g transform="translate(430 1248)">
          <ellipse cy={20} rx={106} ry={10} fill="#20130B" opacity={0.25} />          <ellipse rx={96} ry={25} fill="#E9E2D2" />
          <ellipse rx={72} ry={18} fill="#FBF7EA" />
          {([[-38, -4], [-12, -10], [16, -8], [38, -2], [-24, 4], [4, 2], [28, 6]] as [number, number][]).map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${i * 37 - 60})`}>
              <ellipse rx={17} ry={10} fill="#7A4A26" />
              <ellipse cx={-4} cy={-3} rx={7} ry={3.4} fill="#A9743F" />
            </g>
          ))}
        </g>
        <g transform="translate(660 1248)">
          <ellipse cy={20} rx={98} ry={10} fill="#20130B" opacity={0.25} />
          <ellipse rx={88} ry={22} fill="#E9E2D2" />
          <ellipse rx={62} ry={15} fill="#FBF7EA" />
          {/* ROUND 9: same invisible-white fix as the sahur plates — a warm rice mound */}
          <ellipse cx={0} cy={-2} rx={44} ry={13} fill="#D9C9A3" opacity={0.55} />
          <ellipse cx={0} cy={-5} rx={44} ry={13} fill="#F1E6CC" />
          <ellipse cx={-10} cy={-8} rx={24} ry={7} fill="#F8F1DC" />
        </g>
      </g>
    )}
  </g>
);

/** The house front at dawn, for the title card: the sky just starting to lighten. */
export const DawnHouseV: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-dawn`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#141B3D" />
        <stop offset="0.5" stopColor="#4A3560" />
        <stop offset="0.78" stopColor="#C96A45" />
        <stop offset="1" stopColor="#F2A65A" />
      </linearGradient>
      <radialGradient id={`${id}-sun`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFE9B8" stopOpacity={0.9} />
        <stop offset="1" stopColor="#FFE9B8" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={-700} y={-500} width={2500} height={2060} fill={`url(#${id}-dawn)`} />
    <g fill="#E8EEFF">
      {Array.from({ length: 26 }).map((_, i) => (
        <circle key={i} cx={-420 + ((i * 173) % 1900)} cy={-380 + ((i * 97) % 620)} r={2.6} opacity={0.75 - ((i * 97) % 620) / 1100} />
      ))}
    </g>
    <ellipse cx={540} cy={1246} rx={620} ry={210} fill={`url(#${id}-sun)`} />
    <circle cx={540} cy={1252} r={86} fill="#FFE9B8" />
    {/* far rooftops */}
    <g fill="#241B38">
      <path d="M -700 1250 L -700 1080 L -560 990 L -420 1080 L -420 1250 Z" />
      <path d="M 700 1250 L 700 1060 L 860 960 L 1020 1060 L 1020 1250 Z" />
      <path d="M 1080 1250 L 1080 1120 L 1220 1030 L 1360 1120 L 1360 1250 Z" />
    </g>
    {/* the house */}
    <g>
      <rect x={190} y={1010} width={700} height={430} fill="#3A2C44" />
      <path d="M 130 1020 L 540 800 L 950 1020 L 890 1020 L 540 852 L 190 1020 Z" fill="#241A30" />
      <rect x={300} y={1120} width={150} height={150} rx={6} fill="#FFD9A0" stroke="#1D1428" strokeWidth={8} />
      <line x1={375} y1={1120} x2={375} y2={1270} stroke="#1D1428" strokeWidth={6} />
      <rect x={640} y={1120} width={150} height={150} rx={6} fill="#FFD9A0" stroke="#1D1428" strokeWidth={8} opacity={0.9} />
      <line x1={715} y1={1120} x2={715} y2={1270} stroke="#1D1428" strokeWidth={6} />
      <rect x={492} y={1150} width={96} height={290} rx={8} fill="#241A30" />
      <circle cx={566} cy={1300} r={7} fill="#C8A165" />
      {/* porch lamp */}
      <circle cx={540} cy={1096} r={12} fill="#FFE1A3" />
    </g>
    <rect x={-700} y={1440} width={2500} height={1020} fill="#191226" />
    <path d="M 470 1920 L 516 1440 L 564 1440 L 610 1920 Z" fill="#2A1F3D" />
    {/* two palms against the dawn */}
    <g stroke="#160F24" strokeWidth={13} strokeLinecap="round" fill="none">
      <path d="M 60 1500 q -6 -190 34 -330" />
      <path d="M 1010 1520 q 10 -180 -22 -320" />
    </g>
    <g stroke="#160F24" strokeWidth={10} strokeLinecap="round" fill="none">
      {[-52, -18, 18, 52].map((a) => (
        <path key={a} d={`M 94 1170 q ${a} -64 ${a * 2.1} -34`} />
      ))}
      {[-48, -14, 22, 50].map((a) => (
        <path key={a} d={`M 988 1200 q ${a} -60 ${a * 2.1} -30`} />
      ))}
    </g>
  </g>
);

/** The street through the day: sun height and warmth change with `phase`. */
export const StreetV: React.FC<{ t: number; id: string; phase: 'pagi' | 'siang' | 'sore' }> = ({ t, id, phase }) => {
  const sky =
    phase === 'pagi'
      ? (['#7FA8C9', '#C9D9E4', '#F6D9A8'] as const)
      : phase === 'siang'
        ? (['#5E9BD6', '#9CC8EA', '#D9EDF8'] as const)
        : (['#4A3A63', '#B85C38', '#F2A65A'] as const);
  const sunX = phase === 'pagi' ? 210 : phase === 'siang' ? 540 : 880;
  const sunY = phase === 'pagi' ? 700 : phase === 'siang' ? 300 : 760;
  const sunR = phase === 'siang' ? 74 : 92;
  const houseFill = phase === 'sore' ? '#4A3040' : '#6E5A78';
  const roofFill = phase === 'sore' ? '#33222E' : '#4A3A55';
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-st`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="0.6" stopColor={sky[1]} />
          <stop offset="1" stopColor={sky[2]} />
        </linearGradient>
        <radialGradient id={`${id}-stg`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE9B8" stopOpacity={phase === 'siang' ? 0.55 : 0.8} />
          <stop offset="1" stopColor="#FFE9B8" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-700} y={-500} width={2500} height={2060} fill={`url(#${id}-st)`} />
      <ellipse cx={sunX} cy={sunY} rx={340} ry={340} fill={`url(#${id}-stg)`} />
      <circle cx={sunX} cy={sunY} r={sunR} fill="#FFE9B8" />
      {phase !== 'sore' &&
        [[330, 260], [760, 190], [140, 430]].map(([x, y], i) => (
          <g key={i} fill="#FFFFFF" opacity={0.75}>
            <ellipse cx={x} cy={y} rx={86} ry={26} />
            <ellipse cx={x + 52} cy={y + 6} rx={60} ry={20} />
          </g>
        ))}
      {/* houses along the street */}
      <g>
        <rect x={-260} y={1020} width={330} height={420} fill={houseFill} />
        <path d="M -280 1030 L -95 920 L 90 1030 Z" fill={roofFill} />
        <rect x={-190} y={1130} width={90} height={100} fill={phase === 'pagi' ? '#FFD9A0' : '#2E2438'} opacity={phase === 'pagi' ? 1 : 0.8} />
        <rect x={800} y={980} width={360} height={460} fill={houseFill} />
        <path d="M 780 990 L 980 870 L 1180 990 Z" fill={roofFill} />
        <rect x={880} y={1090} width={100} height={110} fill={phase === 'sore' ? '#FFD9A0' : '#2E2438'} opacity={0.9} />
        <rect x={1010} y={1090} width={80} height={350} fill={roofFill} />
      </g>
      {/* a frangipani tree, left */}
      <g>
        <path d="M 130 1500 q -14 -240 26 -420" stroke="#4A3527" strokeWidth={30} fill="none" strokeLinecap="round" />
        <g fill={phase === 'sore' ? '#3E4A2E' : '#4E6B35'}>
          <ellipse cx={90} cy={1020} rx={120} ry={70} />
          <ellipse cx={210} cy={980} rx={110} ry={64} />
          <ellipse cx={150} cy={1080} rx={100} ry={54} />
        </g>
        <g fill="#F2E3B8">
          {[[70, 990], [180, 950], [230, 1010], [120, 1050]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={9} />
          ))}
        </g>
      </g>
      {/* the road */}
      <rect x={-700} y={1440} width={2500} height={120} fill={phase === 'sore' ? '#3A2C33' : '#5A5A66'} />
      <rect x={-700} y={1560} width={2500} height={900} fill={phase === 'sore' ? '#2E222B' : '#494650'} />
      {[-500, -100, 300, 700, 1100].map((x) => (
        <rect key={x} x={x} y={1492} width={170} height={15} rx={7} fill="#E8E2CE" opacity={0.5} />
      ))}
    </g>
  );
};

/** The warteg at noon: a counter with a glass case of food, bright from the open side. */
export const WartegV: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-wt`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8FC3E8" />
        <stop offset="1" stopColor="#D9EDF8" />
      </linearGradient>
    </defs>
    <rect x={-700} y={-500} width={2500} height={1150} fill={`url(#${id}-wt)`} />
    <rect x={-700} y={650} width={2500} height={910} fill="#7A6A58" />
    <rect x={-700} y={1560} width={2500} height={900} fill="#5C4C3C" />
    {/* the stall body */}
    <rect x={60} y={700} width={960} height={860} fill="#8A4A3A" />
    <rect x={60} y={700} width={960} height={60} fill="#6E382B" />
    {/* canopy */}
    <path d="M 10 700 L 1070 700 L 990 590 L 90 590 Z" fill="#2E6E5E" />
    <path d="M 10 700 L 1070 700 L 1040 656 L 40 656 Z" fill="#F2E3B8" opacity={0.85} />
    {/* menu board: blank marks, no lettering */}
    <g transform="translate(770 830)">
      <rect x={-150} y={-58} width={300} height={116} rx={10} fill="#22303E" />
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x={-128} y={-36 + r * 36} width={120 + (r % 2) * 40} height={13} rx={6} fill="#E8E2CE" opacity={0.75} />
          <rect x={96} y={-36 + r * 36} width={34} height={13} rx={6} fill="#F2B33D" opacity={0.9} />
        </g>
      ))}
    </g>
    {/* hanging lamp */}
    <line x1={300} y1={640} x2={300} y2={760} stroke="#2A2018" strokeWidth={6} />
    <path d="M 246 830 L 354 830 L 322 758 L 278 758 Z" fill="#31597F" />
    <circle cx={300} cy={836} r={11} fill="#FFE1A3" />
    {/* the glass display case on the counter */}
    <g>
      <rect x={110} y={1010} width={620} height={230} rx={10} fill="#CFE8EF" opacity={0.35} stroke="#EAF6FA" strokeWidth={6} />
      {/* trays of food inside */}
      {([
        ['#8A4A26', 170],
        ['#B3402A', 320],
        ['#D9A03C', 470],
        ['#5E7A35', 610],
      ] as [string, number][]).map(([c, x], i) => (
        <g key={i}>
          <rect x={x - 62} y={1150} width={124} height={66} rx={8} fill="#3E4A52" />
          <ellipse cx={x} cy={1152} rx={56} ry={17} fill={c} />
          <ellipse cx={x - 14} cy={1146} rx={22} ry={8} fill={c} opacity={0.8} />
        </g>
      ))}
      <rect x={110} y={1010} width={620} height={230} rx={10} fill="none" stroke="#EAF6FA" strokeWidth={6} />
      {/* ROUND 9 — no centre post: the old divider at x 420 ran down exactly where Utama
          stands in S8/S9b, so its segments above his peci and below his chin lined up
          through his neck/shoulder and read as piercing his head ("kepala nembus"). The
          case reads fine on its border frame alone, and with no post anywhere, no case
          element can ever align with a character again. */}
      <Steam x={330} y={990} t={t} n={3} s={0.9} />
      <Steam x={560} y={990} t={t + 9} n={2} s={0.8} />
    </g>
    {/* the counter */}
    <rect x={80} y={1240} width={920} height={30} rx={8} fill={woodLight} />
    <rect x={96} y={1270} width={888} height={290} fill={wood} />
    <rect x={96} y={1270} width={888} height={290} fill="none" stroke={woodDark} strokeWidth={6} />
    {/* stacked plates + a sambal bowl on the counter's near ledge */}
    <g transform="translate(880 1224)">
      <ellipse rx={58} ry={15} fill="#E9E2D2" />
      <ellipse cy={-13} rx={52} ry={13} fill="#FBF7EA" />
      <ellipse cy={-26} rx={46} ry={12} fill="#E9E2D2" />
    </g>
    <g transform="translate(180 1228)">
      <path d="M -40 0 A 40 16 0 0 0 40 0 Z" fill="#B3402A" />
      <ellipse rx={40} ry={11} fill="#C94F33" />
    </g>
    {/* plastic stools in front: legs run all the way to the floor line (1560),
        with a contact shadow pooling under each — they used to stop at 1500
        and hang in mid-air against the counter front */}
    {[240, 830].map((x) => (
      <g key={x} transform={`translate(${x} 1500)`}>
        <ellipse cx={0} cy={63} rx={66} ry={10} fill="#000000" opacity={0.22} />
        <rect x={-52} y={-64} width={104} height={20} rx={8} fill="#31597F" />
        <rect x={-40} y={-44} width={14} height={104} fill="#22303E" />
        <rect x={26} y={-44} width={14} height={104} fill="#22303E" />
      </g>
    ))}
  </g>
);

/** The blueprint ground for the inside-body schematics (episode-local copy, like tembus-dinding's). */
export const SchematicV: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <rect x={-700} y={-500} width={2500} height={2500} fill={SCH.ground} />
    {Array.from({ length: 26 }).map((_, i) => (
      <line key={`v${i}`} x1={-660 + i * 80} y1={-500} x2={-660 + i * 80} y2={2000} stroke={SCH.grid} strokeWidth={2} />
    ))}
    {Array.from({ length: 32 }).map((_, i) => (
      <line key={`h${i}`} x1={-700} y1={-460 + i * 80} x2={1800} y2={-460 + i * 80} stroke={SCH.grid} strokeWidth={2} />
    ))}
    <rect x={-700} y={-500} width={2500} height={2500} fill="none" stroke={SCH.dim} strokeWidth={3} opacity={0.25} />
  </g>
);
