import React from 'react';
import { D, S3, Glow, Dust, LightVeil, SCH, rnd } from '../../engine';

// Vertical sets for "tembus-dinding", drawn in a 1080 x 1920 world (YouTube Shorts 9:16). The landscape sets in
// the engine live in a 1920 x 1080 world, so this episode's places are built here, stacked tall: sky and roof in
// the upper half, the action in the middle, floor and ground in the lower third. Same dusk palette, same rule:
// every light comes from something you can see.

export const FLOOR_HOUSE = 1560; // the path/ground line at the front door
export const FLOOR_ROOM = 1500; // bedroom floor line
export const FLOOR_LIVE = 1560; // living room floor line

/** The dusk sky: gradient, a low sun with bloom, far rooftops. Shared by the house front and the porch shots. */
export const SkyV: React.FC<{ t: number; id: string; sunX?: number; sunY?: number }> = ({ t, id, sunX = 800, sunY = 660 }) => (
  <g>
    <defs>
      <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={D.skyTop} />
        <stop offset="52%" stopColor={D.skyMid} />
        <stop offset="100%" stopColor={D.horizon} />
      </linearGradient>
    </defs>
    <rect x={-600} y={-600} width={2280} height={2520} fill={`url(#${id}sky)`} />
    <Glow x={sunX} y={sunY} r={430} o={0.75} />
    <circle cx={sunX} cy={sunY} r={118} fill={D.sun} />
    <circle cx={sunX} cy={sunY} r={118} fill="none" stroke={D.warm} strokeWidth={5} opacity={0.6} />
    {/* far rooftops and chimneys across the horizon */}
    <path d="M -600 900 L -380 800 L -160 900 L -60 830 L 180 905 L 330 815 L 560 900 L 700 845 L 940 905 L 1120 825 L 1360 900 L 1680 900 L 1680 1100 L -600 1100 Z" fill="#241633" opacity={0.85} />
    {Array.from({ length: 26 }).map((_, i) => {
      const x = -520 + rnd(31, i) * 2100;
      const y = 920 + rnd(32, i) * 130;
      return rnd(33, i) > 0.45 ? <rect key={i} x={x} y={y} width={17} height={13} fill="#FFD39A" opacity={0.5 + rnd(34, i) * 0.4} /> : null;
    })}
    <Dust t={t} seed={7} x0={120} y0={300} w={840} h={700} n={26} o={0.35} />
  </g>
);

/** The house from the street: tall facade, a shut front door, one warm window, a porch lamp, the path down. */
export const HouseFrontV: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <SkyV t={t} id={id} />
    {/* the house body */}
    <rect x={110} y={640} width={860} height={920} fill="#503D5C" />
    <rect x={110} y={640} width={860} height={26} fill="#3A2B47" />
    <path d="M 60 660 L 540 470 L 1020 660 L 960 660 L 540 520 L 120 660 Z" fill="#2E2140" />
    <path d="M 120 660 L 540 520 L 960 660" stroke={S3.warm} strokeWidth={4} fill="none" opacity={0.35} />
    {/* left window, lit warm, curtains */}
    <rect x={168} y={880} width={212} height={290} fill="#2A1E33" />
    <rect x={182} y={894} width={88} height={262} fill="#FFC98A" opacity={0.92} />
    <rect x={278} y={894} width={88} height={262} fill="#FFB46A" opacity={0.85} />
    <path d="M 182 894 L 236 894 L 224 1156 L 182 1156 Z" fill="#7A4460" opacity={0.55} />
    <path d="M 366 894 L 320 894 L 332 1156 L 366 1156 Z" fill="#7A4460" opacity={0.55} />
    <rect x={168} y={880} width={212} height={290} fill="none" stroke="#241A2E" strokeWidth={10} />
    <Glow x={274} y={1025} r={300} o={0.4} />
    {/* the front door, shut: tall panel door, knob, a step */}
    <rect x={448} y={952} width={184} height={608} fill="#3A2A3E" />
    <rect x={466} y={976} width={148} height={250} fill="none" stroke="#241A2A" strokeWidth={7} />
    <rect x={466} y={1252} width={148} height={210} fill="none" stroke="#241A2A" strokeWidth={7} />
    <rect x={448} y={952} width={184} height={608} fill="none" stroke="#1E1424" strokeWidth={9} />
    <path d="M 632 952 L 632 1560" stroke={S3.warm} strokeWidth={4} opacity={0.55} />
    <circle cx={606} cy={1270} r={13} fill="#C8A165" stroke="#8A6A3E" strokeWidth={3} />
    <rect x={420} y={1560} width={240} height={26} fill="#3A2C33" />
    <rect x={396} y={1586} width={288} height={24} fill="#33252D" />
    {/* porch lamp on the right of the door, and its pool of light */}
    <rect x={872} y={946} width={10} height={64} fill="#1E1424" />
    <path d="M 838 1010 L 916 1010 L 898 1078 L 856 1078 Z" fill="#241A2E" />
    <circle cx={877} cy={1052} r={17} fill="#FFE2B0" />
    <Glow x={877} y={1052} r={215} o={0.55} />
    {/* a small dark window right, unlit */}
    <rect x={716} y={900} width={110} height={150} fill="#241A30" stroke="#1E1424" strokeWidth={8} />
    {/* ground and the path to the door */}
    <rect x={-600} y={1610} width={2280} height={920} fill="#1D1428" />
    <path d="M 452 1610 L 628 1610 L 760 1920 L 320 1920 Z" fill="#4E3A34" />
    <path d="M 452 1610 L 628 1610 L 760 1920 L 320 1920 Z" fill="none" stroke="#2E211E" strokeWidth={4} />
    {[0, 1, 2, 3].map((k) => (
      <path key={k} d={`M ${438 - k * 12} ${1690 + k * 74} L ${642 + k * 12} ${1690 + k * 74}`} stroke="#2E211E" strokeWidth={4} opacity={0.7} />
    ))}
    {/* bushes and a fence silhouette in the foreground corners */}
    <path d="M -600 1920 L -600 1700 Q -420 1620 -300 1706 Q -160 1640 -60 1720 L -40 1920 Z" fill="#120C1C" />
    <path d="M 1680 1920 L 1680 1680 Q 1480 1610 1360 1700 Q 1240 1636 1120 1716 L 1100 1920 Z" fill="#120C1C" />
    <LightVeil id={`${id}veil`} lights={[[274, 1025, 300], [877, 1052, 215], [800, 660, 330]]} o={0.34} />
    <Dust t={t} seed={11} x0={700} y0={980} w={330} h={420} n={18} o={0.5} />
  </g>
);

/** The front door in profile (a cutaway): dusk porch on the left, the door slab in the middle, warm hall on the right. */
export const DoorCutV: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={D.skyTop} />
        <stop offset="60%" stopColor={D.skyMid} />
        <stop offset="100%" stopColor={D.horizon} />
      </linearGradient>
    </defs>
    <rect x={-700} y={-500} width={1150} height={2000} fill={`url(#${id}sky)`} />
    <Glow x={120} y={420} r={330} o={0.6} />
    <circle cx={120} cy={420} r={74} fill={D.sun} />
    {/* inside: warm hall wall */}
    <rect x={584} y={-500} width={1300} height={2000} fill="#5C4038" />
    <rect x={584} y={240} width={1300} height={14} fill="#4A332C" />
    <rect x={690} y={520} width={190} height={250} fill="#33231F" />
    <rect x={706} y={536} width={158} height={218} fill="#7A5A8A" />
    <circle cx={785} cy={612} r={36} fill="#FFB46A" opacity={0.8} />
    <path d="M 706 754 L 864 612" stroke="#33231F" strokeWidth={6} />
    {/* a floor lamp inside, right of the door, inside the shot's frame */}
    <rect x={950} y={900} width={12} height={600} fill="#241A2E" />
    <path d="M 898 900 L 1014 900 L 988 790 L 924 790 Z" fill="#FFD39A" />
    <Glow x={956} y={860} r={330} o={0.55} />
    {/* the porch side: bushes and a potted plant, so the outside is furnished too */}
    <circle cx={40} cy={1470} r={95} fill="#14101F" />
    <circle cx={170} cy={1495} r={70} fill="#181226" />
    <path d="M 292 1500 L 368 1500 L 356 1420 L 304 1420 Z" fill="#8A4A34" />
    <circle cx={330} cy={1392} r={42} fill="#2E4A2A" />
    <circle cx={296} cy={1412} r={28} fill="#35542F" />
    <circle cx={364} cy={1412} r={28} fill="#35542F" />
    {/* the door slab itself, thick, with its frame and knob */}
    <rect x={492} y={180} width={100} height={1320} fill="#2E1F30" />
    <rect x={500} y={180} width={84} height={1320} fill="#4A3049" />
    <path d="M 500 420 L 584 420 M 500 1180 L 584 1180" stroke="#33222F" strokeWidth={7} />
    <path d="M 584 180 L 584 1500" stroke={S3.warm} strokeWidth={4} opacity={0.5} />
    <circle cx={566} cy={1020} r={12} fill="#C8A165" stroke="#8A6A3E" strokeWidth={3} />
    {/* floor across the whole shot */}
    <rect x={-700} y={1500} width={2584} height={700} fill="#3A2A2E" />
    {Array.from({ length: 12 }).map((_, i) => (
      <path key={i} d={`M ${-700 + i * 220} 1500 L ${-760 + i * 220} 2200`} stroke="#2A1C20" strokeWidth={4} />
    ))}
    <rect x={-700} y={1500} width={2584} height={7} fill={S3.warm} opacity={0.4} />
    {/* a rug inside */}
    <path d="M 760 1620 L 1420 1620 L 1500 1800 L 700 1800 Z" fill="#6A3644" />
    <path d="M 760 1620 L 1420 1620 L 1500 1800 L 700 1800 Z" fill="none" stroke="#8A4A5A" strokeWidth={5} />
    <LightVeil id={`${id}veil`} lights={[[956, 860, 320], [120, 420, 300]]} o={0.4} />
    <Dust t={t} seed={13} x0={660} y0={700} w={300} h={500} n={18} o={0.5} />
  </g>
);

/** The corridor side of the bedroom wall: one long wall, the bedroom door shut at the right, light under it. */
export const CorridorV: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <rect x={-500} y={-500} width={2080} height={2060} fill={S3.wall} />
    <rect x={-500} y={880} width={2080} height={16} fill={S3.trim} />
    <rect x={-500} y={896} width={2080} height={664} fill="#3E3446" />
    {/* a framed print on the corridor wall */}
    <rect x={120} y={430} width={190} height={250} fill="#241A2E" />
    <rect x={136} y={446} width={158} height={218} fill="#5A6E8A" />
    <circle cx={215} cy={540} r={42} fill="#FFB46A" opacity={0.85} />
    <path d="M 136 664 L 294 580 L 294 664 Z" fill="#33253F" />
    {/* the bedroom door, shut, at the right: warm light leaking under it */}
    <rect x={806} y={560} width={196} height={1000} fill="#3A2A3E" />
    <rect x={824} y={584} width={160} height={300} fill="none" stroke="#241A2A" strokeWidth={7} />
    <rect x={824} y={916} width={160} height={330} fill="none" stroke="#241A2A" strokeWidth={7} />
    <rect x={806} y={560} width={196} height={1000} fill="none" stroke="#1E1424" strokeWidth={9} />
    <circle cx={838} cy={1080} r={13} fill="#C8A165" stroke="#8A6A3E" strokeWidth={3} />
    <rect x={806} y={1546} width={196} height={9} fill="#FFC98A" opacity={0.95} />
    <Glow x={904} y={1560} r={190} o={0.4} />
    {/* a wall light on the left, the corridor's source */}
    <rect x={-40} y={600} width={10} height={54} fill="#1E1424" />
    <path d="M -72 654 L 2 654 L -12 716 L -58 716 Z" fill="#241A2E" />
    <circle cx={-35} cy={694} r={14} fill="#FFE2B0" />
    <Glow x={-35} y={694} r={250} o={0.55} />
    {/* floor */}
    <rect x={-500} y={1560} width={2080} height={700} fill={S3.floor} />
    {Array.from({ length: 10 }).map((_, i) => (
      <path key={i} d={`M ${-500 + i * 200} 1560 L ${-560 + i * 200} 2260`} stroke="#22181D" strokeWidth={4} />
    ))}
    <rect x={-500} y={1560} width={2080} height={6} fill={S3.warm} opacity={0.35} />
    <path d="M 180 1700 L 700 1700 L 770 1880 L 120 1880 Z" fill="#4A2C3A" />
    <LightVeil id={`${id}veil`} lights={[[-35, 694, 240], [904, 1560, 180]]} o={0.42} />
  </g>
);

/** The bedroom from inside: bed along the bottom, a window with the dusk, a lamp, and the wall he comes through. */
export const BedroomV: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <rect x={-500} y={-500} width={2080} height={2000} fill="#46344C" />
    <rect x={-500} y={820} width={2080} height={14} fill="#33253F" />
    {/* window upper right onto the dusk */}
    <rect x={660} y={300} width={300} height={430} fill="#241A30" />
    <rect x={676} y={316} width={268} height={398} fill="#6E3A6E" />
    <rect x={676} y={316} width={268} height={398} fill={D.horizon} opacity={0.35} />
    <circle cx={862} cy={600} r={52} fill={D.sun} opacity={0.9} />
    <path d="M 676 316 L 730 316 L 716 714 L 676 714 Z" fill="#4A2C4E" opacity={0.6} />
    <path d="M 944 316 L 890 316 L 904 714 L 944 714 Z" fill="#4A2C4E" opacity={0.6} />
    <rect x={660} y={300} width={300} height={430} fill="none" stroke="#241A2E" strokeWidth={10} />
    <Glow x={810} y={515} r={330} o={0.35} />
    {/* poster left */}
    <rect x={96} y={360} width={180} height={240} fill="#241A2E" />
    <rect x={110} y={374} width={152} height={212} fill="#37505E" />
    <path d="M 110 586 L 262 470 L 262 586 Z" fill="#22333E" />
    <circle cx={150} cy={420} r={20} fill="#FFD39A" />
    {/* the wall panel at the left edge that he phases through: a thicker slab, edge-on */}
    <rect x={-500} y={-500} width={560} height={2000} fill="#3B2A44" />
    <rect x={52} y={-500} width={8} height={2000} fill={S3.warm} opacity={0.3} />
    {/* pendant from the top */}
    <rect x={534} y={-500} width={9} height={560} fill="#1E1424" />
    <path d="M 452 60 L 626 60 L 584 168 L 494 168 Z" fill="#241A2E" />
    <circle cx={539} cy={150} r={20} fill="#FFE2B0" />
    <Glow x={539} y={160} r={330} o={0.5} />
    {/* floor */}
    <rect x={-500} y={FLOOR_ROOM} width={2080} height={720} fill={S3.floor} />
    {Array.from({ length: 10 }).map((_, i) => (
      <path key={i} d={`M ${-500 + i * 200} ${FLOOR_ROOM} L ${-560 + i * 200} 2220`} stroke="#22181D" strokeWidth={4} />
    ))}
    <rect x={-500} y={FLOOR_ROOM} width={2080} height={6} fill={S3.warm} opacity={0.35} />
    {/* the bed, lower right: headboard, duvet, pillow */}
    <rect x={430} y={1330} width={560} height={66} fill="#33253F" />
    <rect x={430} y={1396} width={560} height={120} fill="#5A6E8A" />
    <rect x={430} y={1396} width={560} height={120} fill="#FFFFFF" opacity={0.08} />
    <rect x={452} y={1352} width={170} height={76} rx={18} fill="#EFE6D4" />
    <path d="M 430 1450 Q 710 1410 990 1450 L 990 1516 L 430 1516 Z" fill="#46607A" />
    <rect x={430} y={1516} width={560} height={26} fill="#241A2E" />
    {/* nightstand with a small lamp at the bed's left */}
    <rect x={300} y={1420} width={110} height={96} fill="#33253F" />
    <rect x={346} y={1330} width={8} height={66} fill="#1E1424" />
    <path d="M 318 1330 L 382 1330 L 368 1272 L 332 1272 Z" fill="#FFD39A" />
    <Glow x={350} y={1300} r={180} o={0.5} />
    <LightVeil id={`${id}veil`} lights={[[539, 160, 300], [810, 515, 300], [350, 1300, 170]]} o={0.4} />
    <Dust t={t} seed={17} x0={420} y0={200} w={300} h={600} n={16} o={0.45} />
  </g>
);

/** The kitchen corner: a tall fridge in the middle, a pendant over it, counter hinted at the bottom. */
export const FridgeV: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <rect x={-500} y={-500} width={2080} height={2000} fill="#3E3A52" />
    <rect x={-500} y={900} width={2080} height={12} fill="#2C2840" />
    {/* pendant */}
    <rect x={534} y={-500} width={9} height={520} fill="#17131F" />
    <path d="M 452 20 L 626 20 L 584 128 L 494 128 Z" fill="#1E1A2A" />
    <circle cx={539} cy={112} r={19} fill="#FFE2B0" />
    <Glow x={539} y={120} r={320} o={0.5} />
    {/* splashback tiles behind the fridge's left shoulder */}
    {Array.from({ length: 5 }).map((_, r) =>
      Array.from({ length: 3 }).map((__, c) => (
        <rect key={`${r}-${c}`} x={-40 + c * 92} y={980 + r * 92} width={84} height={84} fill={['#46506E', '#3E4A66'][((r + c) % 2 + 2) % 2]} opacity={0.8} />
      )),
    )}
    {/* the fridge: a tall two-door body, a step darker than a face */}
    <rect x={300} y={330} width={520} height={1300} rx={26} fill="#8E99A8" />
    <rect x={300} y={330} width={520} height={1300} rx={26} fill="#0E0C1E" opacity={0.18} />
    <path d="M 300 356 L 300 1604" stroke="#E8EDF4" strokeWidth={7} opacity={0.5} />
    <path d="M 300 760 L 820 760" stroke="#5E6878" strokeWidth={8} />
    <rect x={330} y={806} width={16} height={210} rx={8} fill="#5E6878" />
    <rect x={330} y={520} width={16} height={130} rx={8} fill="#5E6878" />
    {/* magnets and a shopping note on the upper door (marks, no words) */}
    <circle cx={620} cy={480} r={17} fill="#C0392B" />
    <circle cx={676} cy={540} r={14} fill="#E9C46A" />
    <circle cx={600} cy={580} r={12} fill="#5BE08A" />
    <g transform="rotate(-5 700 640)">
      <rect x={646} y={586} width={108} height={128} fill="#EFE6D4" />
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={`M 660 ${616 + k * 24} L 740 ${616 + k * 24}`} stroke="#B9C4D6" strokeWidth={4} />
      ))}
    </g>
    {/* floor and a counter edge at the bottom right */}
    <rect x={-500} y={1630} width={2080} height={600} fill="#2A2438" />
    <rect x={-500} y={1630} width={2080} height={6} fill={S3.warm} opacity={0.3} />
    <rect x={856} y={1420} width={420} height={210} fill="#4A4038" />
    <rect x={856} y={1420} width={420} height={26} fill="#6B5747" />
    <ellipse cx={300 + 260} cy={1652} rx={290} ry={20} fill="#000" opacity={0.3} />
    <LightVeil id={`${id}veil`} lights={[[539, 120, 300]]} o={0.42} />
    <Dust t={t} seed={19} x0={400} y0={160} w={300} h={500} n={14} o={0.4} />
  </g>
);

/** Inside the fridge: cold shelves, jars in silhouette, one can, a small cold lamp at the top. */
export const FridgeInsideV: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#16222E" />
    <rect x={-300} y={-300} width={1680} height={2520} fill="#9FC0FF" opacity={0.05} />
    {/* the cold lamp */}
    <rect x={470} y={120} width={140} height={34} rx={10} fill="#DCEAFF" />
    <Glow x={540} y={170} r={430} kind="cool" o={0.55} />
    {[620, 980, 1340].map((y, si) => (
      <g key={si}>
        <rect x={60} y={y} width={960} height={22} fill="#3E5A74" />
        <rect x={60} y={y} width={960} height={6} fill="#9FC0FF" opacity={0.5} />
      </g>
    ))}
    {/* jars and bottles on the top shelf */}
    {[150, 300, 760, 880].map((x, i) => (
      <g key={i}>
        <rect x={x} y={470} width={86} height={150} rx={12} fill={['#5A7A5E', '#7A5A4A', '#5E6E8A', '#6E5A7A'][i]} />
        <rect x={x + 14} y={442} width={58} height={28} rx={6} fill="#2E3E4E" />
      </g>
    ))}
    {/* cartons on the bottom shelf */}
    <rect x={180} y={1180} width={130} height={160} fill="#7A6A4A" />
    <path d="M 180 1180 L 245 1130 L 310 1180" fill="#8A7A56" />
    <rect x={700} y={1200} width={110} height={140} rx={10} fill="#5E7A6E" />
    {/* cold mist at the bottom */}
    <ellipse cx={540} cy={1560} rx={560} ry={90} fill="#BFD9FF" opacity={0.1} />
    <ellipse cx={300} cy={1640} rx={420} ry={70} fill="#BFD9FF" opacity={0.08} />
    <LightVeil id={`${id}veil`} lights={[[540, 170, 400]]} o={0.38} />
    <Dust t={t} seed={23} x0={150} y0={250} w={780} h={900} n={22} o={0.35} />
  </g>
);

/** The living room: a sofa, a floor lamp (warm), a TV's cool glow on the right wall, a rug on boards. */
export const LivingRoomV: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <rect x={-500} y={-500} width={2080} height={2060} fill="#4A3444" />
    <rect x={-500} y={860} width={2080} height={14} fill="#33222E" />
    {/* framed prints */}
    <rect x={90} y={380} width={170} height={220} fill="#241A2E" />
    <rect x={104} y={394} width={142} height={192} fill="#6E5A7A" />
    <circle cx={175} cy={470} r={34} fill="#FFD39A" opacity={0.85} />
    {/* the TV on the right wall, on, cool light */}
    <rect x={760} y={420} width={280} height={400} rx={10} fill="#101018" />
    <rect x={776} y={436} width={248} height={368} rx={6} fill="#3E6E9E" />
    <path d="M 776 700 L 1024 560 L 1024 804 L 776 804 Z" fill="#5E9EC9" opacity={0.6} />
    <circle cx={850} cy={540} r={30} fill="#FFE2B0" opacity={0.9} />
    <Glow x={900} y={620} r={330} kind="cool" o={0.4} />
    {/* floor lamp left, warm */}
    <rect x={150} y={820} width={11} height={740} fill="#1E1424" />
    <path d="M 92 820 L 218 820 L 192 690 L 118 690 Z" fill="#FFD39A" />
    <Glow x={155} y={770} r={300} o={0.55} />
    {/* floor */}
    <rect x={-500} y={FLOOR_LIVE} width={2080} height={700} fill={S3.floor} />
    {Array.from({ length: 10 }).map((_, i) => (
      <path key={i} d={`M ${-500 + i * 200} ${FLOOR_LIVE} L ${-560 + i * 200} 2260`} stroke="#22181D" strokeWidth={4} />
    ))}
    <rect x={-500} y={FLOOR_LIVE} width={2080} height={6} fill={S3.warm} opacity={0.35} />
    {/* the rug */}
    <path d="M 240 1660 L 840 1660 L 920 1880 L 170 1880 Z" fill="#5E3A52" />
    <path d="M 240 1660 L 840 1660 L 920 1880 L 170 1880 Z" fill="none" stroke="#7A4A68" strokeWidth={5} />
    {/* the sofa, lower centre-right */}
    <rect x={430} y={1300} width={520} height={90} rx={26} fill="#37505E" />
    <rect x={410} y={1380} width={560} height={150} rx={22} fill="#2E4452" />
    <rect x={410} y={1500} width={560} height={34} fill="#22333E" />
    <path d="M 560 1390 L 560 1500 M 820 1390 L 820 1500" stroke="#22333E" strokeWidth={7} />
    {/* a plant at the far right */}
    <rect x={990} y={1470} width={64} height={90} fill="#6B4228" />
    {[-30, 0, 30].map((a, i) => (
      <path key={i} d={`M 1022 1470 Q ${1022 + a * 2.2} 1330 ${1022 + a * 3.4} 1300`} stroke="#3E6E46" strokeWidth={13} fill="none" strokeLinecap="round" />
    ))}
    <LightVeil id={`${id}veil`} lights={[[155, 770, 280], [900, 620, 300]]} o={0.42} />
    <Dust t={t} seed={29} x0={60} y0={760} w={260} h={500} n={14} o={0.4} />
  </g>
);

/** The science ground: a dark blueprint grid with registration marks (vertical twin of the engine's Schematic). */
export const SchematicV: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill={SCH.ground} />
    {Array.from({ length: 21 }).map((_, i) => (
      <path key={`v${i}`} d={`M ${-300 + i * 84} -300 L ${-300 + i * 84} 2220`} stroke={SCH.grid} strokeWidth={2} />
    ))}
    {Array.from({ length: 31 }).map((_, i) => (
      <path key={`h${i}`} d={`M -300 ${-300 + i * 84} L 1380 ${-300 + i * 84}`} stroke={SCH.grid} strokeWidth={2} />
    ))}
    {[[70, 70], [1010, 70], [70, 1850], [1010, 1850]].map(([x, y], i) => (
      <g key={i} stroke={SCH.dim} strokeWidth={4}>
        <path d={`M ${x - 26} ${y} L ${x + 26} ${y} M ${x} ${y - 26} L ${x} ${y + 26}`} />
      </g>
    ))}
  </g>
);

/** The earth in cross-section: strata bands that scroll up past a falling Pip. Drawn for a group translated by -scroll. */
export const EarthBands: React.FC = () => {
  const band = (y: number, h: number, fill: string, seed: number) => (
    <g key={y}>
      <rect x={-300} y={y} width={1680} height={h} fill={fill} />
      {Array.from({ length: 9 }).map((_, i) => {
        const x = -220 + rnd(seed, i) * 1500;
        const yy = y + 30 + rnd(seed + 1, i) * (h - 60);
        return <ellipse key={i} cx={x} cy={yy} rx={16 + rnd(seed + 2, i) * 30} ry={10 + rnd(seed + 3, i) * 16} fill="#000" opacity={0.16} />;
      })}
    </g>
  );
  const seq: [number, string][] = [[560, '#8A5A34'], [560, '#B28D54'], [560, '#6E6A72'], [560, '#3E3A4A']];
  const rows: React.ReactNode[] = [];
  for (let base = -560; base < 2240; base += 2240) {
    rows.push(band(base, 560, '#4A3226', 41));
    seq.forEach(([h, fill], k) => rows.push(band(base + 560 + k * 560, h, fill, 43 + k)));
  }
  return <g>{rows}</g>;
};
