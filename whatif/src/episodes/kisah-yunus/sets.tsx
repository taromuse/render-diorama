import React from 'react';
import { clamp, lerp, rnd } from '../../engine';

// Sets and creatures for "Kisah Nabi Yunus dan Ikan Besar" — a story episode in a native
// 1080x1920 world (shots frame it with camV). HARD RULE for this episode: Nabi Yunus is
// NEVER drawn — no body, face, silhouette or shadow-figure. His presence is footprints,
// the departing ship, and a soft light in the darkness. Ordinary people (sailors, the
// townspeople of Niniwe) are simple generic robed figures drawn here. No angels, no
// depiction of Allah: His answer is light and a calm sea.

export const INK = '#1D2033';
const SAND = '#E7CD97';
const SAND_D = '#D3B478';
const STONE = '#D9B98A';
const STONE_D = '#BE9C66';
const STONE_L = '#EBD3A4';

/** A soft round glow (the light in the darkness; the resting light on the shore). */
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
    <circle cx={x} cy={y} r={r * 0.16} fill="#FFF8E2" opacity={0.9 * kuat} />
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
 * A simple robed figure (a sailor, a townsman) — drawn with its feet ON the ground line y,
 * about 470*s tall. Poses: 'berdiri' (arms down), 'silang' (arms down, stern stance),
 * 'belakang' (back view, walking away), 'pegang' (one arm forward, gripping),
 * 'angkat' (both arms raised), 'tunduk' (head bowed, arms down).
 * Every pose ends in a visible mitten hand (Tangan) joined to its sleeve — no bare
 * discs floating on the robe. The hanging sleeves are BUILT INTO the body's
 * silhouette: the outline rolls out over the shoulder, runs down the sleeve's
 * outer edge to the wrist and steps back in to the gown, so the sleeve is part of
 * the one continuous contour (no separate arm stroke, no plank stuck to the
 * figure's side) — AND an ink seam line runs along the sleeve's INNER edge, from
 * the armpit down to the wrist, so the sleeve is clearly delineated from the
 * torso instead of blending into the robe (the user's explicit ask). The hands
 * sit at the robe's outer left/right edges and read against the background
 * instead of melting into the gown's front; only the gripping arm of 'pegang'
 * and the raised arms of 'angkat' leave the sides, both join at the shoulder,
 * and both carry the same seam along the edge that meets the torso.
 * `surban` gives a headcloth band; sailors wear a waist sash instead.
 */
export const Figur: React.FC<{
  x: number; y: number; s?: number; baju?: string; bajuGelap?: string; kulit?: string;
  pose?: 'berdiri' | 'silang' | 'belakang' | 'pegang' | 'angkat' | 'tunduk';
  hadap?: 1 | -1; surban?: boolean; ikat?: string; bayangan?: number;
}> = ({ x, y, s = 1, baju = '#A9805A', bajuGelap = '#8A6844', kulit = '#DFAF7E', pose = 'berdiri', hadap = 1, surban = true, ikat = '#7A4A2E', bayangan = 1 }) => {
  const back = pose === 'belakang';
  const headTilt = pose === 'tunduk' ? 14 : 0;
  // Which sides carry a hanging sleeve built into the body's silhouette: every
  // standing pose ('berdiri', 'silang', 'tunduk', 'belakang') on both sides;
  // 'pegang' only on the non-gripping side; 'angkat' on neither (both arms up).
  const sleeveOn = (side: 1 | -1): boolean => {
    if (pose === 'angkat') return false;
    if (pose === 'pegang') return side !== hadap;
    return true;
  };
  // The body's side contours. Right: travelled DOWN from the shoulder corner
  // (54,-368) to the hem corner (74,-6) — with a sleeve it rolls out over the
  // shoulder (no notch, no abrupt start), runs down the sleeve's outer edge to
  // the wrist, then steps back in to the gown's side. Left: the same contour
  // travelled UP from the hem corner (-74,-6) to the shoulder corner (-54,-368).
  // Either way the sleeve lies INSIDE the one continuous outer silhouette: the
  // torso's side line never runs between the sleeve and the body.
  const contourR = sleeveOn(1)
    ? 'Q 65 -369 70 -345 L 82 -250 L 78 -168 L 66 -147 L 74 -6'
    : 'L 74 -6';
  const contourL = sleeveOn(-1)
    ? 'L -66 -147 L -78 -168 L -82 -250 L -70 -345 Q -65 -369 -54 -368'
    : 'L -54 -368';
  const bodyPath = `M -54 -368 Q 0 -384 54 -368 ${contourR} Q 0 8 -74 -6 ${contourL} Z`;
  // the soft shade follows the same right contour, sleeve included
  const shadePath = `M 14 -376 Q 34 -372 54 -368 ${contourR} Q 40 2 18 4 Z`;
  // The free arms — the raised arms of 'angkat' and the gripping arm of 'pegang'
  // — stay stroked sleeves, but both join the body AT the shoulder: 'angkat' arms
  // are drawn BEHIND the body so they grow out of the shoulder corner with no
  // cap sitting on the outline, and the 'pegang' arm starts buried inside the
  // torso (its round cap fully covered) and exits through the shoulder side.
  const armPath = (side: 1 | -1): string => {
    if (pose === 'angkat') {
      return `M ${side * 52} -352 L ${side * 96} -428 L ${side * 118} -486`;
    }
    // 'pegang', the gripping side only
    return `M ${side * 40} -338 L ${side * 104} -316 L ${side * 138} -288`;
  };
  const arm = (side: 1 | -1) => (
    <path d={armPath(side)} stroke={baju} strokeWidth={25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  );
  // The sleeve seam: an ink line (INK, 4.5 — the robe outline's own weight) along
  // the arm's INNER boundary, where the sleeve meets the torso, so the sleeve
  // never blends into the robe. Hanging sleeves: from the armpit (just below the
  // shoulder curve) down the inner edge to just above the wrist. Raised arms:
  // along the underside, drawn behind the body so the seam tucks out of the
  // shoulder. Gripping arm: along its lower edge, from where it leaves the
  // torso's side to just before the wrist.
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
  // mitten orientation: rotation continues the arm's end direction; flip puts the
  // thumb on the body's inner side (or as the pose reads best)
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
      {/* the robe: a long gown, hem at the ground line, its hanging sleeves built
          into the silhouette (contourR/contourL) — one filled, one outlined shape */}
      <path d={bodyPath} fill={baju} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d={shadePath} fill="#000000" opacity={0.1} />
      {/* the sleeve seams: ink lines along the arms' inner edges, armpit to wrist */}
      {sleeveOn(-1) ? seam(seamHanging(-1)) : null}
      {sleeveOn(1) ? seam(seamHanging(1)) : null}
      <rect x={-58} y={-196} width={116} height={17} fill={ikat} opacity={0.9} />
      {pose === 'pegang' ? <>{arm(hadap)}{seam(seamGrip)}</> : null}
      {[(-1 as const), (1 as const)].map((sd) => {
        const [hx, hy] = handAt(sd);
        return <Tangan key={sd} x={hx} y={hy} rot={handRot(sd)} flip={handFlip(sd)} kulit={kulit} />;
      })}
      {/* head */}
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

/** One footprint (a simple oval + heel), rotated along a path. */
export const Jejak: React.FC<{ x: number; y: number; rot?: number; o?: number }> = ({ x, y, rot = 0, o = 0.5 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <ellipse cx={0} cy={-8} rx={11} ry={17} fill="#8A6B42" />
    <ellipse cx={0} cy={16} rx={8} ry={9} fill="#8A6B42" />
  </g>
);

/** A trail of footprints from (x0,y0) to (x1,y1); `nampak` of `total` prints are visible. */
export const JalurJejak: React.FC<{ x0: number; y0: number; x1: number; y1: number; total?: number; nampak: number }> = ({ x0, y0, x1, y1, total = 7, nampak }) => {
  const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + 90;
  return (
    <g>
      {Array.from({ length: total }).map((_, i) => {
        if (i >= nampak) return null;
        const p = total === 1 ? 0 : i / (total - 1);
        const px = lerp(x0, x1, p);
        const py = lerp(y0, y1, p);
        const side = i % 2 === 0 ? -1 : 1;
        const nx = -(y1 - y0);
        const ny = x1 - x0;
        const nl = Math.max(1, Math.hypot(nx, ny));
        return <Jejak key={i} x={px + (nx / nl) * 17 * side} y={py + (ny / nl) * 17 * side} rot={ang} o={0.28 + 0.3 * p} />;
      })}
    </g>
  );
};

/** Niniwe: sandstone walls, flat roofs and domes over a sand street (ground line y 1560).
 *  `senja` = dusk light; `pagi` = fresh morning; `gelap` adds a dark cloud band overhead. */
export const KotaNiniwe: React.FC<{ id: string; t: number; mode?: 'siang' | 'senja' | 'pagi'; gelap?: boolean }> = ({ id, mode = 'siang', gelap = false }) => {
  const sky = mode === 'senja' ? ['#2E3350', '#8A5570', '#E8975A'] : mode === 'pagi' ? ['#7FB6DE', '#CDE9F2', '#FBEFD2'] : ['#79AFD8', '#C4E2EE', '#F5E7C3'];
  const sunY = mode === 'senja' ? 1080 : mode === 'pagi' ? 700 : 430;
  const houses: [number, number, number, number][] = [
    [-60, 1050, 250, 510], [170, 980, 210, 580], [360, 1080, 260, 480], [600, 960, 230, 600],
    [810, 1060, 260, 500], [1040, 990, 220, 570],
  ];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="0.55" stopColor={sky[1]} />
          <stop offset="1" stopColor={sky[2]} />
        </linearGradient>
      </defs>
      <rect x={-700} y={-500} width={2500} height={2060} fill={`url(#${id}-sky)`} />
      <circle cx={mode === 'senja' ? 240 : 880} cy={sunY} r={mode === 'senja' ? 74 : 62} fill={mode === 'senja' ? '#FFB35C' : '#FFE9A8'} opacity={0.95} />
      {/* far dunes */}
      <path d="M -700 1180 Q -200 1060 300 1150 Q 800 1230 1800 1100 L 1800 1600 L -700 1600 Z" fill={SAND_D} opacity={0.55} />
      {/* the city: back row of houses and domes */}
      {houses.map(([hx, hy, hw, hh], i) => (
        <g key={i}>
          <rect x={hx} y={hy} width={hw} height={hh} fill={i % 2 ? STONE : STONE_L} stroke={INK} strokeWidth={4} />
          {i % 2 === 0 ? <path d={`M ${hx + 20} ${hy} A ${hw / 2 - 20} ${hw / 2 - 20} 0 0 1 ${hx + hw - 20} ${hy} Z`} fill={STONE_D} stroke={INK} strokeWidth={4} /> : null}
          <rect x={hx + hw * 0.38} y={hy + hh * 0.34} width={hw * 0.22} height={hh * 0.3} rx={hw * 0.11} fill="#6B4A33" />
          <rect x={hx + hw * 0.12} y={hy + hh * 0.2} width={30} height={44} rx={14} fill="#54382A" opacity={0.8} />
        </g>
      ))}
      {/* the city wall with crenellations, front */}
      <g>
        <rect x={-700} y={1330} width={2500} height={230} fill={STONE_D} />
        <rect x={-700} y={1330} width={2500} height={26} fill={STONE} />
        {Array.from({ length: 26 }).map((_, i) => (
          <rect key={i} x={-680 + i * 96} y={1296} width={52} height={38} fill={STONE_D} stroke={INK} strokeWidth={3} />
        ))}
        <rect x={-700} y={1330} width={2500} height={230} fill="none" stroke={INK} strokeWidth={4} />
        {/* the gate */}
        <path d="M 448 1560 L 448 1420 A 92 92 0 0 1 632 1420 L 632 1560 Z" fill="#4A3122" stroke={INK} strokeWidth={5} />
        <path d="M 540 1380 L 540 1560" stroke="#2E1D14" strokeWidth={7} />
      </g>
      {/* the street */}
      <rect x={-700} y={1560} width={2500} height={900} fill={SAND} />
      <rect x={-700} y={1560} width={2500} height={16} fill={SAND_D} opacity={0.7} />
      {gelap ? <rect x={-700} y={-500} width={2500} height={760} fill="#232733" opacity={0.55} /> : null}
      {mode === 'senja' ? <rect x={-700} y={-500} width={2500} height={2460} fill="#2A2350" opacity={0.18} /> : null}
    </g>
  );
};

/** The harbour: quay, moored cargo, the sea beyond. Ground (quay top) y 1400, water below. */
export const Pelabuhan: React.FC<{ id: string; t: number }> = ({ id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6FA8CF" />
        <stop offset="0.6" stopColor="#BCDCEC" />
        <stop offset="1" stopColor="#F7EBC8" />
      </linearGradient>
    </defs>
    <rect x={-700} y={-500} width={2500} height={1900} fill={`url(#${id}-sky)`} />
    <circle cx={190} cy={330} r={58} fill="#FFE9A8" />
    {/* the sea strip behind the quay */}
    <rect x={-700} y={1180} width={2500} height={280} fill="#2E6B8A" />
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M ${-600 + i * 260} ${1240 + (i % 3) * 60} q 40 -16 80 0`} stroke="#BFE0EA" strokeWidth={6} fill="none" opacity={0.5} strokeLinecap="round" />
    ))}
    {/* the quay */}
    <rect x={-700} y={1400} width={2500} height={1060} fill="#9A7B52" />
    <rect x={-700} y={1400} width={2500} height={22} fill="#B08D5C" />
    {[-420, -60, 300, 660, 1020, 1380].map((x) => (
      <line key={x} x1={x} y1={1422} x2={x - 90} y2={2460} stroke="#7A6242" strokeWidth={6} opacity={0.55} />
    ))}
    {/* mooring posts and cargo waiting on the quay */}
    {[120, 940].map((x) => (
      <g key={x}>
        <rect x={x} y={1300} width={30} height={110} rx={8} fill="#54382A" stroke={INK} strokeWidth={4} />
        <ellipse cx={x + 15} cy={1412} rx={52} ry={9} fill="#000" opacity={0.2} />
      </g>
    ))}
    <g>
      <ellipse cx={196} cy={1406} rx={120} ry={13} fill="#000" opacity={0.18} />
      <rect x={110} y={1300} width={110} height={100} rx={8} fill="#8A6242" stroke={INK} strokeWidth={4} />
      <rect x={238} y={1330} width={92} height={70} rx={8} fill="#A87F52" stroke={INK} strokeWidth={4} />
      <path d="M 110 1350 L 220 1350 M 165 1300 L 165 1400" stroke="#6B4A33" strokeWidth={5} />
      <ellipse cx={880} cy={1370} rx={46} ry={58} fill="#B3402A" stroke={INK} strokeWidth={4} />
      <ellipse cx={972} cy={1380} rx={40} ry={50} fill="#31597F" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);

/**
 * The laden ship, drawn around its waterline centre (0,0): hull below and above the line,
 * one mast with a furled-or-full sail, a stern cabin, cargo on deck. `t` drives the sail's
 * billow and the flag; the caller rocks the whole group for the sea's motion.
 */
export const Kapal: React.FC<{ t: number; layar?: number; s?: number }> = ({ t, layar = 1, s = 1 }) => {
  const billow = layar * (26 + Math.sin(t * 0.11) * 7);
  return (
    <g transform={`scale(${s})`}>
      {/* hull */}
      <path d="M -430 -40 L 430 -40 L 356 128 Q 0 196 -356 128 Z" fill="#6B4A33" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -430 -40 L 430 -40 L 402 44 L -402 44 Z" fill="#7D5A3E" />
      <path d="M -398 58 L 398 58 M -372 104 L 372 104" stroke="#54382A" strokeWidth={6} opacity={0.7} />
      <rect x={-452} y={-96} width={904} height={58} rx={10} fill="#54382A" stroke={INK} strokeWidth={5} />
      {/* stern cabin (right) and bow post (left) */}
      <path d="M 268 -96 L 268 -196 L 420 -196 L 436 -96 Z" fill="#7D5A3E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={318} y={-168} width={52} height={52} rx={8} fill="#FFD9A0" stroke={INK} strokeWidth={4} />
      <path d="M -436 -96 Q -486 -190 -452 -262" stroke="#54382A" strokeWidth={20} fill="none" strokeLinecap="round" />
      {/* mast, yard, sail */}
      <rect x={-13} y={-560} width={26} height={470} fill="#54382A" stroke={INK} strokeWidth={4} />
      <rect x={-238} y={-548} width={476} height={20} rx={9} fill="#54382A" />
      <path d={`M -224 -528 L 224 -528 Q ${224 + billow} ${-300} 224 -120 L -224 -120 Q ${-224 - billow * 0.6} ${-300} -224 -528 Z`} fill="#EFE6D2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -224 -528 L -60 -120 M 224 -528 L 60 -120" stroke="#D8CBAE" strokeWidth={5} />
      {/* the flag: a plain pennant, no marks */}
      <path d={`M 13 -560 L ${86 + Math.sin(t * 0.3) * 10} ${-538} L 13 -516 Z`} fill="#B3402A" />
      {/* cargo on deck: crates and jars (the ship is laden — penuh muatan) */}
      <g stroke={INK} strokeWidth={4}>
        <rect x={-330} y={-166} width={86} height={70} rx={7} fill="#8A6242" />
        <rect x={-238} y={-156} width={72} height={60} rx={7} fill="#A87F52" />
        <rect x={120} y={-162} width={80} height={66} rx={7} fill="#8A6242" />
        <ellipse cx={-140} cy={-128} rx={30} ry={38} fill="#B3402A" />
        <ellipse cx={66} cy={-124} rx={27} ry={34} fill="#31597F" />
      </g>
      {/* rail posts */}
      {[-380, -190, 190, 380].map((x) => (
        <rect key={x} x={x - 8} y={-128} width={16} height={36} fill="#54382A" />
      ))}
    </g>
  );
};

/** A sine wave band: one filled layer of sea from yBase down, crest animated by t.
 *  `laju` (phase rad/frame) overrides the legacy `speed` phase (t*speed*60): the legacy
 *  rates (1.8–6.6 rad/frame) alias into frame-to-frame jitter, so calm water must pass
 *  a small laju (≈0.05 rad/frame = one gentle swell every ~4 s). */
export const OmbakLayer: React.FC<{ t: number; yBase: number; amp: number; len: number; color: string; speed?: number; laju?: number; o?: number }> = ({ t, yBase, amp, len, color, speed = 0.06, laju, o = 1 }) => {
  const ph = laju !== undefined ? t * laju : t * speed * 60;
  let d = `M -760 ${yBase + Math.sin(ph) * amp}`;
  for (let x = -760; x < 1840; x += 40) {
    d += ` L ${x + 40} ${yBase + Math.sin(ph + (x + 40) / len) * amp}`;
  }
  d += ' L 1840 2460 L -760 2460 Z';
  return <path d={d} fill={color} opacity={o} />;
};

/** Rain: slanted streaks cycling down (storm shots only). */
export const Hujan: React.FC<{ t: number; n?: number }> = ({ t, n = 46 }) => (
  <g stroke="#CFE6F2" strokeWidth={5} strokeLinecap="round" opacity={0.55}>
    {Array.from({ length: n }).map((_, i) => {
      const x = rnd(7, i) * 1700 - 400;
      const y = ((rnd(13, i) * 1900 + t * 34) % 2100) - 300;
      return <line key={i} x1={x} y1={y} x2={x - 26} y2={y + 74} />;
    })}
  </g>
);

/**
 * The great fish, centred at its body centre: a huge rounded body (~980 long), a tail that
 * sways with t, a mouth whose lower jaw drops by `mulut` (0 closed .. 1 open). Smooth
 * blue-grey — a generic great fish, never a named species.
 */
export const IkanBesar: React.FC<{ t: number; mulut?: number; s?: number }> = ({ t, mulut = 0, s = 1 }) => {
  const sway = Math.sin(t * 0.09) * 7;
  return (
    <g transform={`scale(${s})`}>
      {/* tail */}
      <g transform={`rotate(${sway} 430 0)`}>
        <path d="M 420 -16 Q 560 -150 640 -168 Q 596 -30 622 0 Q 596 30 640 168 Q 560 150 420 16 Z" fill="#2C4A5E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>
      {/* body */}
      <path d="M -500 -8 Q -470 -176 -180 -208 Q 220 -236 430 -60 Q 500 -8 430 52 Q 220 218 -180 196 Q -470 168 -500 -8 Z" fill="#33566B" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -470 60 Q -200 168 200 130 Q 380 108 440 40 Q 300 208 -160 196 Q -400 168 -470 60 Z" fill="#7FA3B5" opacity={0.65} />
      {/* dorsal and pectoral fins */}
      <path d="M -60 -214 Q 60 -286 190 -222 Q 60 -196 -60 -214 Z" fill="#2C4A5E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M -240 120 Q -160 226 -60 208 Q -140 130 -240 120 Z`} fill="#2C4A5E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* gill arc and eye */}
      <path d="M -330 -120 Q -268 0 -330 128" stroke="#223F50" strokeWidth={9} fill="none" strokeLinecap="round" />
      <circle cx={-392} cy={-56} r={17} fill="#0E1A24" />
      <circle cx={-397} cy={-62} r={5.5} fill="#DCEBF2" />
      {/* mouth: upper lip line + a lower jaw that drops open */}
      <path d="M -498 -6 Q -420 26 -336 18" stroke="#16262F" strokeWidth={9} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${mulut * 16} -490 4)`}>
        <path d="M -492 2 Q -410 44 -322 30 Q -420 66 -486 34 Z" fill="#28434F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
      {mulut > 0.05 ? <path d="M -486 -2 Q -400 60 -330 26 Q -410 96 -478 30 Q -500 12 -486 -2 Z" fill="#0B1C28" opacity={0.85 * mulut} /> : null}
    </g>
  );
};

/**
 * The whale shark for the coda — drawn as itself (spotted, wide-mouthed, gentle), clearly a
 * modern-science drawing, not the fish of the story.
 */
export const HiuPaus: React.FC<{ t: number; s?: number; id?: string }> = ({ t, s = 1, id = 'hiupaus' }) => {
  const sway = Math.sin(t * 0.07) * 5;
  const spots: [number, number, number][] = [];
  for (let i = 0; i < 46; i++) {
    const px = -420 + rnd(3, i) * 780;
    const py = -120 + rnd(9, i) * 190 - Math.abs(px) * 0.06;
    spots.push([px, py, 6 + rnd(5, i) * 7]);
  }
  const bodyPath = 'M -540 0 Q -520 -120 -300 -158 Q 160 -196 440 -52 Q 520 0 440 52 Q 160 186 -300 150 Q -520 118 -540 0 Z';
  return (
    <g transform={`scale(${s})`}>
      <defs>
        <clipPath id={`${id}-bodyclip`}>
          <path d={bodyPath} />
        </clipPath>
      </defs>
      <g transform={`rotate(${sway} 460 0)`}>
        <path d="M 450 -14 Q 580 -130 648 -140 Q 606 -24 632 0 Q 606 24 648 140 Q 580 130 450 14 Z" fill="#33566B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>
      <path d={bodyPath} fill="#46687E" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -500 66 Q -220 150 220 108 Q 400 88 452 30 Q 320 176 -220 152 Q -440 132 -500 66 Z" fill="#C8D8DE" opacity={0.8} />
      {/* spots are clipped to the body outline: no spot pixel can render outside the silhouette */}
      <g clipPath={`url(#${id}-bodyclip)`}>
        {spots.map(([px, py, r], i) => (
          <circle key={i} cx={px} cy={py} r={r} fill="#E8F0F2" opacity={0.75} />
        ))}
      </g>
      <path d="M -80 -168 Q 30 -228 150 -176 Q 40 -150 -80 -168 Z" fill="#33566B" stroke={INK} strokeWidth={5} />
      <path d="M -280 96 Q -210 186 -120 172 Q -200 100 -280 96 Z" fill="#33566B" stroke={INK} strokeWidth={5} />
      <path d="M -420 -96 Q -368 0 -420 100" stroke="#2A475A" strokeWidth={8} fill="none" strokeLinecap="round" />
      <circle cx={-452} cy={-38} r={13} fill="#0E1A24" />
      {/* the wide, blunt mouth at the very front */}
      <path d="M -538 6 Q -480 34 -420 22" stroke="#16262F" strokeWidth={9} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** The gourd plant (pohon labu): a vine that runs along the sand with big leaves scaling in
 *  with `tumbuh` (0..1), plus one small gourd. Grounded on the sand line y. */
export const PohonLabu: React.FC<{ x: number; y: number; tumbuh: number }> = ({ x, y, tumbuh }) => {
  const g = clamp(tumbuh);
  const leaf = (lx: number, ly: number, ls: number, rot: number, delay: number) => {
    const k = clamp((g - delay) / 0.35);
    if (k <= 0) return null;
    return (
      <g key={`${lx}-${ly}`} transform={`translate(${lx} ${ly}) rotate(${rot}) scale(${k * ls})`}>
        <path d="M 0 0 Q -64 -58 -46 -118 Q -24 -152 0 -128 Q 24 -152 46 -118 Q 64 -58 0 0 Z" fill="#4E7D3A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 0 -8 L 0 -118" stroke="#3A5F2C" strokeWidth={4} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={40} cy={8} rx={210} ry={14} fill="#000" opacity={0.14} />
      <path d={`M -10 0 Q 60 ${-26 * g} 130 ${-8 * g} Q 210 ${-30 * g} 300 ${-12 * g}`} stroke="#4E7D3A" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={560} strokeDashoffset={560 * (1 - g)} />
      <path d="M 60 -14 q 26 -34 8 -58" stroke="#4E7D3A" strokeWidth={5} fill="none" strokeLinecap="round" opacity={g} />
      {leaf(30, -6, 1.15, -14, 0.05)}
      {leaf(130, -2, 1.35, 10, 0.3)}
      {leaf(238, -6, 1.05, -6, 0.55)}
      {g > 0.75 ? (
        <g transform={`translate(196 6) scale(${clamp((g - 0.75) / 0.25)})`}>
          <path d="M 0 -34 Q 34 -30 32 6 Q 30 40 0 42 Q -30 40 -32 6 Q -34 -30 0 -34 Z" fill="#A8BF5A" stroke={INK} strokeWidth={4} />
          <path d="M -2 -34 q 2 -12 12 -16" stroke="#4E7D3A" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

/** Underwater ground: deep blue with light rays from the surface and rising bubbles. */
export const BawahLaut: React.FC<{ id: string; t: number; gelap?: number }> = ({ id, t, gelap = 0 }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0D4258" />
        <stop offset="0.5" stopColor="#083048" />
        <stop offset="1" stopColor="#041E30" />
      </linearGradient>
    </defs>
    <rect x={-700} y={-500} width={2500} height={2460} fill={`url(#${id}-sea)`} />
    <g fill="#BFE6F5" opacity={0.1}>
      {[120, 380, 660, 920].map((x, i) => (
        <path key={i} d={`M ${x} -500 L ${x + 130} -500 L ${x + 330} 1960 L ${x + 90} 1960 Z`} />
      ))}
    </g>
    {Array.from({ length: 14 }).map((_, i) => {
      const bx = rnd(21, i) * 1500 - 200;
      const by = 1900 - ((rnd(31, i) * 1700 + t * (14 + (i % 4) * 5)) % 1800);
      return <circle key={i} cx={bx} cy={by} r={5 + (i % 3) * 4} fill="none" stroke="#BFE6F5" strokeWidth={3} opacity={0.4} />;
    })}
    {gelap > 0 ? <rect x={-700} y={-500} width={2500} height={2460} fill="#010409" opacity={gelap} /> : null}
  </g>
);

/** The shore: morning sky, a calm sea band, wet sand. Sand line (the water's edge) y 1180,
 *  dry sand below it. `ikan` draws nothing — the caller places the fish. */
export const Pantai: React.FC<{ id: string; t: number }> = ({ id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8FC3E4" />
        <stop offset="0.55" stopColor="#D8EDF2" />
        <stop offset="1" stopColor="#FBEFD2" />
      </linearGradient>
    </defs>
    <rect x={-700} y={-500} width={2500} height={1680} fill={`url(#${id}-sky)`} />
    <circle cx={880} cy={330} r={64} fill="#FFE9A8" />
    <rect x={-700} y={880} width={2500} height={330} fill="#7FB6C9" />
    {Array.from({ length: 7 }).map((_, i) => (
      <path key={i} d={`M ${-560 + i * 300} ${960 + (i % 3) * 70} q 44 -15 88 0`} stroke="#EAF6FA" strokeWidth={6} fill="none" opacity={0.55} strokeLinecap="round" />
    ))}
    <rect x={-700} y={1180} width={2500} height={1280} fill={SAND} />
    <path d="M -700 1180 Q 200 1160 900 1184 Q 1400 1196 1800 1176 L 1800 1260 L -700 1260 Z" fill="#D9BE85" opacity={0.8} />
    {Array.from({ length: 12 }).map((_, i) => (
      <ellipse key={i} cx={rnd(41, i) * 1600 - 300} cy={1400 + rnd(43, i) * 700} rx={16 + rnd(47, i) * 26} ry={6} fill={SAND_D} opacity={0.5} />
    ))}
  </g>
);
