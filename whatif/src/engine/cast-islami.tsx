import React from 'react';
import { C, HEAD, LEG_LEN, Pose, HandKind, Face, joints, turnWidth } from './rig';

// The original cast for the Islamic What If series: our own characters, drawn in code on the same rig as
// Hero (same joints, same proportions, same Face), so every pose, walk cycle and expression the engine
// already knows works on them unchanged. Only the outfits and headwear are new drawing: a peci, a koko
// tunic with a standing collar and a checked sarung for the lead, a plain t-shirt for his friend, a hijab
// and a long dress for the woman. Ordinary people only: no sacred figures, no text, no calligraphy,
// no brand marks.

export type IslamiLook = {
  skin: string;
  skinShade: string;
  line: string;
  face: string;
  hair: string;
  /** main garment colour (koko / t-shirt / dress) */
  top: string;
  topShade: string;
  accent: string;
  /** arm colour: long sleeves take the garment colour, the t-shirt leaves bare (skin) arms */
  sleeve: string;
  /** trousers, or the legs under the dress hem */
  leg: string;
  shoe: string;
  outfit: 'koko' | 'tee' | 'dress';
  peci?: string;
  /** sarung check colours: base, dark band, light band (koko outfit) */
  sarung?: string;
  sarungDark?: string;
  sarungLight?: string;
  hijab?: string;
  hijabShade?: string;
};

const SKIN_A = '#E9BC8C'; // the lead's warm tan
const SKIN_A_SHADE = '#D6A26C';

export const UTAMA_PUTIH: IslamiLook = {
  skin: SKIN_A, skinShade: SKIN_A_SHADE, line: C.ink, face: C.ink, hair: '#241812',
  top: '#F4EEE0', topShade: '#D8CBAE', accent: '#B49B6D',
  sleeve: '#F4EEE0', leg: SKIN_A_SHADE, shoe: '#4A3226',
  outfit: 'koko', peci: '#191922',
  sarung: '#6E352A', sarungDark: '#4C231B', sarungLight: '#96604A',
};

export const UTAMA_SAGE: IslamiLook = {
  skin: SKIN_A, skinShade: SKIN_A_SHADE, line: C.ink, face: C.ink, hair: '#241812',
  top: '#A8BFA2', topShade: '#84A07E', accent: '#5F7A58',
  sleeve: '#A8BFA2', leg: SKIN_A_SHADE, shoe: '#4A3226',
  outfit: 'koko', peci: '#191922',
  sarung: '#6E352A', sarungDark: '#4C231B', sarungLight: '#96604A',
};

export const TEMAN: IslamiLook = {
  skin: '#C98E68', skinShade: '#AE764F', line: '#1A1622', face: C.ink, hair: '#2A1C18',
  top: '#C65D3B', topShade: '#A84C2F', accent: '#EFE2CC',
  sleeve: '#C98E68', leg: '#39415A', shoe: '#EDE6D6',
  outfit: 'tee',
};

export const NISA: IslamiLook = {
  skin: '#F0C297', skinShade: '#DCA978', line: C.ink, face: C.ink, hair: '#3A2620',
  top: '#6E8B67', topShade: '#55704E', accent: '#C48B96',
  sleeve: '#6E8B67', leg: '#3A3446', shoe: '#4A3226',
  outfit: 'dress', hijab: '#C48B96', hijabShade: '#A96F7E',
};

type P = { x: number; y: number };

/**
 * The rig in our own costumes. Mirrors Hero's drawing order and transforms exactly (shadow, spin about the
 * chest, squash about the feet, far side first), so poses from poseAt/walkPose drive it identically.
 */
export const Tokoh: React.FC<{ pose: Pose; look: IslamiLook; shadow?: number; rimId?: string }> = ({ pose, look: L, shadow = 1, rimId = 'rimR' }) => {
  const j = joints(pose);
  const limb = (o: { root: P; mid: P; end: P }, w: number, color: string) => {
    const d = `M ${o.root.x} ${o.root.y} L ${o.mid.x} ${o.mid.y} L ${o.end.x} ${o.end.y}`;
    return (
      <g>
        <path d={d} stroke={L.line} strokeWidth={w + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };
  // the t-shirt's short sleeve: a fat garment-coloured cuff over the first half of the upper arm
  const cuff = (o: { root: P; mid: P }) => {
    const mx = o.root.x + (o.mid.x - o.root.x) * 0.52;
    const my = o.root.y + (o.mid.y - o.root.y) * 0.52;
    return <path d={`M ${o.root.x} ${o.root.y} L ${mx} ${my}`} stroke={L.top} strokeWidth={27} strokeLinecap="round" fill="none" />;
  };
  // the koko's sleeve cuff (manset): a shade-tone band around the forearm near the wrist, with one small button
  const kokoCuff = (o: { mid: P; end: P }) => {
    const at = (t: number) => ({ x: o.mid.x + (o.end.x - o.mid.x) * t, y: o.mid.y + (o.end.y - o.mid.y) * t });
    const p1 = at(0.66);
    const p2 = at(0.93);
    const pb = at(0.8);
    return (
      <g>
        <path d={`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`} stroke={L.topShade} strokeWidth={19} strokeLinecap="butt" fill="none" />
        <circle cx={pb.x} cy={pb.y} r={2.3} fill={L.accent} stroke={L.line} strokeWidth={0.8} />
      </g>
    );
  };
  const arm = (o: { root: P; mid: P; end: P }) => (
    <g>
      {limb(o, 11, L.sleeve)}
      {L.outfit === 'tee' ? cuff(o) : L.outfit === 'koko' ? kokoCuff(o) : null}
    </g>
  );
  const shoe = (o: { end: P }) => (
    <g>
      <ellipse cx={o.end.x + pose.facing * 9} cy={o.end.y + 4} rx={22} ry={11} fill={L.shoe} stroke={L.line} strokeWidth={4} />
      {L.outfit === 'koko' ? <path d={`M ${o.end.x - 6} ${o.end.y - 3} L ${o.end.x + pose.facing * 16} ${o.end.y + 2}`} stroke={L.line} strokeWidth={3.5} strokeLinecap="round" /> : null}
      {L.outfit === 'tee' ? <path d={`M ${o.end.x - 13} ${o.end.y + 9} L ${o.end.x + 14} ${o.end.y + 9}`} stroke={L.line} strokeWidth={3} strokeLinecap="round" opacity={0.6} /> : null}
    </g>
  );
  const hand = (o: { mid: P; end: P }, side: 1 | -1, kind: HandKind) => {
    const ang = (Math.atan2(o.end.x - o.mid.x, o.end.y - o.mid.y) * 180) / Math.PI;
    return (
      <g transform={`translate(${o.end.x} ${o.end.y}) rotate(${-ang})`}>
        {kind === 'point' ? (
          <g>
            <rect x={-4} y={10} width={8} height={24} rx={4} fill={L.skin} stroke={L.line} strokeWidth={3.5} />
            <path d="M -11 -2 Q -14 14 -6 18 L 7 18 Q 14 14 11 -2 Z" fill={L.skin} stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
            <ellipse cx={side * 10} cy={6} rx={4.5} ry={7} fill={L.skin} stroke={L.line} strokeWidth={3.5} />
          </g>
        ) : (
          <g>
            <ellipse cx={side * 10} cy={3} rx={5.5} ry={9} transform={`rotate(${side * -28} ${side * 10} 3)`} fill={L.skin} stroke={L.line} strokeWidth={4} />
            <ellipse cx={0} cy={10} rx={11} ry={15} fill={L.skin} stroke={L.line} strokeWidth={4} />
            <path d="M -4 17 L -4 23 M 3 18 L 3 24" stroke={L.line} strokeWidth={2} opacity={0.45} strokeLinecap="round" />
          </g>
        )}
      </g>
    );
  };
  const kw = turnWidth(pose.yaw);
  const torsoWrap = (children: React.ReactNode) => (
    <g transform={`rotate(${pose.tilt}) translate(${pose.yaw * 6} 0) scale(${kw} 1)`}>{children}</g>
  );
  const sgId = `sg${(L.sarung ?? '').replace('#', '')}`;
  const sgClip = `${sgId}c`;
  const sgSeam = `${sgId}s`;
  const sgFoldD = `${sgId}fd`;
  const sgFoldL = `${sgId}fl`;
  const sgRoll = `${sgId}r`;
  const sgShape = 'M -46 0 Q 0 -8 46 0 L 43.5 122 Q 0 130 -43.5 122 Z';
  const torso =
    L.outfit === 'koko'
      ? torsoWrap(
          <g>
            {/* the sarung, drawn first so the tunic overlaps its waist: a wrapped cloth, not a skirt — near-straight
                sides with a slight inward taper, a fine woven plaid, soft fold streaks, the outer layer's wrap seam
                a third in from the left, a bordered band (papan) above the hem, and the rolled waistband peeking
                out from under the tunic. Hem just above the ankles, the way a sarung is actually worn, so only
                the sandals and a sliver of shin show below it and the feet carry the walk (the same trick as
                the dress hem) */}
            <defs>
              <pattern id={sgId} width={26} height={26} patternUnits="userSpaceOnUse">
                <rect width={26} height={26} fill={L.sarung} />
                <rect width={11} height={26} fill={L.sarungDark} opacity={0.5} />
                <rect width={26} height={11} fill={L.sarungLight} opacity={0.34} />
                <rect x={11} width={2} height={26} fill="#C8A165" opacity={0.55} />
                <rect y={11} width={26} height={2} fill="#C8A165" opacity={0.55} />
                <rect x={21} width={1.5} height={26} fill={L.sarungLight} opacity={0.5} />
                <rect y={21} width={26} height={1.5} fill={L.sarungLight} opacity={0.5} />
              </pattern>
              <clipPath id={sgClip}>
                <path d={sgShape} />
              </clipPath>
              <linearGradient id={sgSeam} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#000000" stopOpacity={0} />
                <stop offset="100%" stopColor="#000000" stopOpacity={0.3} />
              </linearGradient>
              <linearGradient id={sgFoldD} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#000000" stopOpacity={0} />
                <stop offset="50%" stopColor="#000000" stopOpacity={0.16} />
                <stop offset="100%" stopColor="#000000" stopOpacity={0} />
              </linearGradient>
              <linearGradient id={sgFoldL} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.1} />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
              </linearGradient>
              <linearGradient id={sgRoll} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#000000" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#000000" stopOpacity={0} />
              </linearGradient>
            </defs>
            <g clipPath={`url(#${sgClip})`}>
              <path d={sgShape} fill={`url(#${sgId})`} />
              {/* a gentle cylindrical shade on the right, softer than v2's wedge */}
              <path d="M 20 -6 Q 36 -2 46 0 L 43.5 122 Q 32 128 20 128 Z" fill="#000000" opacity={0.1} />
              {/* hanging-cloth folds: two soft dark streaks and one light one */}
              <rect x={-36} y={-4} width={12} height={134} fill={`url(#${sgFoldD})`} />
              <rect x={2} y={-4} width={10} height={134} fill={`url(#${sgFoldL})`} />
              <rect x={24} y={-4} width={11} height={134} fill={`url(#${sgFoldD})`} />
              {/* the border band just above the hem: dark ground, twin gold stripes, a row of small diamonds */}
              <rect x={-48} y={100} width={96} height={21} fill={L.sarungDark} opacity={0.94} />
              <rect x={-48} y={102.5} width={96} height={2} fill="#C8A165" opacity={0.75} />
              <rect x={-48} y={116.5} width={96} height={2} fill="#C8A165" opacity={0.75} />
              {[-36, -21, -6, 9, 24, 39].map((x) => (
                <path key={x} d={`M ${x} 105.5 l 4.5 5 l -4.5 5 l -4.5 -5 Z`} fill="none" stroke="#C8A165" strokeWidth={1.7} opacity={0.85} />
              ))}
              {/* the wrap seam: the outer layer's free edge, a third in from the left, its shadow falling on the
                  under-layer to its left and a faint lit edge on the fold itself */}
              <rect x={-27} y={54} width={12} height={70} fill={`url(#${sgSeam})`} />
              <path d="M -15 55 L -14 124" stroke="#2E1710" strokeWidth={3} opacity={0.7} strokeLinecap="round" />
              <path d="M -12.2 55 L -11.2 124" stroke="#FFFFFF" strokeWidth={1.6} opacity={0.26} strokeLinecap="round" />
              {/* the shadow the rolled waistband casts on the cloth below it */}
              <rect x={-48} y={52} width={96} height={15} fill={`url(#${sgRoll})`} />
            </g>
            <path d={sgShape} fill="none" stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
            {/* the rolled waistband: the folded-over top of the wrap, a thick dark roll with a lit top edge and
                small fold ticks, emerging from under the tunic hem */}
            <path d="M -48 36 Q 0 29 48 36 L 47 53 Q 0 46 -47 53 Z" fill={L.sarungDark} stroke={L.line} strokeWidth={3.5} strokeLinejoin="round" />
            <path d="M -46 37.5 Q 0 30.5 46 37.5" stroke={L.sarungLight} strokeWidth={2} fill="none" opacity={0.55} />
            {[-28, -4, 20].map((x) => (
              <path key={x} d={`M ${x} 39 L ${x - 1} 50`} stroke="#000000" strokeWidth={2.4} opacity={0.22} strokeLinecap="round" />
            ))}
            {/* the koko tunic over the sarung's waist, ending around mid-thigh */}
            <path d="M -47 -112 Q 0 -126 47 -112 L 44 26 Q 0 38 -44 26 Z" fill={L.top} stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
            {/* soft side shading, so the tunic is not one flat field: a lit wedge on the right, a whisper on the left */}
            <path d="M 12 -118 Q 30 -116 47 -112 L 44 26 Q 28 34 14 35 Z" fill={L.topShade} opacity={0.55} />
            <path d="M -47 -112 Q -30 -116 -12 -118 L -14 35 Q -28 34 -44 26 Z" fill="#000000" opacity={0.05} />
            {/* a faint stitch line following the hem */}
            <path d="M -42 15 Q 0 27 42 15" stroke={L.topShade} strokeWidth={2} fill="none" opacity={0.55} strokeLinecap="round" />
            {/* shoulder seams */}
            <path d="M -22 -113 Q -34 -111 -44 -103 M 22 -113 Q 34 -111 44 -103" stroke={L.topShade} strokeWidth={2} fill="none" opacity={0.6} strokeLinecap="round" />
            {/* tonal geometric embroidery (bordir) flanking the placket: small diamonds with dots between,
                in the shirt's own deeper shade — classy and low-contrast; no text, no symbols */}
            {[-14, 14].map((x) =>
              [-78, -60, -42, -24, -6].map((y) => (
                <path key={`${x}-${y}`} d={`M ${x} ${y - 5} l 4 5 l -4 5 l -4 -5 Z`} fill="none" stroke={L.topShade} strokeWidth={1.8} opacity={0.8} />
              )),
            )}
            {[-14, 14].map((x) =>
              [-69, -51, -33, -15].map((y) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r={1.3} fill={L.topShade} opacity={0.7} />
              )),
            )}
            {/* the placket: a slightly lighter band with faint stitch lines down both edges */}
            <path d="M -6.5 -88 L 6.5 -88 L 6.5 23 Q 0 29 -6.5 23 Z" fill="#FFFFFF" opacity={0.16} />
            <path d="M -4.5 -86 L -4.5 22 M 4.5 -86 L 4.5 22" stroke={L.topShade} strokeWidth={1.6} fill="none" opacity={0.65} strokeDasharray="4 3" strokeLinecap="round" />
            {/* small tonal buttons, each with a tiny highlight */}
            {[-74, -46, -18, 10].map((y) => (
              <g key={y}>
                <circle cx={0} cy={y} r={2.9} fill={L.topShade} stroke={L.line} strokeWidth={1} />
                <circle cx={-0.9} cy={y - 0.9} r={0.9} fill="#FFFFFF" opacity={0.75} />
              </g>
            ))}
            {/* the standing mandarin collar (kerah tegak): a clean band in the shirt's own colour wrapping the
                base of the neck — a lit top edge and a shadow line where it meets the chest, so it reads as a
                collar standing up, not a bow tie — with a small V notch opening below it where the placket starts */}
            <path d="M -24 -121 Q 0 -127 24 -121 L 24 -101 Q 0 -106 -24 -101 Z" fill={L.top} stroke={L.line} strokeWidth={3.5} strokeLinejoin="round" />
            <path d="M -22 -119.5 Q 0 -125 22 -119.5" stroke="#FFFFFF" strokeWidth={2} fill="none" opacity={0.5} strokeLinecap="round" />
            <path d="M -23 -103.5 Q 0 -108.5 23 -103.5" stroke={L.topShade} strokeWidth={2.4} fill="none" opacity={0.7} strokeLinecap="round" />
            <path d="M -7 -100 L 0 -88 L 7 -100 L 7 -95.5 L 0 -84.5 L -7 -95.5 Z" fill={L.topShade} opacity={0.45} />
            {/* the hem's side slits */}
            <path d="M -42 8 L -41 24 M 42 8 L 41 24" stroke={L.line} strokeWidth={3} opacity={0.45} strokeLinecap="round" />
          </g>,
        )
      : L.outfit === 'tee'
        ? torsoWrap(
            <g>
              <path d="M -46 -112 Q 0 -124 46 -112 L 40 2 Q 0 12 -40 2 Z" fill={L.top} stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
              <path d="M 10 -116 Q 30 -114 46 -112 L 40 2 Q 26 8 12 9 Z" fill={L.topShade} opacity={0.55} />
              <path d="M -45 -76 L 45 -76 L 44 -54 L -44 -54 Z" fill={L.accent} opacity={0.9} />
              <path d="M -22 -118 Q 0 -100 22 -118" stroke={L.topShade} strokeWidth={6} fill="none" strokeLinecap="round" />
            </g>,
          )
        : torsoWrap(
            <g>
              {/* the long dress: an A-line from the shoulders to just above the ankles, drawn over the legs */}
              <path d="M -41 -112 Q 0 -126 41 -112 L 86 120 Q 0 136 -86 120 Z" fill={L.top} stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
              <path d="M 12 -118 Q 28 -116 41 -112 L 86 120 Q 42 131 16 132 Z" fill={L.topShade} opacity={0.5} />
              {/* a sash at the waist in the hijab's colour, and a plain hem line */}
              <path d="M -57 -38 Q 0 -29 57 -38 L 59 -19 Q 0 -27 -59 -19 Z" fill={L.hijab} />
              <path d="M -78 104 Q 0 118 78 104" stroke={L.topShade} strokeWidth={4} fill="none" opacity={0.8} />
            </g>,
          );
  const head = (
    <g transform={`rotate(${pose.tilt}) rotate(${pose.headTilt} 0 ${HEAD.y + 40})`}>
      {L.outfit === 'dress' ? (
        // the hijab's fall: one rounded mass framing the face and draping over the shoulders to the chest
        <path
          transform={`translate(${-pose.yaw * 8} 0)`}
          d={`M -80 -104 Q -90 -234 -40 -253 Q 0 -263 40 -253 Q 90 -234 80 -104 Q 84 -62 38 -54 L -38 -54 Q -84 -62 -80 -104 Z`}
          fill={L.hijab}
          stroke={L.line}
          strokeWidth={4}
          strokeLinejoin="round"
        />
      ) : null}
      <circle cx={HEAD.x} cy={HEAD.y} r={HEAD.r} fill={L.skin} stroke={L.line} strokeWidth={4} />
      <path d={`M ${HEAD.x + 14} ${HEAD.y + 58} A ${HEAD.r} ${HEAD.r} 0 0 0 ${HEAD.x + 60} ${HEAD.y + 14} A 70 70 0 0 1 ${HEAD.x + 14} ${HEAD.y + 58} Z`} fill={L.skinShade} />
      {L.outfit === 'koko' ? (
        // the peci: a black songkok, flat-topped with slightly slanted sides, sitting on the crown
        <g transform={`translate(${-pose.yaw * 10} 0)`}>
          <path d={`M -52 -202 L -46 -236 Q 0 -245 46 -236 L 52 -202 Q 26 -193 0 -193 Q -26 -193 -52 -202 Z`} fill={L.peci} stroke={L.line} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M -38 -230 Q -20 -236 -2 -237`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.16} />
        </g>
      ) : null}
      {L.outfit === 'tee' ? (
        // a side-swept fringe, his own silhouette (not Pip's tuft, not Mo's curls)
        <path transform={`translate(${-pose.yaw * 14} 0)`} d={`M -60 -188 Q -64 -242 0 -244 Q 64 -242 60 -188 Q 44 -209 8 -207 Q -34 -205 -60 -188 Z`} fill={L.hair} />
      ) : null}
      <Face expr={pose.expr} blink={pose.blink} look={pose.look} glasses={pose.glasses} yaw={pose.yaw} ink={L.face} glint={pose.glint} glintColor={pose.glintColor} />
      {L.outfit === 'dress' ? (
        // the fabric's edge hugging the forehead, so the hijab reads as wrapped, not as a helmet
        <path transform={`translate(${-pose.yaw * 6} 0)`} d={`M -59 -189 A 62.5 62.5 0 0 1 59 -189`} stroke={L.hijab} strokeWidth={15} fill="none" strokeLinecap="round" />
      ) : null}
    </g>
  );
  return (
    <g>
      {shadow > 0 ? <ellipse cx={pose.x} cy={pose.y + LEG_LEN * pose.scale + 10} rx={70 * pose.scale} ry={12 * pose.scale} fill="#000" opacity={0.25 * shadow} /> : null}
      <g transform={`translate(${pose.x} ${pose.y}) scale(${pose.scale}) rotate(${pose.spin} 0 -90)`} filter={`url(#${rimId})`}>
        <g transform={`translate(0 ${LEG_LEN}) scale(${1 + 0.6 * pose.squash} ${1 - pose.squash}) translate(0 ${-LEG_LEN})`}>
          {pose.yaw < 0 ? <>{limb(j.legR, 12, L.leg)}{shoe(j.legR)}{limb(j.legL, 12, L.leg)}{shoe(j.legL)}</> : <>{limb(j.legL, 12, L.leg)}{shoe(j.legL)}{limb(j.legR, 12, L.leg)}{shoe(j.legR)}</>}
          {pose.yaw < 0 ? <>{arm(j.armR)}{hand(j.armR, -1, pose.handR)}</> : <>{arm(j.armL)}{hand(j.armL, 1, pose.handL)}</>}
          {torso}
          {pose.yaw < 0 ? <>{arm(j.armL)}{hand(j.armL, 1, pose.handL)}</> : <>{arm(j.armR)}{hand(j.armR, -1, pose.handR)}</>}
          {head}
        </g>
      </g>
    </g>
  );
};
