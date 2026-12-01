import React from 'react';
import { clamp, lerp, rnd } from '../../engine';

// Sets and creatures for "Kisah Pasukan Gajah dan Burung Ababil" — a story episode in a
// native 1080x1920 world (shots frame it with camV). HARD RULES for this episode: no
// prophet is drawn in any form (the Prophet Muhammad ﷺ was born this year per tradition —
// he is never shown, not even as a baby); no angels; no depiction of Allah. The story is
// carried by the Ka'bah, the elephants, the army, the townspeople of Makkah and the birds.
// The army's defeat is shown WITHOUT gore: fallen banners, fleeing ranks, and the verse-5
// motif of leaves eaten by caterpillars. Ordinary people use the same Figur construction
// as kisah-yunus (mitten hands with a complete moderate INK outline at the body's side
// edges; sleeves joined at the shoulder WITH the black inner sleeve line, armpit to wrist).

export const INK = '#1D2033';
const SAND = '#E7CD97';
const SAND_D = '#D3B478';
const STONE = '#D9B98A';
const STONE_D = '#BE9C66';
const ROCK = '#8A6A4E';
const ROCK_D = '#6E5138';

/** A soft round glow (morning light on the Ka'bah; the gentle light of the closing). */
export const Cahaya: React.FC<{ id: string; x: number; y: number; r: number; kuat?: number }> = ({ id, x, y, r, kuat = 1 }) => (
  <g>
    <defs>
      <radialGradient id={id}>
        <stop offset="0%" stopColor="#FFF3D0" stopOpacity={0.95 * kuat} />
        <stop offset="45%" stopColor="#FFE3A1" stopOpacity={0.5 * kuat} />
        <stop offset="100%" stopColor="#FFE3A1" stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    {/* no hard core disc: a solid centre circle read as a grey disc stuck to the
        Ka'bah's face in S9 and as a stray disc on the cliff in S7 — the soft
        radial gradient alone carries the glow */}
  </g>
);

/**
 * A mitten hand (the series' finger-less hand): palm and thumb bump as ONE silhouette
 * path, filled and given a complete ink outline all the way around at the robe's own
 * line weight (4.5) — no fill-over-stroke seam erasing, so the outline never vanishes
 * where the hand rests against the robe and the hand never melts into the clothes.
 * Wrist at the local origin; the hand extends along +y, rotated by `rot` to continue
 * the arm's direction. `flip` mirrors it (thumb on the other side).
 */
export const Tangan: React.FC<{ x: number; y: number; rot?: number; flip?: boolean; kulit?: string }> = ({ x, y, rot = 0, flip = false, kulit = '#DFAF7E' }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)`}>
    <path
      d="M -12.5 11 C -12.5 2.4 -6.9 -4.5 0 -4.5 C 4 -4.5 7 -3.8 9 -2 C 13 -3.5 16.5 1 17.3 7 C 17.8 12 16 16.5 13.5 18.2 C 12.3 19.8 11.3 20.3 10.5 21.5 C 8 25.5 4.5 26.5 0 26.5 C -6.9 26.5 -12.5 19.6 -12.5 11 Z"
      fill={kulit}
      stroke={INK}
      strokeWidth={4.5}
      strokeLinejoin="round"
    />
  </g>
);

/**
 * A simple robed figure (a soldier, a townsman, Abdul Muttalib, Abrahah) — drawn with
 * its feet ON the ground line y, about 470*s tall. Poses: 'berdiri' (arms down),
 * 'silang' (arms down, stern stance), 'belakang' (back view, walking away), 'pegang'
 * (one arm forward, gripping), 'angkat' (both arms raised), 'tunduk' (head bowed,
 * arms down). Every pose ends in a visible mitten hand (Tangan) joined to its sleeve.
 * The hanging sleeves are BUILT INTO the body's silhouette (the outline rolls out over
 * the shoulder, runs down the sleeve's outer edge to the wrist and steps back in to the
 * gown) AND an ink seam line runs along the sleeve's INNER edge, from the armpit down
 * to the wrist, so the sleeve is clearly delineated from the torso. Identical
 * construction to kisah-yunus (the user's locked standard for this series).
 * `surban` gives a headcloth band; soldiers wear a waist sash instead.
 */
export const Figur: React.FC<{
  x: number; y: number; s?: number; baju?: string; bajuGelap?: string; kulit?: string;
  pose?: 'berdiri' | 'silang' | 'belakang' | 'pegang' | 'angkat' | 'tunduk';
  hadap?: 1 | -1; surban?: boolean; ikat?: string; bayangan?: number;
}> = ({ x, y, s = 1, baju = '#A9805A', bajuGelap = '#8A6844', kulit = '#DFAF7E', pose = 'berdiri', hadap = 1, surban = true, ikat = '#7A4A2E', bayangan = 1 }) => {
  const back = pose === 'belakang';
  const headTilt = pose === 'tunduk' ? 14 : 0;
  const sleeveOn = (side: 1 | -1): boolean => {
    if (pose === 'angkat') return false;
    if (pose === 'pegang') return side !== hadap;
    return true;
  };
  const contourR = sleeveOn(1)
    ? 'Q 65 -369 70 -345 L 82 -250 L 78 -168 L 66 -147 L 74 -6'
    : 'L 74 -6';
  const contourL = sleeveOn(-1)
    ? 'L -66 -147 L -78 -168 L -82 -250 L -70 -345 Q -65 -369 -54 -368'
    : 'L -54 -368';
  const bodyPath = `M -54 -368 Q 0 -384 54 -368 ${contourR} Q 0 8 -74 -6 ${contourL} Z`;
  const shadePath = `M 14 -376 Q 34 -372 54 -368 ${contourR} Q 40 2 18 4 Z`;
  const armPath = (side: 1 | -1): string => {
    if (pose === 'angkat') {
      return `M ${side * 52} -352 L ${side * 96} -428 L ${side * 118} -486`;
    }
    return `M ${side * 40} -338 L ${side * 104} -316 L ${side * 138} -288`;
  };
  const arm = (side: 1 | -1) => (
    <path d={armPath(side)} stroke={baju} strokeWidth={25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  );
  const seamHanging = (side: 1 | -1): string => `M ${side * 55} -342 L ${side * 61} -250 L ${side * 59} -175`;
  const seamRaised = (side: 1 | -1): string => `M ${side * 44} -348 L ${side * 88} -420 L ${side * 108} -478`;
  const seamGrip = `M ${hadap * 58} -320 L ${hadap * 100} -302 L ${hadap * 128} -280`;
  const seam = (d: string) => (
    <path d={d} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  );
  const handAt = (side: 1 | -1): [number, number] => {
    if (pose === 'angkat') return [side * 118, -486];
    if (pose === 'pegang' && side === hadap) return [side * 138, -288];
    return [side * 66, -168];
  };
  const handRot = (side: 1 | -1): number => {
    if (pose === 'angkat') return -159 * side;
    if (pose === 'pegang' && side === hadap) return -50 * side;
    return 6 * side;
  };
  const handFlip = (side: 1 | -1): boolean => {
    if (pose === 'pegang' && side === hadap) return false;
    return side === 1;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s * hadap} ${s})`}>
      {bayangan > 0 ? <ellipse cx={0} cy={6} rx={86} ry={13} fill="#000000" opacity={0.22 * bayangan} /> : null}
      {pose === 'angkat' ? <>{arm(-1)}{arm(1)}{seam(seamRaised(-1))}{seam(seamRaised(1))}</> : null}
      <path d={bodyPath} fill={baju} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d={shadePath} fill="#000000" opacity={0.1} />
      {sleeveOn(-1) ? seam(seamHanging(-1)) : null}
      {sleeveOn(1) ? seam(seamHanging(1)) : null}
      <rect x={-58} y={-196} width={116} height={17} fill={ikat} opacity={0.9} />
      {pose === 'pegang' ? <>{arm(hadap)}{seam(seamGrip)}</> : null}
      {[(-1 as const), (1 as const)].map((sd) => {
        const [hx, hy] = handAt(sd);
        return <Tangan key={sd} x={hx} y={hy} rot={handRot(sd)} flip={handFlip(sd)} kulit={kulit} />;
      })}
      <g transform={`rotate(${headTilt} 0 -400)`}>
        <circle cx={0} cy={-428} r={47} fill={kulit} stroke={INK} strokeWidth={4.5} />
        {surban ? (
          <g>
            <path d="M -47 -446 A 47 47 0 0 1 47 -446 L 47 -428 L -47 -428 Z" fill="#EFE6D2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 30 -452 Q 52 -420 44 -372 Q 30 -398 26 -428 Z" fill="#EFE6D2" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          </g>
        ) : (
          <path d="M -47 -438 A 47 47 0 0 1 47 -438 Q 24 -462 0 -462 Q -24 -462 -47 -438 Z" fill="#3A2A20" />
        )}
        {!back ? (
          <g fill={INK}>
            <circle cx={-16} cy={-424} r={4.6} />
            <circle cx={16} cy={-424} r={4.6} />
          </g>
        ) : null}
        {!back ? <path d="M -9 -398 Q 0 -393 9 -398" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" /> : null}
      </g>
    </g>
  );
};

/** A plain banner on a pole (no marks, no lettering — just cloth). `jatuh` lays it in the dust. */
export const Panji: React.FC<{ x: number; y: number; s?: number; warna?: string; jatuh?: boolean; t?: number }> = ({ x, y, s = 1, warna = '#7A2E2E', jatuh = false, t = 0 }) => {
  if (jatuh) {
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse cx={10} cy={6} rx={120} ry={12} fill="#000" opacity={0.16} />
        <line x1={-110} y1={-4} x2={120} y2={-16} stroke="#54382A" strokeWidth={10} strokeLinecap="round" />
        <path d="M 60 -14 L 128 -22 L 118 26 L 52 30 Z" fill={warna} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
    );
  }
  const wave = Math.sin(t * 0.12) * 7;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <line x1={0} y1={0} x2={0} y2={-330} stroke="#54382A" strokeWidth={9} strokeLinecap="round" />
      <path d={`M 0 -330 L ${118 + wave} ${-308 + wave * 0.4} L ${104 + wave} ${-248} L 0 -262 Z`} fill={warna} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

/** The Ka'bah: a black cube with the gold band and a gold door. Drawn modestly, never
 *  as a close-up. Origin at the ground centre of the cube; `w` = its width. */
export const Kabah: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 300 }) => {
  const h = w * 0.92;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={8} rx={w * 0.62} ry={12} fill="#000" opacity={0.18} />
      {/* a sliver of the side face for depth */}
      <path d={`M ${w / 2} ${-h} L ${w / 2 + w * 0.14} ${-h - w * 0.07} L ${w / 2 + w * 0.14} ${-w * 0.07} L ${w / 2} 0 Z`} fill="#101116" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w / 2 + w * 0.14} ${-h - w * 0.07} L ${-w / 2 + w * 0.14} ${-h - w * 0.07} Z`} fill="#23242E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#17181F" stroke={INK} strokeWidth={4.5} />
      {/* the gold band (hizam) with its embroidered ticks */}
      <rect x={-w / 2} y={-h + h * 0.14} width={w} height={h * 0.11} fill="#C9A227" />
      {Array.from({ length: 7 }).map((_, i) => (
        <line key={i} x1={-w / 2 + (i + 0.5) * (w / 7)} y1={-h + h * 0.155} x2={-w / 2 + (i + 0.5) * (w / 7)} y2={-h + h * 0.235} stroke="#8A6D14" strokeWidth={3} />
      ))}
      {/* the gold door, raised above the ground as on the real House */}
      <rect x={w * 0.18} y={-h * 0.52} width={w * 0.16} height={h * 0.4} fill="#D9A92C" stroke="#8A6D14" strokeWidth={3} />
    </g>
  );
};

/** The desert valley: dawn sky, the rocky hills of Makkah far at the left, a broad sand
 *  floor (ground line y 1560). `suram` darkens the sky (the stalled-army moment). */
export const PadangLembah: React.FC<{ id: string; t: number; suram?: number }> = ({ id, suram = 0 }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7FB2D9" />
        <stop offset="0.6" stopColor="#D8E9EE" />
        <stop offset="1" stopColor="#F7EBC8" />
      </linearGradient>
    </defs>
    <rect x={-700} y={-500} width={2500} height={2060} fill={`url(#${id}-sky)`} />
    <circle cx={210} cy={330} r={60} fill="#FFE9A8" opacity={0.95} />
    {/* the far hills of Makkah, at the left */}
    <path d="M -700 1560 L -700 900 Q -480 700 -260 880 Q -120 990 60 900 L 60 1560 Z" fill={ROCK} opacity={0.75} />
    <path d="M -700 1560 L -700 1080 Q -420 940 -140 1060 Q 40 1130 200 1040 L 200 1560 Z" fill={ROCK_D} opacity={0.65} />
    {/* rolling dunes to the right */}
    <path d="M 500 1560 Q 900 1380 1300 1480 Q 1600 1540 1800 1460 L 1800 1560 Z" fill={SAND_D} opacity={0.6} />
    {/* the valley floor */}
    <rect x={-700} y={1560} width={2500} height={900} fill={SAND} />
    <rect x={-700} y={1560} width={2500} height={16} fill={SAND_D} opacity={0.7} />
    {Array.from({ length: 10 }).map((_, i) => (
      <ellipse key={i} cx={rnd(61, i) * 1700 - 350} cy={1660 + rnd(67, i) * 560} rx={20 + rnd(71, i) * 34} ry={7} fill={SAND_D} opacity={0.45} />
    ))}
    {suram > 0 ? <rect x={-700} y={-500} width={2500} height={2060} fill="#2A3247" opacity={suram * 0.35} /> : null}
  </g>
);

/** One house of the distant town: a flat-roofed mud-brick house with a parapet lip,
 *  an arched door and small framed windows (frame + dark pane + mullion — never a bare
 *  dot), sitting ON its base line with a soft contact shadow. `i` varies the tone, the
 *  door position and the window count so the town does not repeat itself. */
export const RumahKota: React.FC<{ x: number; base: number; w: number; h: number; i: number }> = ({ x, base, w, h, i }) => {
  const top = base - h;
  const body = ['#EBD3A4', '#D9B98A', '#E3C491', '#DEC493', '#E8CE9E'][i % 5];
  const dw = Math.max(16, Math.min(24, w * 0.24));
  const dh = h * 0.58;
  const doorCx = x + w * [0.5, 0.32, 0.64][i % 3];
  const win = (wx: number) => (
    <g key={wx}>
      <rect x={wx} y={top + h * 0.18} width={15} height={18} fill="#F3E5C3" stroke={INK} strokeWidth={2.5} />
      <rect x={wx + 3} y={top + h * 0.18 + 3} width={9} height={12} fill="#4A3423" />
      <line x1={wx + 7.5} y1={top + h * 0.18 + 3} x2={wx + 7.5} y2={top + h * 0.18 + 15} stroke="#F3E5C3" strokeWidth={2} />
    </g>
  );
  const windows =
    i % 3 === 0 ? [win(x + w * 0.13), win(x + w * 0.73)]
    : i % 3 === 1 ? [win(x + w * 0.64)]
    : [win(x + w * 0.13)];
  return (
    <g>
      <ellipse cx={x + w / 2} cy={base + 3} rx={w * 0.58} ry={5.5} fill="#000" opacity={0.16} />
      <rect x={x} y={top} width={w} height={h} fill={body} stroke={INK} strokeWidth={3.5} />
      {/* gentle wall shading: a lit-side falloff and a grounded foot */}
      <rect x={x + w * 0.7} y={top} width={w * 0.3} height={h} fill="#000" opacity={0.06} />
      <rect x={x} y={base - 7} width={w} height={7} fill="#000" opacity={0.08} />
      {/* the flat roof's parapet lip, and on some houses a small roof block */}
      <rect x={x - 3} y={top - 8} width={w + 6} height={9} fill={STONE_D} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      {i % 4 === 3 ? <rect x={x + w * 0.1} y={top - 19} width={w * 0.3} height={11} fill={body} stroke={INK} strokeWidth={3} /> : null}
      {/* the arched door, standing on the base line */}
      <path d={`M ${doorCx - dw / 2} ${base} L ${doorCx - dw / 2} ${base - dh + dw / 2} A ${dw / 2} ${dw / 2} 0 0 1 ${doorCx + dw / 2} ${base - dh + dw / 2} L ${doorCx + dw / 2} ${base} Z`} fill="#54382A" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      {windows}
    </g>
  );
};

/** Makkah from the hills: rocky slopes frame a small beige town in the valley, the
 *  Ka'bah small at its heart. `pagi` = fresh morning light. */
export const MakkahJauh: React.FC<{ id: string; t: number; pagi?: boolean }> = ({ id, pagi = false }) => {
  // [x, base, width, height] — the back row's bases sit ON the valley floor's horizon
  // curve (y = 1420 − 160·t(1−t) along the floor's top edge); the front row stands on
  // the floor itself, in front of the horizon, as before.
  const houses: [number, number, number, number][] = [
    [210, 1394, 90, 56], [330, 1388, 76, 48], [660, 1388, 96, 60], [790, 1395, 80, 50], [880, 1405, 88, 55],
    [270, 1440, 80, 50], [760, 1457, 92, 57], [150, 1413, 70, 43], [920, 1426, 74, 46], [420, 1472, 84, 52], [620, 1478, 78, 48],
  ];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pagi ? '#7FB6DE' : '#86B4D8'} />
          <stop offset="0.65" stopColor="#DCECF0" />
          <stop offset="1" stopColor="#FBEFD2" />
        </linearGradient>
      </defs>
      <rect x={-700} y={-500} width={2500} height={2460} fill={`url(#${id}-sky)`} />
      <circle cx={pagi ? 880 : 200} cy={300} r={60} fill="#FFE9A8" />
      {/* the rocky hills cradling the town — pulled INTO the frame window so the
          town sits between them instead of floating on a bare horizon */}
      <path d="M -400 1960 L -400 560 Q -160 430 -20 780 Q 90 1030 60 1960 Z" fill={ROCK} />
      <path d="M 1480 1960 L 1480 500 Q 1230 420 1090 740 Q 990 990 1020 1960 Z" fill={ROCK} />
      <path d="M -400 1960 L -400 980 Q -180 880 -60 1130 Q 10 1300 -20 1960 Z" fill={ROCK_D} opacity={0.8} />
      <path d="M 1480 1960 L 1480 940 Q 1280 850 1150 1110 Q 1070 1300 1100 1960 Z" fill={ROCK_D} opacity={0.8} />
      {/* the valley floor and the town, grounded on it */}
      <path d="M -60 1960 L -20 1420 Q 540 1340 1100 1420 L 1140 1960 Z" fill={SAND} />
      {houses.map(([hx, hb, hw, hh], i) => (
        <RumahKota key={i} x={hx} base={hb} w={hw} h={hh} i={i} />
      ))}
      {/* the Ka'bah at the town's heart — small, as seen from the hills. Its
          base (y 1383) sits 2–3 units INTO the floor curve (the curve runs
          y ≈1380.4–1380.9 across the cube's span); at y 1362 it floated
          ~19 units above the floor and read as hovering over the sand. */}
      <Kabah x={545} y={1383} w={118} />
      {/* the foreground slope the viewer stands on */}
      <path d="M -700 1960 L -700 1760 Q 300 1660 900 1740 Q 1500 1800 1800 1720 L 1800 1960 Z" fill={SAND_D} />
    </g>
  );
};

/** The Ka'bah's courtyard, closer: pale pavement, low buildings at the edges, the hills
 *  behind, and the House itself standing at the back of the court. Ground line y 1560. */
export const HalamanKabah: React.FC<{ id: string; t: number; pagi?: boolean }> = ({ id, pagi = false }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={pagi ? '#7FB6DE' : '#8FB8DC'} />
        <stop offset="0.7" stopColor="#DCECF0" />
        <stop offset="1" stopColor="#FBEFD2" />
      </linearGradient>
    </defs>
    <rect x={-700} y={-500} width={2500} height={2460} fill={`url(#${id}-sky)`} />
    <circle cx={890} cy={290} r={58} fill="#FFE9A8" />
    {/* the hills behind the town */}
    <path d="M -700 1150 Q -300 830 200 1010 Q 700 830 1200 1000 Q 1550 900 1800 1060 L 1800 1250 L -700 1250 Z" fill={ROCK} opacity={0.85} />
    {/* low houses flanking the court — the same RumahKota houses as the distant
        town (parapet lip, arched door on the base line, framed windows), grounded
        on the court's edge line. The old inline boxes here (plain rect + a single
        pill opening) were never upgraded when MakkahJauh's houses were fixed. */}
    {([[-580, 190, 118], [-370, 160, 100], [-190, 180, 110], [800, 170, 105], [990, 150, 95], [1150, 180, 112]] as const).map(([hx, hw, hh], i) => (
      <RumahKota key={i} x={hx} base={1258} w={hw} h={hh} i={i} />
    ))}
    {/* the courtyard pavement */}
    <rect x={-700} y={1250} width={2500} height={1210} fill="#E3D3AC" />
    <rect x={-700} y={1250} width={2500} height={18} fill={SAND_D} opacity={0.8} />
    {[-380, -40, 300, 640].map((x) => (
      <line key={x} x1={x + 340} y1={1268} x2={x} y2={2460} stroke={SAND_D} strokeWidth={5} opacity={0.5} />
    ))}
    <Kabah x={545} y={1258} w={330} />
  </g>
);

/** A rocky hill with a winding path (the townspeople's way up). The path runs from the
 *  bottom centre up to the top right; `pathPts` gives climb positions along it. */
export const BukitKota: React.FC<{ id: string; t: number }> = ({ id }) => (
  <g>
    <MakkahJauh id={`${id}-far`} t={0} />
    {/* the near hill, filling the lower frame */}
    <path d="M -700 1960 L -700 1500 Q -200 1180 300 1300 Q 800 1420 1200 1150 Q 1560 920 1800 1010 L 1800 1960 Z" fill={ROCK} />
    <path d="M -700 1960 L -700 1700 Q 0 1420 500 1520 Q 1050 1620 1800 1300 L 1800 1960 Z" fill={ROCK_D} opacity={0.75} />
    {/* a rocky knoll on the slope at x 590..820: it lifts the hill's edge above the
        top of MakkahJauh's back-row house at [660,1388,96,60] (roofline y 1320),
        whose roof+parapet sliver used to peek over the hill edge at path level and
        read as a plank lying across the path. The knoll's edge stays at y ≈1280–1300
        across the house's span, so nothing of the house shows in this shot. */}
    <path d="M 596 1470 Q 700 1100 806 1450 L 820 1560 L 590 1560 Z" fill={ROCK} />
    {/* a rock apron under the path's top stretch (from 690,1338 along the
        centreline through 830,1240 to 1150,1080): there the slope's own top
        edge dips below the ribbon — up to ~120 units under the last curve —
        so the pale far view showed through beneath the path and the ribbon
        read as floating across the slope. The apron is plain hill rock
        filling from the path's centreline down past the slope's edge, so
        the path lies ON the hill. (Round 3's apron started at x 830 and
        left one pale notch uncovered at 799–825, right under the mid-climb
        figure's feet — pixel-audited in the f556 still — so the apron now
        reaches down the third curve to x 690; below that the slope's edge
        already runs above the ribbon, so no apron is needed there.) */}
    <path d="M 690 1338 Q 765 1318 830 1240 Q 900 1120 1150 1080 L 1170 1440 Q 1010 1520 880 1450 Q 760 1470 705 1420 Q 680 1380 690 1338 Z" fill={ROCK} />
    {/* a soft contact shadow hugging the path's downhill edge */}
    <path d="M 130 1960 Q 320 1700 300 1560 Q 290 1440 520 1400 Q 760 1360 830 1240 Q 900 1120 1150 1080" stroke="#4A3220" strokeWidth={52} fill="none" strokeLinecap="round" opacity={0.16} transform="translate(0 7)" />
    {/* the winding path, drawn as a pale ribbon climbing the slope */}
    <path d="M 130 1960 Q 320 1700 300 1560 Q 290 1440 520 1400 Q 760 1360 830 1240 Q 900 1120 1150 1080" stroke={SAND} strokeWidth={44} fill="none" strokeLinecap="round" opacity={0.85} />
    <path d="M 130 1960 Q 320 1700 300 1560 Q 290 1440 520 1400 Q 760 1360 830 1240 Q 900 1120 1150 1080" stroke={SAND_D} strokeWidth={5} fill="none" strokeDasharray="26 30" opacity={0.7} />
  </g>
);

/** The elephant, side view facing LEFT — the USER-SUPPLIED realistic version,
 *  swapped in verbatim (rendering, geometry, colours and animation math exactly
 *  as authored; the only integration change is the local INK const above, so
 *  this file's exported series INK '#1D2033' is untouched). Same props as the
 *  version it replaces: `jalan` (0..1) swings the legs in a walk; `berlutut`
 *  (0..1) folds the front leg and settles the body onto its knees; `geleng`
 *  shakes the head; `selimut` adds the lead elephant's decorated cloth.
 *  Local geometry: feet rest at y≈0..3, silhouette spans x −386…+294,
 *  top y≈−474 (the domed back). */
export const Gajah: React.FC<{
  t: number; s?: number; hadap?: 1 | -1; jalan?: number; fase?: number;
  berlutut?: number; selimut?: boolean; geleng?: number; warna?: string;
}> = ({ t, s = 1, hadap = 1, jalan = 0, fase = 0, berlutut = 0, selimut = false, geleng = 0, warna = '#8E8B96' }) => {
  const INK = '#14161F'; // this component's own ink, exactly as authored (the series INK in this file stays '#1D2033')
  const gelap = '#6B6874';
  const terang = '#B0ACB6';
  const kuku = '#D8CFBF';
  const ph = t * 0.16 + fase;
  const swing = (off: number) => Math.sin(ph + off) * 10 * jalan * (1 - berlutut);
  const bob = Math.abs(Math.sin(ph)) * 5 * jalan * (1 - berlutut);
  const k = clamp(berlutut);
  const bodyY = 46 * k - bob;
  const pitch = 2.4 * k;
  const kneeX = lerp(-170, -216, k);
  const kneeY = lerp(-102, -40, k);
  const footX = lerp(-168, -120, k);
  const footY = lerp(-22, -36, k);
  const foldY = bodyY * (1 - 0.43 * k);

  // Garis kerutan kulit (tipis, transparan)
  const kerut = { stroke: INK, strokeWidth: 3, fill: 'none', opacity: 0.22, strokeLinecap: 'round' as const };

  // Belalai melengkung (goyang pelan, condong ke belakang saat berlutut).
  // Titik-titik belalai diputar makin besar semakin ke bawah, jadi bentuknya melengkung mulus.
  const trunkAng = Math.sin(t * 0.07 + fase) * 2 - 14 * k;
  const rp = (x: number, y: number): [number, number] => {
    const w = clamp((y + 290) / 230);
    const a = (trunkAng * w * Math.PI) / 180;
    const dx = x + 296;
    const dy = y + 300;
    return [-296 + dx * Math.cos(a) - dy * Math.sin(a), -300 + dx * Math.sin(a) + dy * Math.cos(a)];
  };
  const bp = (...n: number[]) => {
    const out: string[] = [];
    for (let i = 0; i < n.length; i += 2) {
      const [x, y] = rp(n[i], n[i + 1]);
      out.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return out.join(' ');
  };

  // Siluet kepala + belalai dalam satu bentuk: dahi turun mulus jadi belalai,
  // sisi belakang belalai bertemu dagu di lekukan mulut.
  const kepalaBelalai =
    'M -178 -252 C -186 -300 -190 -350 -186 -390 C -182 -424 -206 -444 -244 -446 C -282 -448 -312 -432 -326 -400 ' +
    `C ${bp(-338, -372, -348, -330, -352, -290)} ` +
    `C ${bp(-358, -230, -356, -170, -352, -120)} ` +
    `C ${bp(-350, -80, -348, -48, -340, -28)} ` +
    `C ${bp(-334, -14, -322, -8, -312, -8)} ` +
    `C ${bp(-300, -8, -294, -16, -294, -28)} ` +
    `C ${bp(-294, -56, -298, -96, -296, -140)} ` +
    `C ${bp(-294, -186, -292, -222, -288, -246)} ` +
    'C -284 -212 -262 -186 -232 -178 C -212 -174 -192 -190 -184 -216 C -180 -230 -178 -242 -178 -252 Z';

  // Bayangan silinder di bagian belalai saja
  const bayanganBelalai =
    `M ${bp(-352, -290)} ` +
    `C ${bp(-358, -230, -356, -170, -352, -120)} ` +
    `C ${bp(-350, -80, -348, -48, -340, -28)} ` +
    `C ${bp(-334, -14, -322, -8, -312, -8)} ` +
    `C ${bp(-300, -8, -294, -16, -294, -28)} ` +
    `C ${bp(-294, -56, -298, -96, -296, -140)} ` +
    `C ${bp(-294, -186, -292, -222, -288, -246)} ` +
    `C ${bp(-296, -262, -322, -284, -352, -290)} Z`;

  // Kaki tiang: meruncing ke bawah. Bagian atas tidak diberi garis tepi
  // supaya menyatu dengan badan (kaki digambar di belakang badan).
  const legCol = (lx: number, off: number, far = false) => {
    const isi =
      `M ${lx - 36} -230 L ${lx + 36} -230 L ${lx + 36} -220 C ${lx + 38} -150 ${lx + 33} -80 ${lx + 31} -30 ` +
      `C ${lx + 38} -18 ${lx + 36} 2 ${lx + 22} 3 L ${lx - 22} 3 ` +
      `C ${lx - 36} 2 ${lx - 38} -18 ${lx - 31} -30 C ${lx - 33} -80 ${lx - 38} -150 ${lx - 36} -220 Z`;
    const tepi =
      `M ${lx + 36} -220 C ${lx + 38} -150 ${lx + 33} -80 ${lx + 31} -30 ` +
      `C ${lx + 38} -18 ${lx + 36} 2 ${lx + 22} 3 L ${lx - 22} 3 ` +
      `C ${lx - 36} 2 ${lx - 38} -18 ${lx - 31} -30 C ${lx - 33} -80 ${lx - 38} -150 ${lx - 36} -220`;
    return (
      <g transform={`rotate(${swing(off)} ${lx} -205)`}>
        <path d={isi} fill={far ? gelap : 'url(#gjKaki)'} />
        <path d={tepi} fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" />
        {/* kerutan lutut & pergelangan */}
        <path d={`M ${lx - 28} -118 Q ${lx} -110 ${lx + 28} -118`} {...kerut} />
        <path d={`M ${lx - 28} -104 Q ${lx} -96 ${lx + 28} -104`} {...kerut} />
        <path d={`M ${lx - 28} -44 Q ${lx} -38 ${lx + 28} -44`} {...kerut} />
        {/* kuku */}
        {[-18, 0, 18].map((dx) => (
          <path key={dx} d={`M ${lx + dx - 8} 3 L ${lx + dx - 7} -9 Q ${lx + dx} -13 ${lx + dx + 7} -9 L ${lx + dx + 8} 3 Z`} fill={kuku} stroke={INK} strokeWidth={2} />
        ))}
      </g>
    );
  };

  const fadeLipat = clamp(k / 0.15); // 0 = kaki tiang, 1 = kaki terlipat

  const nostril = rp(-304, -12);

  return (
    <g transform={`scale(${s * hadap} ${s})`}>
      <defs>
        <linearGradient id="gjKulit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={terang} />
          <stop offset="0.38" stopColor={warna} />
          <stop offset="1" stopColor={gelap} />
        </linearGradient>
        <linearGradient id="gjKaki" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={terang} stopOpacity={0.55} />
          <stop offset="0.45" stopColor={warna} />
          <stop offset="1" stopColor={gelap} />
        </linearGradient>
        <radialGradient id="gjTelinga" cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#A9969A" />
          <stop offset="1" stopColor="#77727C" />
        </radialGradient>
      </defs>

      {/* bayangan tanah */}
      <ellipse cx={-30} cy={10} rx={345} ry={20} fill="#000" opacity={0.2} />
      <ellipse cx={-30} cy={8} rx={250} ry={11} fill="#000" opacity={0.18} />

      {/* kaki belakang sisi jauh (lebih gelap) */}
      <g transform={`translate(0 ${bodyY}) rotate(${pitch} 190 -170)`}>
        {legCol(200, Math.PI, true)}
        {/* the far front leg: a standing column while walking, but as the kneel
            completes it folds too — a straight far leg left standing beside the
            folded near leg overlapped it at the knee and broke the kneel's read.
            It fades out as a folded far leg (darker, offset behind the near fold)
            fades in. */}
        <g opacity={1 - fadeLipat}>{legCol(-126, Math.PI * 0.5, true)}</g>
        {fadeLipat > 0 ? (
          <g opacity={fadeLipat}>
            <path d="M -146 -192 L -192 -42 L -100 -38" stroke={INK} strokeWidth={58} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M -146 -192 L -192 -42 L -100 -38" stroke={gelap} strokeWidth={50} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {[-13, 0, 13].map((d) => (
              <ellipse key={d} cx={-100 + d} cy={-16} rx={6.5} ry={5} fill={kuku} stroke={INK} strokeWidth={2} />
            ))}
          </g>
        ) : null}
      </g>

      {/* kaki belakang sisi dekat */}
      <g transform={`translate(0 ${bodyY}) rotate(${pitch} 190 -170)`}>
        {legCol(172, 0)}
      </g>

      {/* kaki depan sisi dekat: kaki tiang saat berdiri/jalan, dua ruas berlutut saat melipat */}
      <g transform={`translate(0 ${foldY})`}>
        {fadeLipat < 1 ? (
          <g opacity={1 - fadeLipat}>{legCol(-168, Math.PI * 0.5)}</g>
        ) : null}
        {fadeLipat > 0 ? (
          <g opacity={fadeLipat} transform={`rotate(${swing(Math.PI * 0.5)} -168 -200)`}>
            <path d={`M -168 -200 L ${kneeX} ${kneeY} L ${footX} ${footY}`} stroke={INK} strokeWidth={62} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M -168 -200 L ${kneeX} ${kneeY} L ${footX} ${footY}`} stroke={warna} strokeWidth={54} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M -168 -200 L ${kneeX} ${kneeY} L ${footX} ${footY}`} stroke={terang} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.3} transform="translate(-10 0)" />
            {/* kerutan di lutut */}
            <path d={`M ${kneeX - 22} ${kneeY - 4} Q ${kneeX} ${kneeY + 6} ${kneeX + 22} ${kneeY - 4}`} {...kerut} />
            <path d={`M ${kneeX - 20} ${kneeY + 8} Q ${kneeX} ${kneeY + 18} ${kneeX + 20} ${kneeY + 8}`} {...kerut} />
            {/* kuku kaki depan: a horizontal row along the folded foot's
                ground-facing edge, glued to the foot end as it folds. (The old
                formula rotated the row with k into a vertical column of white
                dots floating on the foot's rear end-face at shin height.) */}
            {[-15, 0, 15].map((d) => (
              <ellipse
                key={d}
                cx={footX + d}
                cy={footY + 21}
                rx={7}
                ry={5.5}
                fill={kuku}
                stroke={INK}
                strokeWidth={2}
              />
            ))}
          </g>
        ) : null}
      </g>

      {/* badan */}
      <g transform={`translate(0 ${bodyY}) rotate(${pitch} 190 -170)`}>
        {/* ekor dengan umbai di ujung */}
        {(() => {
          const sway = Math.sin(t * 0.1 + fase) * 9;
          return (
            <g>
              <path d={`M 256 -384 Q ${284 + sway} -288 ${274 + sway * 0.4} -200`} stroke={gelap} strokeWidth={11} fill="none" strokeLinecap="round" />
              <path
                d={`M ${274 + sway * 0.4} -206 C ${262 + sway * 0.4} -190 ${260 + sway * 0.4} -168 ${268 + sway * 0.4} -150
                    C ${274 + sway * 0.4} -140 ${284 + sway * 0.4} -140 ${288 + sway * 0.4} -152
                    C ${294 + sway * 0.4} -170 ${290 + sway * 0.4} -192 ${274 + sway * 0.4} -206 Z`}
                fill="#4A4752" stroke={INK} strokeWidth={3} strokeLinejoin="round"
              />
            </g>
          );
        })()}

        {/* badan utama: punggung melengkung, pangkal paha berisi, perut turun */}
        <path
          d="M -148 -204 C -208 -206 -234 -238 -238 -306 C -241 -372 -228 -416 -192 -440 C -152 -466 -96 -474 -28 -468 C 62 -461 148 -452 208 -436 C 252 -424 272 -384 270 -322 C 268 -256 246 -214 200 -204 C 120 -188 40 -182 -30 -186 C -80 -188 -120 -194 -148 -204 Z"
          fill="url(#gjKulit)" stroke={INK} strokeWidth={6} strokeLinejoin="round"
        />
        {/* sorotan punggung */}
        <path d="M -184 -432 C -108 -460 -8 -462 128 -446 C 28 -436 -92 -434 -184 -432 Z" fill={terang} opacity={0.4} />
        {/* bayangan perut */}
        <path d="M -140 -204 C -60 -190 100 -192 200 -206 C 150 -228 20 -236 -60 -232 C -100 -230 -128 -220 -140 -204 Z" fill="#000" opacity={0.16} />
        {/* lipatan bahu & paha */}
        <path d="M -146 -420 C -112 -372 -112 -300 -140 -226" {...kerut} strokeWidth={4} />
        <path d="M 104 -430 C 160 -380 172 -290 146 -212" {...kerut} strokeWidth={4} />
        {/* kerutan kulit di badan */}
        <path d="M -40 -440 Q -20 -390 -34 -330" {...kerut} />
        <path d="M 10 -444 Q 34 -380 22 -300" {...kerut} />
        <path d="M 56 -440 Q 76 -380 64 -320" {...kerut} />
        <path d="M 196 -420 Q 226 -380 224 -330" {...kerut} />
        <path d="M 236 -380 Q 250 -340 246 -300" {...kerut} />
        <path d="M -20 -262 Q 60 -250 150 -262" {...kerut} opacity={0.15} />
        <path d="M -60 -300 Q 30 -284 130 -300" {...kerut} opacity={0.15} />

        {selimut ? (
          <g>
            {/* kain punggung: jatuh mengikuti lengkung badan */}
            <path d="M -118 -460 L 102 -446 C 112 -400 116 -340 112 -296 Q -6 -282 -128 -292 C -134 -340 -128 -400 -118 -460 Z" fill="#7A2E2E" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
            <path d="M -118 -460 L 102 -446 L 105 -414 L -121 -428 Z" fill="#C9A227" opacity={0.85} />
            {[-96, -46, 4, 54, 98].map((fx) => (
              <line key={fx} x1={fx} y1={-289 + Math.abs(fx - 0) * 0.02} x2={fx} y2={-268} stroke="#C9A227" strokeWidth={6} strokeLinecap="round" />
            ))}
          </g>
        ) : null}

        {/* kepala + telinga + gading + belalai (satu grup agar bisa geleng) */}
        <g transform={`rotate(${geleng * Math.sin(t * 0.3)} -208 -315)`}>
          {/* kepala dan belalai satu siluet */}
          <path d={kepalaBelalai} fill="url(#gjKulit)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {/* bayangan silinder belalai */}
          <path d={bayanganBelalai} fill="url(#gjKaki)" opacity={0.4} />

          {/* dahi: belahan di tengah dan dua gundukan dengan sorotan */}
          <path d="M -246 -446 Q -240 -420 -246 -392" {...kerut} />
          <path d="M -312 -418 C -296 -436 -270 -444 -244 -440" fill="none" stroke={terang} strokeWidth={7} opacity={0.5} strokeLinecap="round" />
          <path d="M -226 -436 C -208 -430 -196 -414 -192 -392" fill="none" stroke={terang} strokeWidth={5} opacity={0.35} strokeLinecap="round" />
          {/* rambut jarang di ubun-ubun */}
          {[-270, -256, -242, -228, -214].map((hx, i) => (
            <line key={hx} x1={hx} y1={-445 + Math.abs(i - 2) * 3} x2={hx - 3} y2={-454 + Math.abs(i - 2) * 3} stroke="#4A4752" strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
          ))}
          {/* tonjolan alis di atas mata */}
          <path d="M -290 -368 C -278 -358 -266 -354 -246 -356" fill="none" stroke={INK} strokeWidth={9} opacity={0.14} strokeLinecap="round" />
          <path d="M -286 -378 C -274 -370 -262 -366 -244 -368" {...kerut} />
          {/* kelenjar temporal (garis gelap di bawah mata) */}
          <path d="M -230 -332 C -226 -314 -228 -298 -234 -284" fill="none" stroke="#3A3640" strokeWidth={3} opacity={0.35} strokeLinecap="round" />
          {/* mulut: dari lekukan pangkal belalai ke belakang */}
          <path d="M -286 -238 Q -262 -214 -234 -220" fill="none" stroke={INK} strokeWidth={3.5} opacity={0.5} strokeLinecap="round" />
          {/* kerutan pipi dan pelipis */}
          <path d="M -222 -300 Q -204 -280 -204 -250" {...kerut} />
          <path d="M -236 -292 Q -218 -268 -218 -238" {...kerut} />
          <path d="M -250 -270 Q -236 -250 -238 -226" {...kerut} />

          {/* lipatan kulit di pangkal belalai dan cincin kerutan sepanjang belalai */}
          <path d={`M ${bp(-352, -312)} Q ${bp(-326, -296)} ${bp(-302, -306)}`} {...kerut} />
          <path d={`M ${bp(-355, -282)} Q ${bp(-326, -266)} ${bp(-298, -276)}`} {...kerut} opacity={0.16} />
          {[
            [-230, -356, -290], [-196, -356, -292], [-162, -355, -295], [-128, -353, -297],
            [-96, -351, -297], [-66, -347, -296], [-40, -340, -295],
          ].map(([y, x1, x2]) => (
            <path key={y} d={`M ${bp(x1 + 4, y)} Q ${bp((x1 + x2) / 2, y + 10)} ${bp(x2 - 4, y)}`} {...kerut} opacity={0.26} />
          ))}
          {/* ujung belalai: lipatan "jari" dan lubang hidung */}
          <path d={`M ${bp(-318, -12)} Q ${bp(-306, -5)} ${bp(-296, -16)}`} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} strokeLinecap="round" />
          <ellipse cx={nostril[0]} cy={nostril[1]} rx={4} ry={2.5} fill="#14161F" opacity={0.7} />

          {/* telinga besar: pangkal sempit di belakang mata, melebar menutupi bahu, ujung runcing */}
          <path
            d="M -200 -400 C -206 -424 -184 -446 -150 -446 C -112 -446 -92 -410 -90 -372 C -88 -330 -98 -286 -108 -258 C -116 -234 -128 -212 -140 -198 C -156 -214 -184 -256 -194 -310 C -198 -346 -198 -376 -200 -400 Z"
            fill="url(#gjTelinga)" stroke={INK} strokeWidth={5} strokeLinejoin="round"
          />
          {/* bagian dalam telinga (sedikit lebih kecil) dan pembuluh darah */}
          <path
            d="M -200 -400 C -206 -424 -184 -446 -150 -446 C -112 -446 -92 -410 -90 -372 C -88 -330 -98 -286 -108 -258 C -116 -234 -128 -212 -140 -198 C -156 -214 -184 -256 -194 -310 C -198 -346 -198 -376 -200 -400 Z"
            transform="translate(-146 -318) scale(0.8) translate(146 318)"
            fill="#C79DA0" opacity={0.28}
          />
          <path d="M -186 -400 C -160 -384 -138 -352 -128 -300" fill="none" stroke="#7A4F57" strokeWidth={2.5} opacity={0.5} strokeLinecap="round" />
          <path d="M -168 -418 C -140 -396 -118 -356 -112 -306" fill="none" stroke="#7A4F57" strokeWidth={2.5} opacity={0.45} strokeLinecap="round" />
          <path d="M -150 -430 C -126 -408 -106 -372 -102 -330" fill="none" stroke="#7A4F57" strokeWidth={2.5} opacity={0.4} strokeLinecap="round" />
          {/* kerutan tepi telinga */}
          <path d="M -100 -380 Q -112 -366 -108 -340" {...kerut} />
          <path d="M -102 -320 Q -114 -306 -112 -288" {...kerut} />

          {/* gading: lengkung ramping keluar dari samping pangkal belalai */}
          <path d="M -304 -240 C -344 -226 -376 -190 -384 -140 C -386 -124 -372 -120 -368 -132 C -358 -164 -334 -194 -296 -210 C -284 -218 -290 -238 -304 -240 Z" fill="#EFE6D2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -326 -226 C -354 -212 -372 -184 -378 -150" fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.6} strokeLinecap="round" />

          {/* mata kecil yang teduh, dengan kelopak, alis berkerut, dan bulu mata (di atas pangkal belalai) */}
          <g transform="translate(20 -14)">
            <path d="M -292 -334 Q -274 -346 -256 -334" fill="none" stroke={INK} strokeWidth={3} opacity={0.45} strokeLinecap="round" />
            <path d="M -296 -342 Q -274 -358 -250 -342" {...kerut} />
            <ellipse cx={-274} cy={-320} rx={11} ry={8} fill="#5A5760" />
            <ellipse cx={-274} cy={-320} rx={7} ry={6.5} fill="#2A1E16" />
            <circle cx={-277} cy={-323} r={2.6} fill="#F4F6F4" />
            <path d="M -285 -326 Q -274 -334 -262 -326" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
            <path d="M -266 -310 Q -274 -304 -284 -310" {...kerut} />
            {[-286, -278, -270].map((ex, i) => (
              <line key={ex} x1={ex} y1={-332 + i * 0.5} x2={ex - 3} y2={-339 + i} stroke={INK} strokeWidth={2} opacity={0.6} strokeLinecap="round" />
            ))}
          </g>
        </g>
      </g>
    </g>
  );
};

/** A dromedary camel, side view facing LEFT — the user's own drawing
 *  (unta-user-versi.tsx), refined against his three reference photos: the doubled
 *  ear is now ONE small rounded ear behind the jaw, the hump carries the darker
 *  fur cap of the real-camel photo, and the muzzle front is fuller with the
 *  pendulous upper lip of the 3D reference. The neck bezier was later reworked
 *  into the DEEP U of the photo and of the user's circled illustration: the
 *  throat drops steeply from the jaw and bottoms out rounded at belly height
 *  before sweeping up into the low chest (see the `garis` note below).
 *  Local geometry: feet rest on the ground line y=0; the halter ring sits at
 *  exactly (-212,-404) — S4's lead ropes tie to that point. With `beban`, a
 *  fringed blanket drapes over the hump and a strapped bundle rides on top. */
export const Unta: React.FC<{ t: number; s?: number; hadap?: 1 | -1; fase?: number; beban?: boolean }> = ({ t, s = 1, hadap = 1, fase = 0, beban = false }) => {
  const INK = '#14161F'; // this component's own ink, exactly as authored (the series INK in this file stays '#1D2033')
  const warna = '#BC8A58';
  const gelap = '#9A6F42';
  const terang = '#E3C491';
  const ph = t * 0.12 + fase;
  const bob = Math.sin(ph) * 4;
  const swing = (off: number) => Math.sin(ph + off) * 6;

  const kerut = { stroke: gelap, strokeWidth: 3.5, fill: 'none', opacity: 0.5, strokeLinecap: 'round' as const };

  // Proporsi dibangun ulang dari foto unta asli user (diukur piksel per piksel):
  // kaki panjang — tanah ke perut 224 vs kedalaman badan 175 (56:44); badan lebih
  // panjang daripada dalam (366 × 175); punuk PUNCAK TAJAM di -464, setinggi kepala,
  // dengan punggung yang menurun panjang di depannya sampai lekuk leher; leher U asli —
  // tenggorokan sejajar perut jauh ke depan, lalu menyapu naik ramping ke rahang.
  // Cincin halter tetap PERSIS di lokal (-212,-404): tali-tali S4 diarahkan ke situ.

  // Telapak berkuku dua: bantalan lebar dan datar. Pergelangan di (0,0), tapak di y=18.
  const foot = (far: boolean) => (
    <g>
      <path d="M -8 -2 L 8 -2 C 14 0 18 4 18 8 C 18 13 13 18 5 18 L -18 18 C -27 18 -32 13 -31 7 C -30 1 -18 -3 -8 -2 Z" fill={far ? gelap : warna} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      {far ? null : (
        <g stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.75}>
          <path d="M -29 7 q 4 -3 8 -1" />
          <path d="M -17 5 q 4 -3 8 -1" />
        </g>
      )}
    </g>
  );

  // Kaki depan: panjang dan ramping (atas ±38, betis ±24), lutut (karpus) menonjol
  // ke depan di tengah, kapalan lutut terlihat. Berayun dari pangkal di (lx,-205),
  // pangkalnya tersembunyi di dalam badan (kaki mulai di y=-245, perut di -219).
  const legDepan = (lx: number, off: number, far: boolean) => {
    const fill = far ? gelap : warna;
    const d = `M ${lx - 19} -245 L ${lx + 19} -245 C ${lx + 20} -190 ${lx + 17} -150 ${lx + 15} -126 C ${lx + 14} -112 ${lx + 13} -60 ${lx + 12} -24 L ${lx - 11} -24 C ${lx - 12} -55 ${lx - 13} -80 ${lx - 13} -98 C ${lx - 21} -104 ${lx - 22} -116 ${lx - 17} -126 C ${lx - 13} -140 ${lx - 15} -180 ${lx - 17} -210 C ${lx - 18} -228 ${lx - 19} -238 ${lx - 19} -245 Z`;
    return (
      <g transform={`rotate(${swing(off)} ${lx} -205)`}>
        <path d={d} fill={fill} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        {far ? null : (
          <>
            {/* kapalan lutut depan */}
            <ellipse cx={lx - 15} cy={-110} rx={5} ry={8} fill={gelap} opacity={0.55} />
            {/* kerutan lutut & pergelangan */}
            <path d={`M ${lx - 12} -124 Q ${lx} -118 ${lx + 12} -124`} {...kerut} strokeWidth={2.5} />
            <path d={`M ${lx - 10} -34 Q ${lx} -30 ${lx + 10} -34`} {...kerut} strokeWidth={2.5} />
          </>
        )}
        <g transform={`translate(${lx} -18)`}>{foot(far)}</g>
      </g>
    );
  };

  // Kaki belakang: paha menyatu dengan garis pantat, sendi tumit (hock) menekuk ke
  // belakang di tengah, lalu betis miring ke depan menuju telapak di bawah pinggul.
  const legBelakang = (lx: number, off: number, far: boolean) => {
    const fill = far ? gelap : warna;
    const d = `M ${lx - 27} -245 L ${lx + 29} -245 C ${lx + 31} -205 ${lx + 27} -165 ${lx + 21} -130 C ${lx + 19} -120 ${lx + 17} -114 ${lx + 14} -108 C ${lx + 6} -78 ${lx} -50 ${lx - 3} -24 L ${lx - 25} -24 C ${lx - 19} -55 ${lx - 13} -88 ${lx - 8} -112 C ${lx - 5} -122 ${lx - 8} -132 ${lx - 13} -142 C ${lx - 20} -175 ${lx - 24} -210 ${lx - 27} -245 Z`;
    return (
      <g transform={`rotate(${swing(off)} ${lx} -205)`}>
        <path d={d} fill={fill} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        {far ? null : (
          <>
            {/* kerutan tumit & pergelangan */}
            <path d={`M ${lx + 2} -120 Q ${lx + 12} -114 ${lx + 20} -122`} {...kerut} strokeWidth={2.5} />
            <path d={`M ${lx - 14} -34 Q ${lx - 4} -30 ${lx + 6} -34`} {...kerut} strokeWidth={2.5} />
          </>
        )}
        <g transform={`translate(${lx - 14} -18)`}>{foot(far)}</g>
      </g>
    );
  };

  // Leher U DALAM (sesuai foto asli + ilustrasi yang dilingkari user): garis tengah
  // Bezier dengan titik kendali pertama jauh ke depan dan rendah, jadi tenggorokan
  // turun curam dari rahang, membulat di titik terendahnya ≈ -229 (sejajar garis
  // perut, jauh di bawah garis punggung), lalu menyapu naik ke dada yang rendah.
  // Ujung kepala (dua titik kendali terakhir) TIDAK berubah — sambungan ke kepala
  // dan cincin halter tetap persis; sudut pangkal punggung leher dijaga tetap di
  // sudut dada badan agar tidak muncul taji segitiga di sambungan bahu.
  // Lebarnya menyempit 49 → 32 (ramping).
  const garis = [-72, -286, -250, -236, -178, -350, -205, -402];
  const bez = (u: number): [number, number] => {
    const a = 1 - u;
    return [
      a * a * a * garis[0] + 3 * a * a * u * garis[2] + 3 * a * u * u * garis[4] + u * u * u * garis[6],
      a * a * a * garis[1] + 3 * a * a * u * garis[3] + 3 * a * u * u * garis[5] + u * u * u * garis[7],
    ];
  };
  const turunan = (u: number): [number, number] => {
    const a = 1 - u;
    return [
      3 * a * a * (garis[2] - garis[0]) + 6 * a * u * (garis[4] - garis[2]) + 3 * u * u * (garis[6] - garis[4]),
      3 * a * a * (garis[3] - garis[1]) + 6 * a * u * (garis[5] - garis[3]) + 3 * u * u * (garis[7] - garis[5]),
    ];
  };
  const N = 28;
  const kiri: string[] = [];
  const kanan: string[] = [];
  const bulu: number[][] = [];
  const lipat: string[][] = [[], []];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const [cx, cy] = bez(u);
    const [dx, dy] = turunan(u);
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const hw = lerp(49, 32, Math.pow(u, 0.7));
    kiri.push(`${(cx + nx * hw).toFixed(1)} ${(cy + ny * hw).toFixed(1)}`);
    kanan.push(`${(cx - nx * hw).toFixed(1)} ${(cy - ny * hw).toFixed(1)}`);
    bulu.push([cx + nx * hw, cy + ny * hw, nx, ny]);
    lipat[0].push(`${(cx - nx * hw * 0.55).toFixed(1)} ${(cy - ny * hw * 0.55).toFixed(1)}`);
    lipat[1].push(`${(cx - nx * hw * 0.2).toFixed(1)} ${(cy - ny * hw * 0.2).toFixed(1)}`);
  }
  // ISI leher: tanpa garis tepi, dan ekor tenggorokannya DISELIPKAN ke dalam badan
  // (kanan dipotong di idx 1, lalu jalur menyelam lewat (-66,-247), (-48,-258),
  // (-60,-305) — semuanya di dalam isi badan — sebelum menutup ke pangkal punggung).
  // Dulu jalur penutupnya lurus dari kanan[0] ke kiri[0]: sudut cap-nya menonjol
  // keluar siluet badan di dekat bahu (lekuk V tajam) dan tepi tenggorokan idx 0–1
  // mencuat ±3.4 unit di bawah garis perut dekat kaki depan (stub hitam).
  const lehar = `M ${kiri.join(' L ')} L ${kanan.slice(1).reverse().join(' L ')} L -66 -247 L -48 -258 L -60 -305 Z`;
  // TEPI leher digambar sebagai dua jalur terbuka TERPISAH, sebelum badan, supaya
  // pangkalnya tertutup isi badan: tepi punggung diperpanjang 24 unit dari kiri[0]
  // searah chord pangkalnya masuk ke dalam badan (ujungnya di (-62.8,-341.6),
  // tertutup), jadi ia muncul tepat di titik sambungan badan (-85.3,-333.2);
  // tepi tenggorokan berakhir menyelam di (-66,-247), di dalam isi badan.
  const tepiPunggung = `M -62.8 -341.6 L ${kiri.join(' L ')}`;
  const tepiTenggorokan = `M ${kanan.slice(1).reverse().join(' L ')} L -66 -247`;
  const punggungLeher = `M ${kiri.slice(4).join(' L ')}`;

  return (
    <g transform={`scale(${s * hadap} ${s})`}>
      <defs>
        <linearGradient id="untaKulit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={terang} stopOpacity={0.6} />
          <stop offset="0.35" stopColor={warna} />
          <stop offset="1" stopColor={gelap} />
        </linearGradient>
        <linearGradient id="untaLeher" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={terang} stopOpacity={0.4} />
          <stop offset="0.5" stopColor={warna} />
          <stop offset="1" stopColor={gelap} />
        </linearGradient>
      </defs>

      <ellipse cx={40} cy={10} rx={295} ry={14} fill="#000" opacity={0.16} />
      <ellipse cx={40} cy={8} rx={205} ry={9} fill="#000" opacity={0.13} />

      {/* kaki: semua di belakang badan supaya pangkalnya masuk ke perut */}
      {legBelakang(238, Math.PI, true)}
      {legDepan(-14, Math.PI * 0.6, true)}
      {legBelakang(212, 0, false)}
      {legDepan(-38, Math.PI * 1.4, false)}

      <g transform={`translate(0 ${bob})`}>
        {/* ekor ikut bergoyang bersama badan: tipis, menggantung dari pantat, rumbai gelap di ujung */}
        <path d="M 270 -312 C 281 -272 283 -232 278 -196" stroke={gelap} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M 278 -200 C 270 -184 269 -168 275 -154 C 278 -147 285 -147 287 -155 C 290 -168 287 -186 278 -200 Z" fill="#6E5138" stroke={INK} strokeWidth={3} strokeLinejoin="round" />

        {/* leher dulu, di belakang badan: isi tanpa garis tepi, lalu kedua tepinya
            sebagai jalur terbuka yang pangkalnya tertutup isi badan */}
        <path d={lehar} fill="url(#untaLeher)" stroke="none" />
        <path d={tepiPunggung} stroke={INK} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d={tepiTenggorokan} stroke={INK} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d={punggungLeher} stroke={gelap} strokeWidth={9} fill="none" opacity={0.18} strokeLinecap="round" strokeLinejoin="round" />
        {/* kerutan memanjang di tenggorokan dan leher bawah */}
        <path d={`M ${lipat[0].slice(3, 15).join(' L ')}`} {...kerut} opacity={0.3} strokeLinejoin="round" />
        <path d={`M ${lipat[1].slice(2, 12).join(' L ')}`} {...kerut} opacity={0.22} strokeLinejoin="round" />
        {/* surai pendek di punggung leher */}
        {bulu.filter((_, i) => i >= 6 && i <= N - 4 && i % 3 === 0).map((b, i) => (
          <line key={i} x1={b[0]} y1={b[1]} x2={b[0] + b[2] * 4 + 1} y2={b[1] + b[3] * 4 - 2} stroke={gelap} strokeWidth={2.6} strokeLinecap="round" opacity={0.45} />
        ))}

        {/* badan: panjang dan tidak dalam — dada di kiri, pantat membulat di kanan,
            dan SATU punuk berpuncak jelas setinggi kepala.
            ISI dan GARIS TEPI digambar terpisah. Kubik terakhir keduanya kini
            berakhir TEPAT di pangkal tepi punggung leher (-85.3,-333.2) dengan
            arah akhir (-0.94,0.35) — persis arah chord tepi leher di pangkalnya —
            jadi punggung leher mengalir tangensial masuk ke lekuk bahu dalam satu
            sapuan halus, tanpa sudut dan tanpa lekuk V. (Sebelumnya garis tepi
            berhenti di (-81.5,-319.8) — titik itu jatuh di garis penutup pangkal
            leher dengan arah hampir berlawanan, membentuk jepit tajam.) Dari
            titik sambungan itu ISI menyelam ke dalam leher menuju (-82,-240),
            jadi tidak ada garis hitam melintang di sambungan mana pun. */}
        <path
          d="M -82 -240 C -55 -227 10 -218 60 -219 C 120 -220 165 -221 198 -227 C 232 -232 252 -224 262 -196 C 274 -164 279 -262 274 -318 C 270 -352 256 -372 232 -383 C 214 -392 196 -408 184 -430 C 172 -452 152 -463 124 -464 C 100 -464 78 -453 62 -435 C 48 -419 40 -409 26 -407 C 12 -405 -6 -400 -24 -394 C -52.5 -384.5 -57.2 -343.6 -85.3 -333.2 C -88 -300 -86 -268 -82 -240 Z"
          fill="url(#untaKulit)" stroke="none"
        />
        <path
          d="M -82 -240 C -55 -227 10 -218 60 -219 C 120 -220 165 -221 198 -227 C 232 -232 252 -224 262 -196 C 274 -164 279 -262 274 -318 C 270 -352 256 -372 232 -383 C 214 -392 196 -408 184 -430 C 172 -452 152 -463 124 -464 C 100 -464 78 -453 62 -435 C 48 -419 40 -409 26 -407 C 12 -405 -6 -400 -24 -394 C -52.5 -384.5 -57.2 -343.6 -85.3 -333.2"
          fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round"
        />
        {/* perut terang */}
        <path d="M -60 -230 C 10 -219 130 -218 185 -226 C 120 -210 -10 -211 -60 -230 Z" fill={terang} opacity={0.35} />
        {/* topi bulu gelap di puncak punuk (foto unta asli: bulu punuk lebih gelap) */}
        <path d="M 82 -454 C 104 -464 146 -464 170 -451" stroke={gelap} strokeWidth={13} fill="none" opacity={0.32} strokeLinecap="round" />
        {/* sorotan lereng depan punuk */}
        <path d="M 76 -428 C 88 -446 104 -455 120 -457 C 102 -449 88 -438 80 -418 Z" fill={terang} opacity={0.35} />
        {/* garis bahu dan paha */}
        <path d="M -52 -352 C -62 -312 -60 -264 -46 -230" {...kerut} />
        <path d="M 200 -336 C 218 -296 220 -252 206 -224" {...kerut} />
        {/* tulang rusuk (samar) */}
        <path d="M 16 -300 C 12 -282 14 -264 20 -250" {...kerut} opacity={0.25} />
        <path d="M 48 -302 C 44 -284 46 -264 52 -248" {...kerut} opacity={0.25} />

        {beban ? (
          <g>
            {/* tali perut dari kain turun ke bawah perut */}
            <path d="M 54 -318 C 50 -282 49 -252 52 -226" stroke="#54382A" strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d="M 194 -318 C 198 -282 199 -252 196 -228" stroke="#54382A" strokeWidth={6} fill="none" strokeLinecap="round" />
            {/* kain pelana menutupi punuk, jatuh ke sisi badan */}
            <path d="M 38 -404 C 52 -442 84 -466 124 -467 C 164 -468 196 -448 210 -408 L 220 -318 Q 124 -300 28 -316 Z" fill="#7A2E2E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 28 -316 Q 124 -300 220 -318" stroke="#C9A227" strokeWidth={5} fill="none" strokeLinecap="round" />
            {[46, 76, 106, 136, 166, 196].map((fx) => (
              <line key={fx} x1={fx} y1={-307 + Math.abs(fx - 124) * 0.03} x2={fx} y2={-293 + Math.abs(fx - 124) * 0.03} stroke="#C9A227" strokeWidth={4} strokeLinecap="round" />
            ))}
            {/* bungkusan di atas punuk, diikat tali — duduk menindih kain */}
            <rect x={74} y={-505} width={100} height={44} rx={10} fill="#8A6A44" stroke={INK} strokeWidth={4} />
            <line x1={74} y1={-483} x2={174} y2={-483} stroke="#54382A" strokeWidth={4} />
            <line x1={124} y1={-505} x2={124} y2={-461} stroke="#54382A" strokeWidth={4} />
            {/* tikar gulung di atasnya */}
            <rect x={94} y={-519} width={60} height={16} rx={8} fill="#7A2E2E" stroke={INK} strokeWidth={3.5} />
          </g>
        ) : null}

        {/* telinga: SATU telinga kecil bulat di belakang tengkorak, pangkalnya tertutup kepala */}
        <path d="M -194 -432 C -200 -447 -194 -459 -184 -459 C -176 -459 -172 -448 -176 -437 C -178 -430 -181 -424 -184 -421 Z" fill={warna} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M -189 -434 C -192 -444 -189 -452 -184 -453 C -180 -452 -179 -444 -181 -436 Z" fill={gelap} opacity={0.65} />

        {/* kepala: SATU siluet utuh yang mengalir dari leher, dan kini PANJANG
            seperti kepala unta asli di foto referensi (dulu terlalu pendek dan
            kotak: panjang 128 vs dalam 100, rasio 1.28; foto ±1.9–2.0). Sekarang
            panjang tengkorak–moncong 190, jarak mata–moncong 95 (dulu 62), wajah
            panjang dan menyempit ke moncong di (-367,-389). Sambungan ke leher
            TIDAK berubah: garis tepi mulai di sudut belakang leher (-176.6,-416.7)
            dengan arah awal yang sama, dan rahang panjang menyapu kembali ke
            titik temu rahang–tenggorokan yang sama (-233.5,-350.5) dengan arah
            tiba yang sama (0.95,0.32). ISI dan GARIS TEPI tetap terpisah; isi
            menutup lewat kurva penghubung lama yang seluruhnya di dalam pita
            leher. Cincin halter tetap PERSIS di (-212,-404) — wajah memanjang
            ke depan mengelilingi titik tetap itu, tali-tali dipasang ulang. */}
        <path
          d="M -176.6 -416.7 C -179 -427 -180 -439 -188 -449 C -225 -457 -285 -449 -330 -424 C -352 -410 -364 -400 -367 -389 C -369 -379 -365 -368 -356 -361 C -320 -354 -262 -360.1 -233.5 -350.5 C -225 -375 -200 -398 -176.6 -416.7 Z"
          fill={warna} stroke="none"
        />
        <path
          d="M -176.6 -416.7 C -179 -427 -180 -439 -188 -449 C -225 -457 -285 -449 -330 -424 C -352 -410 -364 -400 -367 -389 C -369 -379 -365 -368 -356 -361 C -320 -354 -262 -360.1 -233.5 -350.5"
          fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round"
        />
        {/* moncong lebih terang dan bantalan hidung gelap */}
        <ellipse cx={-357} cy={-377} rx={12} ry={9} fill={terang} opacity={0.5} />
        <ellipse cx={-360} cy={-387} rx={10} ry={7} fill="#6E5A4C" opacity={0.6} transform="rotate(-14 -360 -387)" />
        {/* garis rahang: menyusuri sisi bawah rahang yang panjang, berhenti sebelum sambungan tenggorokan */}
        <path d="M -338 -369 C -310 -364 -282 -361.5 -262 -360.5" {...kerut} opacity={0.4} />
        {/* garis mulut panjang mengikuti rahang, sudutnya agak naik */}
        <path d="M -362 -366 C -334 -363 -300 -361 -273 -359.5 C -266 -359 -261 -360.5 -260 -364" stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" opacity={0.75} />
        {/* bibir bawah yang menggantung, di bawah garis mulut bagian depan */}
        <path d="M -357 -361 C -351 -355 -344 -353 -338 -354" stroke={INK} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.55} />
        <path d="M -364 -371 q 3 6 1 11" stroke={INK} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.6} />
        {/* lubang hidung: celah koma memanjang di atas moncong */}
        <path d="M -361 -394 q 7 -3.5 12.5 1.5" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.9} />
        {/* halter: ikat hidung di moncong baru, tali pipi panjang ke cincin PERSIS di (-212,-404) */}
        <path d="M -347 -404 C -343 -387 -343 -370 -346 -357" stroke="#7A2E2E" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M -346 -381 L -212 -404 L -196 -422" stroke="#7A2E2E" strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M -211 -398 C -205 -382 -200 -368 -197 -358" stroke="#7A2E2E" strokeWidth={4} fill="none" strokeLinecap="round" />
        <circle cx={-212} cy={-404} r={5.5} fill="none" stroke="#54382A" strokeWidth={3.5} />
        {/* mata besar di bawah tonjolan alis, kini di tengah kepala yang panjang */}
        <path d="M -284 -428 Q -272 -436 -260 -428" stroke={gelap} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
        <ellipse cx={-272} cy={-418} rx={7} ry={6.3} fill="#2A1A10" />
        <circle cx={-274} cy={-420.5} r={2} fill="#F4F6F4" />
        <path d="M -281 -421 Q -272 -428 -263 -421" stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" />
        <path d="M -280 -423 l -3 -2 M -275 -426 l -2 -3 M -269 -426 l -1 -3" stroke={INK} strokeWidth={1.5} fill="none" strokeLinecap="round" opacity={0.7} />
      </g>
    </g>
  );
};

/** One small bird in flight, facing LEFT: a rounded body, a flapping wing, and —
 *  when `batu` — a tiny baked-clay stone held in its claws. About 64 long. */
export const Burung: React.FC<{ x: number; y: number; s?: number; t: number; fase?: number; batu?: boolean }> = ({ x, y, s = 1, t, fase = 0, batu = false }) => {
  // A real flap cycle: both wings are drawn LEVEL and rotate around the shoulder
  // through a wide up→level→down arc (±55° near wing; the far wing sweeps ±38° a
  // fraction behind it), so the tip travels from high above the back to below the
  // belly line. The old wing was drawn pointing up and only wobbled between "up"
  // and "steeper up" — it never came down, and read as a stiff fin. The body bobs
  // a little against the stroke (up as the wings press down), and `fase` keeps
  // every bird in a flock out of sync with its neighbours.
  const ph = t * 0.62 + fase;
  const sayap = Math.sin(ph) * 55;
  const sayapJauh = Math.sin(ph - 0.45) * 38;
  const bob = Math.sin(ph) * 3;
  return (
    <g transform={`translate(${x} ${y + bob * s}) scale(${s})`}>
      {/* far wing, behind the body: the same stroke, smaller sweep, a touch late */}
      <g transform={`rotate(${sayapJauh} 4 -4)`}>
        <path d="M 4 -5 Q -12 -15 -32 -13 Q -18 -1 0 3 Z" fill="#33566B" opacity={0.8} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      </g>
      {/* tail fan */}
      <path d="M 22 -2 L 44 -10 L 42 6 L 24 8 Z" fill="#33566B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      {/* body */}
      <ellipse cx={0} cy={0} rx={27} ry={14} fill="#46687E" stroke={INK} strokeWidth={3.5} />
      <ellipse cx={-4} cy={5} rx={17} ry={8} fill="#C8D8DE" opacity={0.85} />
      {/* head and beak */}
      <circle cx={-26} cy={-7} r={10.5} fill="#46687E" stroke={INK} strokeWidth={3.5} />
      <path d="M -36 -8 L -48 -4 L -36 -1 Z" fill="#C9A227" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx={-29} cy={-9} r={2.4} fill="#14161F" />
      {/* near wing, flapping: drawn level, sweeping up and down around the shoulder */}
      <g transform={`rotate(${sayap} -2 -6)`}>
        <path d="M -2 -8 Q -24 -19 -47 -15 Q -36 -2 -14 3 Q -5 1 -2 -8 Z" fill="#33566B" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      </g>
      {batu ? (
        <g>
          <line x1={-4} y1={12} x2={-6} y2={24} stroke={INK} strokeWidth={3} />
          <line x1={6} y1={12} x2={5} y2={24} stroke={INK} strokeWidth={3} />
          {/* the SAME irregular cracked hexagon as the falling stones in BatuJatuh
              (was a perfect trapezoid that read as a brown flower-pot at S15's scale) */}
          <path d="M -14 35 L -4.9 22 L 8.1 25.9 L 12 38.9 L 1.6 48 L -10.1 44.1 Z" fill="#8A4A38" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M -7.5 30.4 L -1 36.6 L 5.2 29.6" stroke="#5E2F22" strokeWidth={2.4} fill="none" />
        </g>
      ) : null}
    </g>
  );
};

/** A flock: `n` birds in a loose group around (0,0), each with its own flap phase and
 *  bob. The caller moves the group across the sky. */
export const Kawanan: React.FC<{ t: number; n?: number; s?: number; batu?: boolean; seed?: number }> = ({ t, n = 9, s = 1, batu = false, seed = 3 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const bx = (rnd(seed, i) - 0.5) * 560;
      const by = (rnd(seed + 7, i) - 0.5) * 260 + Math.sin(t * 0.11 + i * 1.7) * 12;
      const bs = (0.75 + rnd(seed + 13, i) * 0.6) * s;
      return <Burung key={i} x={bx} y={by} s={bs} t={t} fase={i * 1.31} batu={batu} />;
    })}
  </g>
);

/** Falling stones: a field of small baked-clay stones slanting down with speed
 *  streaks. `rapat` (0..1) sets how many show. Stones are dark red-brown with a
 *  crack line — sijjil, baked clay.
 *  When `burung` (the flock's bird positions, in the caller's world coords) is
 *  given, every stone spawns at a bird's feet and falls from there — the rain
 *  visibly comes FROM the flock. (Without it the stones used to spawn at random
 *  x across the full width, raining from an empty sky hundreds of px from the
 *  nearest bird.) S17's macro insert calls it without `burung`, unchanged. */
export const BatuJatuh: React.FC<{ t: number; n?: number; rapat?: number; s?: number; burung?: { x: number; y: number }[] }> = ({ t, n = 42, rapat = 1, s = 1, burung }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      if (i / n > rapat) return null;
      const speed = 30 + (i % 5) * 5;
      let x: number;
      let y: number;
      if (burung && burung.length > 0) {
        const b = burung[i % burung.length];
        const fallH = Math.max(240, 1640 - b.y);
        x = b.x + (rnd(97, i) - 0.5) * 44;
        y = b.y + ((rnd(101, i) * fallH + t * speed) % fallH);
      } else {
        x = rnd(97, i) * 1900 - 420;
        y = ((rnd(101, i) * 1500 + t * speed) % 1750) - 160;
      }
      const r = (8 + rnd(103, i) * 7) * s;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${(rnd(107, i) - 0.5) * 50})`}>
          <line x1={6} y1={-r * 3.4} x2={2} y2={-r * 1.1} stroke="#E8DCC8" strokeWidth={3.5} opacity={0.4} strokeLinecap="round" />
          <path d={`M ${-r} 0 L ${-r * 0.3} ${-r} L ${r * 0.7} ${-r * 0.7} L ${r} ${r * 0.3} L ${r * 0.2} ${r} L ${-r * 0.7} ${r * 0.7} Z`} fill="#8A4A38" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d={`M ${-r * 0.5} ${-r * 0.2} L 0 ${r * 0.2} L ${r * 0.4} ${-r * 0.3}`} stroke="#5E2F22" strokeWidth={2.4} fill="none" />
        </g>
      );
    })}
  </g>
);

/** One green leaf with caterpillar holes (the verse-5 motif), drawn with even-odd
 *  holes so the sky shows through them. About 110 long. */
export const Daun: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path
      fillRule="evenodd"
      d="M -55 0 Q -30 -38 12 -40 Q 52 -40 58 0 Q 52 38 10 40 Q -32 38 -55 0 Z
         M -22 -12 a 9 9 0 1 0 0.1 0 Z M 14 8 a 7 7 0 1 0 0.1 0 Z M 26 -18 a 6 6 0 1 0 0.1 0 Z"
      fill="#5E8F4C"
      stroke={INK}
      strokeWidth={4}
      strokeLinejoin="round"
    />
    <path d="M -50 0 Q 0 -6 54 0" stroke="#3A5F2C" strokeWidth={3.5} fill="none" strokeLinecap="round" />
    <path d="M 56 0 Q 72 -4 80 -14" stroke="#3A5F2C" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

/** Leaves drifting down and settling (the verse-5 motif over the empty field).
 *  No longer staged anywhere — S19 flies DaunBeterbangan since round 4; kept as
 *  the earlier cut of the motif. */
export const DaunJatuh: React.FC<{ t: number; n?: number }> = ({ t, n = 8 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x0 = 120 + rnd(131, i) * 860;
      const fall = clamp((t - i * 7) / 90);
      const y = lerp(420, 1470 + rnd(137, i) * 60, fall * fall * (3 - 2 * fall));
      const x = x0 + Math.sin(t * 0.05 + i * 2.1) * 26 * (1 - fall * 0.6);
      const rot = Math.sin(t * 0.07 + i * 1.9) * 32 * (1 - fall) + rnd(139, i) * 50 - 25;
      return <Daun key={i} x={x} y={y} s={0.85 + rnd(141, i) * 0.5} rot={rot} />;
    })}
  </g>
);

// ------------------------------------------------------------------ rebuilt leaf
// A rebuilt "eaten leaf" (copied into the episode from the daun-tes direction
// tests, variant C, which the user picked for S19): the outline is sampled
// point-by-point with seeded jitter and concave BITE notches bitten into its
// edges; the holes are irregular blobs cut with even-odd so the background shows
// through (no rims, no perfect circles — the old Daun above is one cloned oval
// with three identical round holes). Every leaf is unique: size profile, bites,
// hole count/placement, and colour (healthy green → yellowing → dry) all come
// from `seed`. Pure function of the seed — identical on every frame, so nothing
// flickers.

type Pt = [number, number];

export type HoleSpec = { cx: number; cy: number; pts: Pt[] };
export type LeafSpec = {
  outline: string;
  holes: HoleSpec[];
  vein: string;
  sideVeins: string[];
  stem: string;
  fill: string;
  veinColor: string;
};

const LEAF_M = 18; // samples per edge
const LEAF_HALF_W = 34;
const leafProfile = (u: number) => Math.sin(Math.PI * Math.pow(u, 0.78));

/** Smooth closed path through points (midpoint quadratic technique). */
const smoothClosed = (pts: Pt[]): string => {
  const n = pts.length;
  if (n < 3) return '';
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]);
  let d = `M ${m0[0].toFixed(1)} ${m0[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const m = mid(p, pts[(i + 1) % n]);
    d += ` Q ${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return d + ' Z';
};

const LEAF_PALETTES: { fill: string; vein: string }[] = [
  { fill: '#5E8F4C', vein: '#33512A' }, // healthy greens
  { fill: '#639A50', vein: '#33512A' },
  { fill: '#598B47', vein: '#2E4A24' },
  { fill: '#6B9A52', vein: '#38542A' },
  { fill: '#84A34E', vein: '#4A5526' }, // yellow-greens
  { fill: '#9AA24B', vein: '#565A26' },
  { fill: '#ABA054', vein: '#6B5E2A' }, // yellowing
  { fill: '#B08D4E', vein: '#715826' }, // dry
];

export const makeLeaf = (seed: number, health?: number): LeafSpec => {
  // ---- bites bitten into the edges -------------------------------------------
  const nb = Math.floor(rnd(seed, 90) * 3.4); // 0..3
  const bites = Array.from({ length: nb }).map((_, b) => ({
    edge: rnd(seed, 91 + b * 3) < 0.5 ? 0 : 1, // 0 top, 1 bottom
    u: 0.18 + rnd(seed, 92 + b * 3) * 0.64,
    depth: 6 + rnd(seed, 93 + b * 3) * 9,
    sigma: 0.05 + rnd(seed, 94 + b * 3) * 0.05,
  }));
  const edgeScale = [0.92 + rnd(seed, 95) * 0.16, 0.92 + rnd(seed, 96) * 0.16];

  const edgePoint = (edge: 0 | 1, j: number): Pt => {
    const u = j / LEAF_M;
    const x = lerp(-58, 58, u);
    let y = (edge === 0 ? -1 : 1) * LEAF_HALF_W * leafProfile(u) * edgeScale[edge];
    if (j > 0 && j < LEAF_M) y *= 1 + (rnd(seed, (edge === 0 ? 200 : 300) + j) - 0.5) * 0.13;
    for (const b of bites) {
      if (b.edge !== edge) continue;
      const fall = Math.exp(-((u - b.u) * (u - b.u)) / (2 * b.sigma * b.sigma));
      const mag = Math.max(1.2, Math.abs(y) - b.depth * fall);
      y = Math.sign(y) * mag;
    }
    return [x, y];
  };

  const pts: Pt[] = [];
  for (let j = 0; j <= LEAF_M; j++) pts.push(edgePoint(0, j));
  for (let j = LEAF_M - 1; j >= 1; j--) pts.push(edgePoint(1, j));
  const outline = smoothClosed(pts);

  // ---- irregular holes ---------------------------------------------------------
  const nh = 2 + Math.floor(rnd(seed, 50) * 4); // 2..5
  const holes: HoleSpec[] = Array.from({ length: nh }).map((_, h) => {
    const u = 0.16 + rnd(seed, 60 + h * 3) * 0.66;
    const cx = lerp(-58, 58, u);
    const maxOff = Math.max(3, LEAF_HALF_W * leafProfile(u) * 0.5);
    const cy = (rnd(seed, 61 + h * 3) * 2 - 1) * maxOff;
    const r = 5 + rnd(seed, 62 + h * 3) * 6.5;
    const blob: Pt[] = Array.from({ length: 7 }).map((_, k) => {
      const a = (k / 7) * Math.PI * 2 + (rnd(seed, 100 + h * 10 + k) - 0.5) * 0.6;
      const rad = r * (0.68 + rnd(seed, 120 + h * 10 + k) * 0.6);
      return [Math.cos(a) * rad, Math.sin(a) * rad] as Pt;
    });
    return { cx, cy, pts: blob };
  });

  // ---- veins -------------------------------------------------------------------
  const vc = (rnd(seed, 400) - 0.5) * 10;
  const vein = `M -55 0 Q 0 ${vc.toFixed(1)} 56 0`;
  const sideVeins: string[] = Array.from({ length: 4 }).map((_, k) => {
    const u = 0.22 + k * 0.17;
    const x = lerp(-55, 56, u);
    const y0 = 2 * (1 - u) * u * vc;
    const dir = (k % 2 === 0 ? -1 : 1) * (rnd(seed, 410 + k) < 0.25 ? -1 : 1);
    const ex = x + 8 + rnd(seed, 420 + k) * 10;
    const ey = y0 + dir * LEAF_HALF_W * leafProfile(u) * (0.5 + rnd(seed, 430 + k) * 0.25);
    return `M ${x.toFixed(1)} ${y0.toFixed(1)} Q ${((x + ex) / 2).toFixed(1)} ${((y0 + ey) / 2 + dir * 2).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  });

  const stem = `M -56 0 Q -66 ${(-2 - rnd(seed, 440) * 5).toFixed(1)} -74 ${(-5 - rnd(seed, 441) * 7).toFixed(1)}`;

  const hh = health ?? rnd(seed, 77);
  const pal =
    hh < 0.5
      ? LEAF_PALETTES[Math.floor(rnd(seed, 78) * 4)]
      : hh < 0.72
        ? LEAF_PALETTES[4 + Math.floor(rnd(seed, 78) * 2)]
        : hh < 0.88
          ? LEAF_PALETTES[6]
          : LEAF_PALETTES[7];

  return { outline, holes, vein, sideVeins, stem, fill: pal.fill, veinColor: pal.vein };
};

/** One hole's path at a growth scale (0 = not yet eaten, 1 = full size). */
export const holePath = (hole: HoleSpec, scale: number): string => {
  if (scale <= 0.02) return '';
  const pts = hole.pts.map(([x, y]) => [hole.cx + x * scale, hole.cy + y * scale] as Pt);
  return smoothClosed(pts);
};

/** The rebuilt leaf, drawn around its centre. Local size ≈ 116 × 68 plus stem.
 *  `uid` must be unique per instance on the page (it names the clip path). */
export const DaunBaru: React.FC<{
  seed: number;
  uid: string;
  health?: number;
  /** per-hole growth 0..1 (holes appear one by one). Default all 1. */
  holeScales?: number[];
}> = ({ seed, uid, health, holeScales }) => {
  const spec = makeLeaf(seed, health);
  const holeDs = spec.holes.map((h, i) => holePath(h, holeScales?.[i] ?? 1)).filter((d) => d !== '');
  const fillD = holeDs.length ? `${spec.outline} ${holeDs.join(' ')}` : spec.outline;
  const cid = `db-${uid}`;
  return (
    <g>
      <defs>
        <clipPath id={cid}>
          <path d={fillD} clipRule="evenodd" />
        </clipPath>
      </defs>
      {/* body — holes are real cut-outs, the background shows through */}
      <path d={fillD} fillRule="evenodd" fill={spec.fill} />
      {/* soft light + veins, clipped to the leaf minus its holes */}
      <g clipPath={`url(#${cid})`}>
        <ellipse cx={-6} cy={-13} rx={32} ry={12} fill="#FFFFFF" opacity={0.05} transform="rotate(-8)" />
        <path d={spec.vein} stroke={spec.veinColor} strokeWidth={3} fill="none" opacity={0.55} strokeLinecap="round" />
        {spec.sideVeins.map((d, i) => (
          <path key={i} d={d} stroke={spec.veinColor} strokeWidth={1.7} fill="none" opacity={0.35} strokeLinecap="round" />
        ))}
      </g>
      {/* a whisper of dried edge around each hole — no hard rim */}
      {holeDs.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#65491F" strokeWidth={1.6} opacity={0.4} />
      ))}
      {/* silhouette */}
      <path d={spec.outline} fill="none" stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
      <path d={spec.stem} stroke={spec.veinColor} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Leaves on the wind (S19's staging, the daun-tes variant C the user picked):
 *  fourteen rebuilt eaten leaves crossing the empty field at mixed depths —
 *  small and pale far away, large near the camera — each spinning and tumbling
 *  on its own crossing path. `t` is the shot-local frame. */
export const DaunBeterbangan: React.FC<{ t: number }> = ({ t }) => {
  const f = t;
  const leaves = Array.from({ length: 14 })
    .map((_, i) => {
      const seed = 3000 + i * 23;
      const d = rnd(seed, 1); // depth: 0 far, 1 near
      const s = lerp(0.5, 1.8, d);
      const speed = lerp(6.5, 12, rnd(seed, 2));
      const off = rnd(seed, 3) * 1300;
      const x = -120 + ((off + f * speed) % 1320);
      const ph = rnd(seed, 5) * Math.PI * 2;
      const y =
        480 +
        rnd(seed, 4) * 760 +
        Math.sin(f * 0.05 + ph) * 64 +
        Math.cos(f * 0.023 + ph * 1.7) * 40 +
        f * lerp(0.3, 0.9, rnd(seed, 6));
      const rot = rnd(seed, 7) * 360 + f * (rnd(seed, 8) < 0.5 ? -1 : 1) * lerp(1.0, 2.4, rnd(seed, 9));
      const flipRaw = Math.cos(f * lerp(0.07, 0.13, rnd(seed, 10)) + ph * 2);
      const sy = Math.abs(flipRaw) < 0.28 ? 0.28 * Math.sign(flipRaw || 1) : flipRaw;
      const health = i === 4 ? 0.82 : i === 9 ? 0.95 : i === 12 ? 0.78 : undefined;
      return { seed, i, x, y, rot, s, sy, d, health };
    })
    .sort((a, b) => a.d - b.d); // far leaves drawn first
  return (
    <g>
      {leaves.map((L) => (
        <g
          key={L.i}
          opacity={lerp(0.82, 1, L.d).toFixed(2)}
          transform={`translate(${L.x.toFixed(1)} ${L.y.toFixed(1)}) rotate(${L.rot.toFixed(1)}) scale(${L.s.toFixed(2)} ${(L.s * L.sy).toFixed(2)})`}
        >
          <DaunBaru seed={L.seed} uid={`s19-${L.i}`} health={L.health} />
        </g>
      ))}
    </g>
  );
};
