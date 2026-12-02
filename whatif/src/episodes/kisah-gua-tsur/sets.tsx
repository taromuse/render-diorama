import React from 'react';
import { clamp, lerp, rnd } from '../../engine';
import { Figur, Cahaya, PadangLembah, MakkahJauh } from '../kisah-ababil/sets';

// Sets and creatures for "Kisah Gua Tsur dan Laba-Laba Kecil" — a story episode in a
// native 1080x1920 world (shots frame it with camV). HARD RULES for this episode:
// Rasulullah ﷺ and Abu Bakr are NEVER drawn in any form — no figure, no silhouette,
// no shadow inside the cave; the cave interior is ALWAYS empty and dark. The story is
// carried by the mountain, the cave mouth, the pursuers (generic men on the locked
// kisah-yunus Figur standard, imported from kisah-ababil), footprints, light, and —
// only inside the sirah-framed sequence (beats 7–10) — the spider and the two doves.
// The spider is the user's locked pick, variant E "Kecil di sudut" (chosen 2026-12-02):
// the LabaLabaKecil, JaringLabaLaba, Merpati and MulutGua components below are copied
// BYTE-FAITHFULLY from the approved design file src/gua-tsur-desain/makhluk.tsx.

export { Figur, Cahaya, PadangLembah, MakkahJauh };

export const INK = '#1D2033';
const ROCK = '#8A6A4E';
const ROCK_D = '#6E5138';
const ROCK_L = '#A3805E';

/**
 * VARIANT E — "Kecil di sudut": a tiny dark spider hanging by a thread at the
 * web's upper edge, so the web and the cave mouth stay the heroes and the
 * spider reads as a small real animal, not the main character. Origin at the
 * BODY CENTRE; the thread runs up from the body to the web rim (caller places
 * it near a rim point). Two tiny dark eyes, no smile.
 */
export const LabaLabaKecil: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const leg = (side: 1 | -1, i: number): string => {
    const hip: [number, number] = [side * 18, -12 + i * 9];
    const knee: [number, number] = [side * (50 + (i === 1 || i === 2 ? 8 : 0)), -44 + i * 22];
    const foot: [number, number] = [side * (72 + (i === 0 ? -6 : i === 3 ? 5 : 0)), 4 + i * 20];
    return `M ${hip[0]} ${hip[1]} Q ${knee[0]} ${knee[1]} ${foot[0]} ${foot[1]}`;
  };
  const legs = ([-1, 1] as const).flatMap((side) =>
    [0, 1, 2, 3].map((i) => (
      <path key={`${side}-${i}`} d={leg(side, i)} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    )),
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* the thread it hangs from */}
      <line x1={0} y1={-52} x2={0} y2={-150} stroke="#F5EFE2" strokeWidth={3} opacity={0.85} />
      {legs}
      <ellipse cx={0} cy={14} rx={30} ry={38} fill="#4A3A2E" stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-14} r={22} fill="#5C4A38" stroke={INK} strokeWidth={4} />
      <circle cx={-8} cy={-16} r={3} fill={INK} />
      <circle cx={8} cy={-16} r={3} fill={INK} />
    </g>
  );
};

/**
 * The web — an orb web spanning the cave mouth. Local space: the web's bounding
 * ellipse is centred at the origin with radii (rx, ry); radial threads from a hub
 * offset toward the top, concentric spiral rings between them. Drawn in a pale
 * warm white so it reads against dark rock; a few threads anchor OUTSIDE the
 * ellipse to the rock edges (the caller places it across the opening).
 */
export const JaringLabaLaba: React.FC<{ x: number; y: number; rx: number; ry: number }> = ({ x, y, rx, ry }) => {
  const hub: [number, number] = [0, -ry * 0.18];
  const spokes = 10;
  const rim = (a: number): [number, number] => [Math.cos(a) * rx, Math.sin(a) * ry];
  const spokePaths = Array.from({ length: spokes }).map((_, i) => {
    const a = (i / spokes) * Math.PI * 2 + 0.31;
    const [ex, ey] = rim(a);
    return <line key={i} x1={hub[0]} y1={hub[1]} x2={ex} y2={ey} stroke="#F5EFE2" strokeWidth={3} opacity={0.85} />;
  });
  const rings = [0.3, 0.52, 0.74, 0.93].map((f, ri) => {
    const pts: string[] = [];
    const seg = 40;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2 + 0.31;
      // spiral sag: each ring point sits slightly toward the hub between spokes
      const sag = 1 - 0.1 * Math.abs(Math.sin((a - 0.31) * spokes * 0.5));
      const px = hub[0] + (Math.cos(a) * rx - hub[0]) * f * sag;
      const py = hub[1] + (Math.sin(a) * ry - hub[1]) * f * sag;
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return <path key={ri} d={pts.join(' ') + ' Z'} stroke="#F5EFE2" strokeWidth={2.6} fill="none" opacity={0.8} />;
  });
  // anchor threads running from the rim out to the rock (drawn past the ellipse)
  const anchors = [0.31 + 0.4, 0.31 + 2.2, 0.31 + 3.6, 0.31 + 5.1].map((a, i) => {
    const [ex, ey] = rim(a);
    return (
      <line key={i} x1={ex} y1={ey} x2={ex + Math.cos(a) * rx * 0.35} y2={ey + Math.sin(a) * ry * 0.35} stroke="#F5EFE2" strokeWidth={3} opacity={0.7} />
    );
  });
  return (
    <g transform={`translate(${x} ${y})`}>
      {anchors}
      {spokePaths}
      {rings}
    </g>
  );
};

/**
 * One dove — a plump soft-grey bird sitting on its nest, seen from the side.
 * Local space: origin at the NEST CENTRE (the bird sits above it); the bird is
 * ~120 long, ~86 tall above the nest. `hadap` flips it. Calm closed-ish eye,
 * small beak, layered wing — a resting dove, not a flying one.
 */
export const Merpati: React.FC<{ x: number; y: number; s?: number; hadap?: 1 | -1 }> = ({ x, y, s = 1, hadap = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * hadap} ${s})`}>
    {/* tail feathers fanning behind */}
    <path d="M -38 -34 L -86 -18 L -82 -6 L -34 -16 Z" fill="#B9BDC9" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -36 -24 L -78 -12" stroke={INK} strokeWidth={2.5} opacity={0.5} />
    {/* plump body */}
    <path
      d="M -46 -14 Q -52 -52 -14 -64 Q 22 -72 38 -52 Q 52 -34 40 -16 Q 30 -2 -6 -2 Q -38 -2 -46 -14 Z"
      fill="#C9CDD8"
      stroke={INK}
      strokeWidth={4.5}
      strokeLinejoin="round"
    />
    {/* soft belly light */}
    <path d="M -30 -8 Q 0 2 32 -10 Q 20 -2 -4 -1 Q -24 -2 -30 -8 Z" fill="#E4E7EE" opacity={0.9} />
    {/* layered wing resting on the body */}
    <path
      d="M -28 -48 Q 4 -58 26 -40 Q 10 -20 -18 -22 Q -30 -34 -28 -48 Z"
      fill="#AEB4C4"
      stroke={INK}
      strokeWidth={3.5}
      strokeLinejoin="round"
    />
    <path d="M -18 -38 Q 2 -44 16 -34" stroke={INK} strokeWidth={2.5} fill="none" opacity={0.55} strokeLinecap="round" />
    {/* head: round, merged into the breast */}
    <circle cx={38} cy={-58} r={21} fill="#C9CDD8" stroke={INK} strokeWidth={4.5} />
    {/* iridescent neck patch, muted for the series palette */}
    <path d="M 24 -44 Q 34 -36 44 -42 Q 40 -32 30 -33 Q 24 -37 24 -44 Z" fill="#8FAE9C" opacity={0.85} />
    {/* calm eye + tiny beak */}
    <circle cx={44} cy={-62} r={3.4} fill={INK} />
    <circle cx={45.2} cy={-63.2} r={1.1} fill="#FFFFFF" />
    <path d="M 57 -58 L 70 -54 L 57 -50 Q 55 -54 57 -58 Z" fill="#D9A05A" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    {/* the nest it sits in: a woven cup of twigs UNDER the body — the bird's
        weight settles into it, so the nest rim peeks out around the belly */}
    <path d="M -56 -8 Q -50 16 -22 24 L 22 24 Q 50 16 56 -8 Q 28 4 0 4 Q -28 4 -56 -8 Z" fill="#9A7B52" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -46 4 Q -22 16 2 15 M -8 17 Q 20 16 44 5 M -30 -2 Q 0 8 30 -2" stroke="#7A5F3A" strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>
);

/**
 * The rocky cave mouth on Jabal Tsur — a cliff face with a dark arched opening.
 * Local space: origin at the centre of the OPENING; the opening is ~440 wide and
 * ~520 tall, the cliff extends well beyond the frame on every side so the caller
 * can place it anywhere. The inside is a soft dark gradient — EMPTY: no figure,
 * no silhouette, no shadow of anyone inside (hard series rule).
 */
export const MulutGua: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <radialGradient id="gua-dalam" cx="0.5" cy="0.42" r="0.75">
        <stop offset="0%" stopColor="#3A3049" />
        <stop offset="55%" stopColor="#241D33" />
        <stop offset="100%" stopColor="#14101F" />
      </radialGradient>
    </defs>
    {/* cliff mass */}
    <path
      d="M -620 420 L -620 -560 Q -480 -640 -300 -600 Q -120 -660 60 -610 Q 260 -655 430 -590 Q 580 -640 620 -520 L 620 420 Q 420 380 220 415 Q 0 450 -220 412 Q -450 385 -620 420 Z"
      fill={ROCK}
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    {/* cliff shading: lit left facets, dark right foot */}
    <path d="M -620 -560 Q -480 -640 -300 -600 L -330 -100 Q -420 150 -400 415 Q -520 395 -620 420 Z" fill={ROCK_L} opacity={0.55} />
    <path d="M 620 -520 L 620 420 Q 420 380 260 408 L 300 -80 Q 380 -320 430 -590 Q 580 -640 620 -520 Z" fill={ROCK_D} opacity={0.5} />
    {/* rock seams */}
    <path d="M -560 -300 Q -380 -260 -330 -100 M -520 60 Q -400 90 -360 240 M 300 -80 Q 240 120 260 330 M 430 -420 Q 360 -260 330 -120" stroke={ROCK_D} strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
    {/* the opening: a rounded arch, dark inside */}
    <path
      d="M -220 300 L -220 -60 Q -220 -300 0 -330 Q 220 -300 220 -60 L 220 300 Q 110 330 -0 330 Q -110 330 -220 300 Z"
      fill="url(#gua-dalam)"
      stroke={INK}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    {/* worn lip highlight along the arch's left rim */}
    <path d="M -204 260 L -204 -60 Q -204 -282 -16 -312" stroke="#C9A87C" strokeWidth={7} fill="none" opacity={0.5} strokeLinecap="round" />
    {/* fallen stones at the foot of the opening, grounded */}
    <ellipse cx={-268} cy={322} rx={52} ry={13} fill="#000" opacity={0.18} />
    <path d="M -300 322 Q -292 292 -258 294 Q -228 296 -232 322 Z" fill={ROCK_D} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={262} cy={330} rx={40} ry={11} fill="#000" opacity={0.18} />
    <path d="M 232 330 Q 240 306 264 308 Q 288 310 284 330 Z" fill={ROCK_D} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {/* ground shadow pooled under the opening */}
    <ellipse cx={0} cy={338} rx={300} ry={20} fill="#000" opacity={0.15} />
  </g>
);

/**
 * A sky for this episode's four lights. `malam`: deep night, twinkling stars and a
 * crescent moon. `fajar`: the horizon warms, a low sun. `siang`: the ababil valley
 * day. `pagi`: fresh morning, sun high at the right. Covers every camera framing
 * the episode uses (-700..1800 x -500..2460, like PadangLembah).
 */
export const Langit: React.FC<{ id: string; t: number; fase: 'malam' | 'fajar' | 'siang' | 'pagi'; bulan?: boolean }> = ({ id, t, fase, bulan = true }) => {
  const stops: Record<string, [string, string, string]> = {
    malam: ['#10142E', '#262040', '#3A3050'],
    fajar: ['#5E6FA8', '#C9A98A', '#F7DFAE'],
    siang: ['#7FB2D9', '#D8E9EE', '#F7EBC8'],
    pagi: ['#7FB6DE', '#DCECF0', '#FBEFD2'],
  };
  const [c0, c1, c2] = stops[fase];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-langit`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c0} />
          <stop offset="0.6" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
        <mask id={`${id}-sabit`}>
          <rect x={-700} y={-500} width={2500} height={2960} fill="#FFF" />
          <circle cx={906} cy={282} r={42} fill="#000" />
        </mask>
      </defs>
      <rect x={-700} y={-500} width={2500} height={2960} fill={`url(#${id}-langit)`} />
      {fase === 'malam' ? (
        <g>
          {Array.from({ length: 80 }).map((_, i) => (
            <circle
              key={i}
              cx={-120 + rnd(311, i) * 1340}
              cy={-120 + rnd(317, i) * 1150}
              r={1.6 + rnd(331, i) * 1.8}
              fill="#FFF7E0"
              opacity={0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.25 + i * 1.7))}
            />
          ))}
          {bulan ? <circle cx={880} cy={300} r={46} fill="#FFE9A8" mask={`url(#${id}-sabit)`} /> : null}
        </g>
      ) : null}
      {fase === 'fajar' ? <circle cx={300} cy={1150} r={54} fill="#FFE9A8" opacity={0.9} /> : null}
      {fase === 'siang' ? <circle cx={210} cy={330} r={60} fill="#FFE9A8" opacity={0.95} /> : null}
      {fase === 'pagi' ? <circle cx={880} cy={300} r={58} fill="#FFE9A8" /> : null}
    </g>
  );
};

/**
 * A trail of footprints from (x1,y1) to (x2,y2): alternating small ellipses along
 * the line, rotated to its direction. `n` prints; the trail simply ends where the
 * line ends (the trackers' lost trail, the path to the cave).
 */
export const JejakLurus: React.FC<{
  x1: number; y1: number; x2: number; y2: number; n: number; s?: number; warna?: string; op?: number;
}> = ({ x1, y1, x2, y2, n, s = 1, warna = '#B89A68', op = 0.85 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const deg = (a * 180) / Math.PI;
  const nx = -Math.sin(a);
  const ny = Math.cos(a);
  return (
    <g fill={warna} opacity={op}>
      {Array.from({ length: n }).map((_, i) => {
        const f = (i + 0.5) / n;
        const side = i % 2 === 0 ? 1 : -1;
        const cx = lerp(x1, x2, f) + nx * 11 * s * side;
        const cy = lerp(y1, y2, f) + ny * 11 * s * side;
        return <ellipse key={i} cx={cx} cy={cy} rx={13 * s} ry={6 * s} transform={`rotate(${deg.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`} />;
      })}
    </g>
  );
};

/**
 * A Makkah house front at night size: flat roof with a parapet, an arched door and
 * two windows (the left one lamplit). Origin at the ground centre; the house is
 * ~460 wide, ~404 tall. `pintu` 0..1 swings the door and spills warm light onto
 * the ground in front of it. Drawn in moonlit tones; the caller adds the street.
 */
export const RumahBesar: React.FC<{ x: number; y: number; s?: number; pintu?: number }> = ({ x, y, s = 1, pintu = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={8} rx={300} ry={15} fill="#000" opacity={0.3} />
    {/* the light spilling from the open door, under everything else */}
    {pintu > 0 ? <polygon points="-38,0 44,0 168,205 -110,205" fill="#FFD98F" opacity={0.5 * pintu} /> : null}
    <rect x={-230} y={-380} width={460} height={380} fill="#8A7458" stroke={INK} strokeWidth={5} />
    <rect x={-230} y={-380} width={460} height={380} fill="#232040" opacity={0.22} />
    <rect x={-246} y={-408} width={492} height={30} fill="#6E5138" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={60} y={-436} width={110} height={28} fill="#8A7458" stroke={INK} strokeWidth={4} />
    {/* windows: left lamplit, right dark */}
    <rect x={-168} y={-312} width={56} height={74} fill="#FFD98F" stroke={INK} strokeWidth={4} />
    <line x1={-140} y1={-312} x2={-140} y2={-238} stroke={INK} strokeWidth={3} />
    <rect x={112} y={-312} width={56} height={74} fill="#37304F" stroke={INK} strokeWidth={4} />
    <line x1={140} y1={-312} x2={140} y2={-238} stroke={INK} strokeWidth={3} />
    {/* the door: an arch; closed it is dark wood, opening it glows from inside */}
    <path d="M -47 0 L -47 -140 A 47 47 0 0 1 47 -140 L 47 0 Z" fill={pintu > 0 ? '#FFCA7A' : '#2A1E18'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {pintu > 0 ? (
      <path
        d={`M -47 0 L -47 -140 A 47 47 0 0 1 47 -140 L 47 0 Z`}
        fill="#5E4028"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
        transform={`translate(${-47 * pintu} 0) scale(${1 - 0.72 * pintu} 1) translate(47 0) skewY(${pintu * 7})`}
        opacity={0.95}
      />
    ) : null}
  </g>
);

/**
 * The rocky slope the cave sits on, exactly as staged in the approved design
 * stills: its surface passes under the cave's foot (the MulutGua cliff overlaps
 * it), so the cave stands ON the mountain, never floating in front of it.
 */
export const LerengGua: React.FC = () => (
  <g>
    <path d="M -100 1500 Q 540 1330 1180 1480 L 1180 2000 L -100 2000 Z" fill={ROCK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -100 1500 Q 540 1330 1180 1480 L 1180 1620 Q 540 1500 -100 1640 Z" fill={ROCK_D} opacity={0.45} />
  </g>
);

/**
 * Jabal Tsur itself: a broad rocky dome with a winding path climbing its face to
 * the cave (anchor 830,990 — place MulutGua there at s≈0.4). `gelap` 0..1 lays
 * night over the rock (the dome's own shape as a translucent dark overlay, so
 * the sky keeps its own light). The path's switchbacks are drawn wide; figures
 * stand on them at (300,1745), (690,1570) and (905,1180).
 */
export const GunungTsur: React.FC<{ gelap?: number }> = ({ gelap = 0 }) => {
  const dome =
    'M -200 1960 L -200 1300 Q -120 1010 140 880 Q 330 700 560 665 Q 800 640 990 800 Q 1200 960 1260 1240 L 1280 1960 Z';
  const path = 'M 40 1900 Q 260 1740 470 1770 Q 690 1800 640 1610 Q 600 1460 760 1380 Q 930 1300 880 1130 Q 850 1030 830 990';
  return (
    <g>
      <path d={dome} fill={ROCK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* facets: a lit left shoulder, a dark right foot */}
      <path d="M -200 1300 Q -120 1010 140 880 Q 260 760 380 705 L 330 1960 L -200 1960 Z" fill={ROCK_L} opacity={0.4} />
      <path d="M 990 800 Q 1200 960 1260 1240 L 1280 1960 L 900 1960 Q 980 1400 990 800 Z" fill={ROCK_D} opacity={0.45} />
      {/* seams and scattered rock texture */}
      <path d="M -60 1150 Q 120 1080 210 950 M 420 900 Q 470 780 560 700 M 1020 1080 Q 1100 1250 1090 1450" stroke={ROCK_D} strokeWidth={5} fill="none" opacity={0.55} strokeLinecap="round" />
      {Array.from({ length: 12 }).map((_, i) => (
        <ellipse key={i} cx={-80 + rnd(733, i) * 1250} cy={1150 + rnd(739, i) * 700} rx={16 + rnd(743, i) * 26} ry={6 + rnd(751, i) * 5} fill={ROCK_D} opacity={0.35} />
      ))}
      {/* the path: an ink under-stroke, the worn sand on top, a dashed centre */}
      <path d={path} stroke={INK} strokeWidth={54} fill="none" opacity={0.3} strokeLinecap="round" />
      <path d={path} stroke="#D3B478" strokeWidth={44} fill="none" strokeLinecap="round" />
      <path d={path} stroke="#B89A68" strokeWidth={5} fill="none" strokeDasharray="26 30" opacity={0.7} strokeLinecap="round" />
      {gelap > 0 ? <path d={dome} fill="#141B3A" opacity={gelap * 0.55} /> : null}
      {gelap > 0 ? <path d={path} stroke="#141B3A" strokeWidth={44} fill="none" opacity={gelap * 0.4} strokeLinecap="round" /> : null}
    </g>
  );
};

/**
 * The rock ledge directly ABOVE the cave (shots 11–12): a shelf of rock across
 * the frame; below it the cliff face drops away into shadow — the cave is under
 * this ledge, out of frame. Standing line (the ledge's top edge): y≈1165 at
 * x 100, 1138 at 330, 1145 at 560, 1162 at 800, 1150 at 1010.
 */
export const LangkanGua: React.FC = () => (
  <g>
    {/* the cliff face below the ledge */}
    <path d="M -200 1200 L 1280 1200 L 1280 2460 L -200 2460 Z" fill={ROCK_D} />
    <path d="M -200 1200 L 1280 1200 L 1280 1380 Q 540 1330 -200 1390 Z" fill="#000" opacity={0.22} />
    <path d="M 120 1500 Q 200 1750 160 2050 M 700 1450 Q 640 1750 700 2100 M 1050 1520 Q 1120 1800 1060 2080" stroke="#54382A" strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />
    {/* the ledge itself */}
    <path
      d="M -200 1180 Q 300 1120 700 1150 Q 1050 1170 1280 1130 L 1280 1215 Q 700 1255 300 1235 Q -60 1220 -200 1245 Z"
      fill={ROCK}
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <path d="M -200 1180 Q 300 1120 700 1150 Q 1050 1170 1280 1130 L 1280 1165 Q 540 1195 -200 1210 Z" fill={ROCK_L} opacity={0.55} />
  </g>
);

/**
 * A foreground rock terrace (shots 9–10): the near ground the pursuers stand on,
 * in front of the cave's cliff. Standing line (its top edge): y≈1522 at x 170,
 * 1500 at 540, 1492 at 910.
 */
export const TerasDepan: React.FC = () => (
  <g>
    <path d="M -200 1560 Q 540 1470 1280 1500 L 1280 2000 L -200 2000 Z" fill="#A3805E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -200 1560 Q 540 1470 1280 1500 L 1280 1620 Q 540 1560 -200 1660 Z" fill={ROCK_L} opacity={0.45} />
    <path d="M 80 1720 Q 400 1680 700 1710 M 760 1800 Q 1000 1770 1200 1790" stroke={ROCK_D} strokeWidth={5} fill="none" opacity={0.5} strokeLinecap="round" />
  </g>
);

/** A hand torch for the night street: a short pole and a flickering flame. */
export const Obor: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => {
  const fl = 1 + Math.sin(t * 0.9 + x) * 0.12;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <line x1={0} y1={0} x2={0} y2={-120} stroke="#54382A" strokeWidth={10} strokeLinecap="round" />
      <g transform={`translate(0 -138) scale(1 ${fl})`}>
        <path d="M 0 22 Q -20 -6 0 -44 Q 20 -6 0 22 Z" fill="#F59E42" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M 0 12 Q -9 -2 0 -24 Q 9 -2 0 12 Z" fill="#FFD98F" />
      </g>
      <ellipse cx={0} cy={-138} rx={64} ry={64} fill="#FFB85C" opacity={0.14} />
    </g>
  );
};

export { clamp, lerp };
