import React from 'react';
import {
  FONT, ShotProps, clamp, lerp, easeOut, backOut, kf, camV,
} from '../../engine';
import {
  Cahaya, Figur, JalurJejak, KotaNiniwe, Pelabuhan, Kapal, OmbakLayer, Hujan,
  IkanBesar, HiuPaus, PohonLabu, BawahLaut, Pantai, INK,
} from './sets';

// "Kisah Nabi Yunus dan Ikan Besar" — 27 shots in a native 1080x1920 world. Nabi Yunus is
// NEVER drawn (see sets.tsx): footprints, the ship, and a soft light carry his presence.
// Every shot is a pure function of its own clock t.

const Frame: React.FC<{ cam: string; children: React.ReactNode }> = ({ cam, children }) => <g transform={cam}>{children}</g>;
const LINEAR = (t: number) => t;

// ---------------------------------------------------------------- S1: Niniwe, wide
const S1: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1030, 0.92)}>
    <KotaNiniwe id="s1" t={t} mode="siang" />
    <Figur x={300} y={1560} s={0.6} baju="#97754E" pose="berdiri" />
    <Figur x={742} y={1560} s={0.55} baju="#8A6844" pose="berdiri" hadap={-1} />
    <Figur x={838} y={1560} s={0.5} baju="#A9805A" pose="berdiri" />
  </Frame>
);

// ---------------------------------------------------------------- S2: the rejection
const S2: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(545, 1200, 1.22)}>
    <KotaNiniwe id="s2" t={t} mode="siang" />
    <Figur x={330} y={1560} s={1.02} baju="#8A6844" pose="silang" />
    <Figur x={560} y={1560} s={1.08} baju="#A9805A" pose="silang" hadap={-1} />
    <Figur x={790} y={1560} s={1.02} baju="#97754E" pose="belakang" hadap={-1} />
  </Frame>
);

// ---------------------------------------------------------------- S3: footprints at the gate, dusk
const S3: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(520, 1160, 0.95)}>
    <KotaNiniwe id="s3" t={t} mode="senja" />
    <JalurJejak x0={520} y0={1580} x1={120} y1={1980} total={7} nampak={Math.min(7, 2 + Math.floor(t / 7))} />
  </Frame>
);

// ---------------------------------------------------------------- S4: the title over the harbour
/** 8-point star (khatam geometry), as in puasa's approved Zamrud E3 title. */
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

/** The series' Zamrud E3 title, adapted to this episode's text: white line(s) with a dark
 *  outline; the key line white on a deep emerald pill with the gold khatam lattice at 14%
 *  fading behind the text and a gold divider flourish under the pill. No crescent logo. */
const JudulZamrud: React.FC<{ t: number }> = ({ t }) => {
  const stars: React.ReactNode[] = [];
  for (let row = 0; row < 2; row++) {
    const cy = row === 0 ? 578 : 650;
    const x0 = row === 0 ? 132 : 168;
    for (let x = x0; x <= 948; x += 72) {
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
          x={540} y={452} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={96}
          fill="#FFFFFF" stroke="#1A1230" strokeWidth={9} paintOrder="stroke"
          opacity={clamp(lt / 5)}
          transform={`translate(540 452) scale(${sLine}) translate(-540 -452)`}
        >
          KISAH NABI YUNUS
        </text>
      )}
      {keyS > 0 && (
        <g opacity={clamp(keyLt / 5)} transform={`translate(540 614) scale(${keyS}) translate(-540 -614)`}>
          <defs>
            <clipPath id="ypill">
              <rect x={90} y={542} width={900} height={144} rx={72} />
            </clipPath>
            <radialGradient id="yfade" gradientUnits="userSpaceOnUse" cx={540} cy={614} r={470}>
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.08} />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.35} />
              <stop offset="75%" stopColor="#FFFFFF" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={1} />
            </radialGradient>
            <mask id="ymask" maskUnits="userSpaceOnUse" x={90} y={542} width={900} height={144}>
              <rect x={90} y={542} width={900} height={144} fill="url(#yfade)" />
            </mask>
          </defs>
          <rect x={90} y={542} width={900} height={144} rx={72} fill={TITLE_EMERALD} />
          <g clipPath="url(#ypill)" mask="url(#ymask)" fill={TITLE_GOLD} fillOpacity={0.14}>
            {stars}
          </g>
          <text x={540} y={642} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={98} fill="#FFFFFF">
            DAN IKAN BESAR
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

const S4: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1000, 0.9)}>
    <Pelabuhan id="s4" t={t} />
    <g transform={`translate(636 1332) rotate(${Math.sin(t * 0.07) * 1.6})`}>
      <Kapal t={t} s={0.62} />
    </g>
    {/* the gangplank: from the quay's edge (299,1413) up to the ship's rail (421,1267);
        footprints cross the quay toward its foot — he boards, unseen */}
    <g transform="rotate(-50 360 1340)">
      <rect x={265} y={1328} width={190} height={24} rx={8} fill="#7D5A3E" stroke={INK} strokeWidth={4} />
    </g>
    <JalurJejak x0={452} y0={1452} x1={322} y1={1410} total={4} nampak={Math.min(4, 1 + Math.floor(t / 9))} />
    <Figur x={238} y={1400} s={0.78} baju="#8A6844" pose="berdiri" surban={false} />
    <Figur x={330} y={1400} s={0.72} baju="#97754E" pose="pegang" surban={false} />
    <JudulZamrud t={t} />
  </Frame>
);

// ---------------------------------------------------------------- S5: the sky darkens
const S5: React.FC<ShotProps> = ({ t, len }) => {
  const dark = clamp(t / Math.max(1, len - 6));
  return (
    <Frame cam={camV(540, 1000, 0.95)}>
      <rect x={-700} y={-500} width={2500} height={1600} fill="#7FB2D9" />
      <rect x={-700} y={-500} width={2500} height={1600} fill="#2A3247" opacity={dark * 0.82} />
      <g fill="#3A4152" opacity={0.25 + dark * 0.75}>
        <ellipse cx={lerp(1500, 700, dark)} cy={240} rx={430} ry={120} />
        <ellipse cx={lerp(1900, 1050, dark)} cy={330} rx={520} ry={140} />
        <ellipse cx={lerp(-600, 150, dark)} cy={300} rx={460} ry={120} />
      </g>
      <OmbakLayer t={t} yBase={1120} amp={16 + dark * 14} len={210} color="#2E6B8A" speed={0.05} />
      <g transform={`translate(540 1062) rotate(${Math.sin(t * 0.1) * (2 + dark * 3)})`}>
        <Kapal t={t} s={0.92} />
      </g>
      <OmbakLayer t={t + 40} yBase={1210} amp={20 + dark * 16} len={170} color="#245A76" speed={0.065} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S6: the storm
const S6: React.FC<ShotProps> = ({ t }) => {
  const rock = kf(t % 52, [[0, -6], [13, 5], [26, -7], [39, 6], [52, -6]]);
  return (
    <Frame cam={camV(540, 1000, 0.95)}>
      <rect x={-700} y={-500} width={2500} height={1600} fill="#232733" />
      <g fill="#171B26">
        <ellipse cx={300} cy={230} rx={520} ry={150} />
        <ellipse cx={900} cy={330} rx={600} ry={170} />
      </g>
      <OmbakLayer t={t} yBase={1060} amp={44} len={200} color="#1D2E3D" speed={0.09} />
      <g transform={`translate(540 1030) rotate(${rock})`}>
        <Kapal t={t} s={0.95} layar={0.4} />
      </g>
      <OmbakLayer t={t + 77} yBase={1200} amp={52} len={160} color="#16242F" speed={0.11} />
      <g stroke="#EAF6FA" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7}>
        <path d="M -80 1150 q 60 -34 120 0" />
        <path d="M 880 1240 q 60 -34 120 0" />
        <path d="M 420 1300 q 60 -34 120 0" />
      </g>
      <Hujan t={t} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S7: on deck in the storm
const S7: React.FC<ShotProps> = ({ t }) => {
  const rock = kf(t % 46, [[0, -3.5], [12, 3], [24, -4], [36, 3.5], [46, -3.5]]);
  return (
    <Frame cam={camV(540, 940, 1.28)}>
      <rect x={-700} y={-500} width={2500} height={1500} fill="#2A3247" />
      <OmbakLayer t={t} yBase={760} amp={30} len={180} color="#1D2E3D" speed={0.1} />
      <g transform={`translate(540 1090) rotate(${rock})`}>
        <Kapal t={t} s={1.05} layar={0.25} />
        <Figur x={-190} y={-6} s={0.62} baju="#8A6844" pose="pegang" hadap={1} surban={false} bayangan={0.5} />
        <Figur x={215} y={-6} s={0.62} baju="#97754E" pose="pegang" hadap={-1} surban={false} bayangan={0.5} />
        <Figur x={330} y={-2} s={0.58} baju="#A9805A" pose="berdiri" hadap={-1} surban={false} bayangan={0.5} />
      </g>
      <Hujan t={t} n={30} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S8: the lots, close
const S8: React.FC<ShotProps> = ({ t, len }) => {
  const draw = easeOut(clamp((t - len * 0.35) / (len * 0.45)));
  return (
    <Frame cam={camV(540, 990, 1.12)}>
      <rect x={-700} y={-500} width={2500} height={2460} fill="#4A3122" />
      {[-300, 60, 420, 780, 1140, 1500].map((y) => (
        <line key={y} x1={-700} y1={y + 500} x2={1800} y2={y + 500} stroke="#38241A" strokeWidth={8} opacity={0.65} />
      ))}
      <ellipse cx={540} cy={1080} rx={430} ry={240} fill="#FFD9A0" opacity={0.1} />
      {/* the bowl of lots */}
      <g transform="translate(540 1120)">
        <ellipse rx={308} ry={104} fill="#2E1D14" />
        <ellipse rx={308} ry={104} fill="none" stroke="#8A6242" strokeWidth={16} />
        <ellipse rx={262} ry={82} fill="#54382A" />
        {/* the lot sticks, fanned in the bowl */}
        {[-120, -60, 0, 60, 120].map((dx, i) => (
          <g key={i} transform={`translate(${dx} ${-18 + Math.abs(dx) * 0.12}) rotate(${dx * 0.16})`}>
            <rect x={-13} y={-58} width={26} height={116} rx={12} fill="#D9BE85" stroke={INK} strokeWidth={3.5} />
            <circle cy={-34} r={7} fill="#7A4A2E" />
          </g>
        ))}
      </g>
      {/* the drawn lot, lifted out — the hand GRIPS its top: sleeve, stick and hand are
          one group, so the hand can never drift off the stick */}
      <g transform={`translate(${540 + draw * 150} ${1006 - draw * 210}) rotate(${draw * 24})`}>
        <path d="M 168 -128 L 30 -62 L 44 -2 L 168 -56 Z" fill="#97754E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={-15} y={-66} width={30} height={132} rx={14} fill="#EBD3A4" stroke={INK} strokeWidth={4} />
        <circle cy={-40} r={8.5} fill="#B3402A" />
        <circle cx={7} cy={-50} r={36} fill="#DFAF7E" stroke={INK} strokeWidth={5} />
      </g>
      {/* one more hand, holding the bowl's rim from off-frame left */}
      <g transform="translate(196 1092)">
        <path d="M -190 60 L -30 16 L -22 84 L -190 130 Z" fill="#8A6844" stroke={INK} strokeWidth={6} />
        <circle r={37} fill="#DFAF7E" stroke={INK} strokeWidth={5} />
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S9: the sailors' faces
const S9: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1080, 1.06)}>
    <rect x={-700} y={-500} width={2500} height={1500} fill="#2A3247" />
    <OmbakLayer t={t} yBase={900} amp={26} len={180} color="#1D2E3D" speed={0.1} />
    <rect x={-700} y={1330} width={2500} height={34} fill="#54382A" />
    <rect x={-700} y={1364} width={2500} height={1100} fill="#38241A" />
    <Figur x={252} y={1560} s={1.3} baju="#8A6844" pose="berdiri" surban={false} />
    <Figur x={548} y={1580} s={1.42} baju="#97754E" pose="berdiri" surban={false} />
    <Figur x={852} y={1560} s={1.3} baju="#A9805A" pose="berdiri" hadap={-1} surban={false} />
    {/* all eyes to the right edge of frame — toward Yunus, who is never shown */}
    <g fill="#BFE0EA" opacity={0.8}>
      <path d="M 330 1082 q 6 16 -2 26 q -10 -10 -2 -26 Z" />
      <path d="M 640 1052 q 6 16 -2 26 q -10 -10 -2 -26 Z" />
    </g>
  </Frame>
);

// ---------------------------------------------------------------- S10: the splash
const S10: React.FC<ShotProps> = ({ t, len }) => {
  const p = clamp(t / (len * 0.55));
  const colH = Math.sin(Math.min(1, p) * Math.PI) * 300;
  return (
    <Frame cam={camV(540, 1020, 0.95)}>
      <rect x={-700} y={-500} width={2500} height={1600} fill="#232733" />
      <OmbakLayer t={t} yBase={1080} amp={42} len={200} color="#1D2E3D" speed={0.09} />
      <g transform="translate(792 1010) rotate(-5)">
        <Kapal t={t} s={0.8} layar={0.35} />
      </g>
      {/* the splash: a white column, droplets, and rings — no figure enters the water on screen */}
      <g transform="translate(318 1170)">
        <path d={`M -54 0 Q -30 ${-colH} 0 ${-colH - 26} Q 30 ${-colH} 54 0 Q 0 26 -54 0 Z`} fill="#EAF6FA" opacity={0.92} />
        {[-70, -34, 0, 38, 74].map((dx, i) => (
          <circle key={i} cx={dx * (0.6 + p * 0.7)} cy={-colH - 30 - (i % 3) * 36 * p} r={9 - (i % 3) * 2} fill="#EAF6FA" opacity={0.9 - p * 0.3} />
        ))}
        <ellipse rx={70 + p * 130} ry={16 + p * 22} fill="none" stroke="#EAF6FA" strokeWidth={7} opacity={0.75 * (1 - p * 0.5)} />
        <ellipse rx={34 + p * 60} ry={9 + p * 10} fill="none" stroke="#EAF6FA" strokeWidth={5} opacity={0.6} />
      </g>
      <OmbakLayer t={t + 31} yBase={1230} amp={48} len={160} color="#16242F" speed={0.11} />
      <Hujan t={t} n={36} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S11: the fish approaches
const S11: React.FC<ShotProps> = ({ t, len }) => {
  const x = lerp(1330, 760, easeOut(clamp(t / Math.max(1, len))));
  return (
    <Frame cam={camV(540, 960, 1.0)}>
      <BawahLaut id="s11" t={t} />
      <g transform={`translate(${x} 990)`}>
        <IkanBesar t={t} s={1.02} />
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S12: the swallow
const S12: React.FC<ShotProps> = ({ t, len }) => {
  const open = kf(t, [[2, 0], [10, 1], [17, 1], [26, 0.06]], LINEAR);
  const dark = clamp((t - len * 0.45) / (len * 0.55));
  return (
    <Frame cam={camV(540, 960, 1.04)}>
      <BawahLaut id="s12" t={t} gelap={dark * 0.82} />
      <g transform="translate(520 980)">
        <IkanBesar t={t} mulut={open} s={1.12} />
      </g>
      {/* the swirl of the water closing over */}
      <g fill="none" stroke="#BFE6F5" strokeLinecap="round" opacity={0.5 * (1 - dark)}>
        <path d="M -240 700 q 130 -60 260 -6" strokeWidth={8} />
        <path d="M -160 790 q 110 -44 220 -4" strokeWidth={6} />
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S13–S17: in the darkness, the doa, the answer
const Ribs: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g fill="none" stroke="#18202F" strokeWidth={16} opacity={0.85 * o}>
    {[-560, -380, -200, 200, 380, 560].map((dx) => (
      <path key={dx} d={`M ${540 + dx} 240 Q ${540 + dx * 0.82} 960 ${540 + dx} 1700`} />
    ))}
  </g>
);

const DoaLine: React.FC<{ y: number; o: number; children: React.ReactNode; size?: number }> = ({ y, o, children, size = 62 }) =>
  o <= 0 ? null : (
    <text x={540} y={y} textAnchor="middle" fontFamily={FONT.title} fontWeight={600} fontSize={size} letterSpacing={2} fill="#F6EFE3" opacity={o} style={{ filter: 'drop-shadow(0 0 14px rgba(255,227,161,0.35))' }}>
      {children}
    </text>
  );

const S13: React.FC<ShotProps> = ({ t, len }) => {
  const push = 1 + (t / Math.max(1, len)) * 0.1;
  const breathe = 0.55 + 0.14 * Math.sin(t * 0.055);
  return (
    <Frame cam={camV(540, 940, push)}>
      <rect x={-700} y={-500} width={2500} height={2460} fill="#04050A" />
      <Ribs />
      <Cahaya id="s13-glow" x={540} y={920} r={300} kuat={breathe} />
    </Frame>
  );
};

const S14: React.FC<ShotProps> = ({ t }) => {
  const line1 = clamp((t - 6) / 14);
  return (
    <Frame cam={camV(540, 940, 1.12)}>
      <rect x={-700} y={-500} width={2500} height={2460} fill="#04050A" />
      <Ribs />
      <Cahaya id="s14-glow" x={540} y={880} r={320} kuat={0.8} />
      <DoaLine y={1340} o={line1}>Lā ilāha illā anta</DoaLine>
    </Frame>
  );
};

const S15: React.FC<ShotProps> = ({ t }) => {
  const line2 = clamp((t - 4) / 12);
  const line3 = clamp((t - 38) / 14);
  return (
    <Frame cam={camV(540, 940, 1.16)}>
      <rect x={-700} y={-500} width={2500} height={2460} fill="#04050A" />
      <Ribs />
      <Cahaya id="s15-glow" x={540} y={860} r={360} kuat={0.92} />
      <DoaLine y={1280} o={1}>Lā ilāha illā anta</DoaLine>
      <DoaLine y={1372} o={line2}>subḥānaka</DoaLine>
      <DoaLine y={1464} o={line3}>innī kuntu minaẓ-ẓālimīn</DoaLine>
    </Frame>
  );
};

const S16: React.FC<ShotProps> = ({ t, len }) => {
  const grow = easeOut(clamp(t / Math.max(1, len * 0.8)));
  return (
    <Frame cam={camV(540, 940, 1.16)}>
      <rect x={-700} y={-500} width={2500} height={2460} fill="#04050A" />
      <rect x={-700} y={-500} width={2500} height={2460} fill="#0D3A52" opacity={grow * 0.85} />
      <Ribs o={1 - grow} />
      <Cahaya id="s16-glow" x={540} y={880} r={lerp(360, 680, grow)} kuat={1} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S17: the calm sea, the fish surfaces
const S17: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1000, 0.95)}>
    <rect x={-700} y={-500} width={2500} height={1700} fill="#BFE0EA" />
    <circle cx={870} cy={300} r={60} fill="#FFE9A8" />
    {/* calm water: the legacy speed phase (1.8–2.1 rad/frame) aliased into a vibrating
        surface — this is the "laut pun tenang" moment, so the crest creeps at
        ~0.05 rad/frame (one slow swell ≈ every 4 s) with a smaller amplitude */}
    <OmbakLayer t={t} yBase={1150} amp={5} len={240} color="#7FB6C9" laju={0.05} />
    <g transform="translate(520 1140)">
      <IkanBesar t={t} s={0.95} />
    </g>
    <OmbakLayer t={t + 20} yBase={1216} amp={6} len={220} color="#6FA8BE" laju={0.04} />
    <g fill="none" stroke="#EAF6FA" strokeLinecap="round">
      <ellipse cx={520} cy={1226} rx={430} ry={26} strokeWidth={5} opacity={0.5} />
      <ellipse cx={520} cy={1226} rx={300} ry={17} strokeWidth={4} opacity={0.4} />
    </g>
  </Frame>
);

// ---------------------------------------------------------------- S18: cast onto the shore
const S18: React.FC<ShotProps> = ({ t, len }) => {
  const open = kf(t, [[8, 0], [22, 0.9], [40, 0.9], [58, 0.1]], LINEAR);
  const back = easeOut(clamp((t - 44) / Math.max(1, len - 44)));
  const lightIn = clamp((t - 30) / 22);
  return (
    <Frame cam={camV(540, 1030, 0.95)}>
      <Pantai id="s18" t={t} />
      <g transform={`translate(${430 - back * 130} ${1096 - back * 26})`}>
        <IkanBesar t={t} mulut={open} s={0.78} />
      </g>
      <path d="M -700 1180 Q 200 1160 900 1184 Q 1400 1196 1800 1176 L 1800 1246 L -700 1246 Z" fill="#8FC3D4" opacity={0.55} />
      {lightIn > 0 ? <Cahaya id="s18-glow" x={648} y={1300} r={185} kuat={lightIn * 0.75} /> : null}
    </Frame>
  );
};

// ---------------------------------------------------------------- S19: weak on the shore
const S19: React.FC<ShotProps> = ({ t }) => {
  const breathe = 0.42 + 0.08 * Math.sin(t * 0.045);
  return (
    <Frame cam={camV(630, 1240, 1.3)}>
      <Pantai id="s19" t={t} />
      <ellipse cx={648} cy={1316} rx={190} ry={26} fill="#C9AE72" opacity={0.65} />
      <Cahaya id="s19-glow" x={648} y={1296} r={170} kuat={breathe} />
      <g fill="#B49B6D">
        <ellipse cx={330} cy={1420} rx={26} ry={10} />
        <ellipse cx={920} cy={1500} rx={34} ry={12} />
        <ellipse cx={470} cy={1620} rx={20} ry={8} />
      </g>
      <g stroke="#C9AE72" strokeWidth={5} fill="none" strokeLinecap="round">
        <path d="M 268 1560 a 20 20 0 0 1 40 0" />
        <path d="M 856 1660 a 16 16 0 0 1 32 0" />
        <path d="M 380 1760 a 14 14 0 0 1 28 0" />
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S20: the gourd grows
const S20: React.FC<ShotProps> = ({ t, len }) => (
  <Frame cam={camV(630, 1240, 1.3)}>
    <Pantai id="s20" t={t} />
    <ellipse cx={648} cy={1316} rx={190} ry={26} fill="#C9AE72" opacity={0.65} />
    <Cahaya id="s20-glow" x={648} y={1296} r={170} kuat={0.34} />
    <PohonLabu x={716} y={1336} tumbuh={clamp(t / Math.max(1, len * 0.85))} />
  </Frame>
);

// ---------------------------------------------------------------- S21: footprints back toward the city
const S21: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1060, 0.88)}>
    <Pantai id="s21" t={t} />
    {/* the city wall and gate on the right-hand dune */}
    <g>
      <path d="M 830 1180 L 830 1010 Q 990 950 1150 1010 L 1150 1180 Z" fill="#D3B478" />
      <rect x={806} y={986} width={368} height={200} fill={ '#BE9C66'} stroke={INK} strokeWidth={4} />
      {[830, 926, 1022, 1118].map((x) => (
        <rect key={x} x={x} y={952} width={46} height={36} fill="#BE9C66" stroke={INK} strokeWidth={3} />
      ))}
      <path d="M 946 1186 L 946 1080 A 44 44 0 0 1 1034 1080 L 1034 1186 Z" fill="#4A3122" stroke={INK} strokeWidth={4} />
    </g>
    <PohonLabu x={120} y={1400} tumbuh={1} />
    <JalurJejak x0={330} y0={1440} x1={880} y1={1330} total={7} nampak={Math.min(7, 2 + Math.floor(t / 6))} />
  </Frame>
);

// ---------------------------------------------------------------- S22: the city believes
const S22: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1080, 0.95)}>
    <KotaNiniwe id="s22" t={t} mode="pagi" />
    <Figur x={196} y={1560} s={0.78} baju="#8A6844" pose="tunduk" />
    <Figur x={330} y={1560} s={0.86} baju="#A9805A" pose="angkat" />
    <Figur x={472} y={1560} s={0.8} baju="#97754E" pose="tunduk" hadap={-1} />
    <Figur x={640} y={1560} s={0.88} baju="#7A5A3E" pose="angkat" hadap={-1} />
    <Figur x={790} y={1560} s={0.8} baju="#A9805A" pose="tunduk" />
    <Figur x={922} y={1560} s={0.76} baju="#8A6844" pose="angkat" />
  </Frame>
);

// ---------------------------------------------------------------- S23: the punishment lifted
const S23: React.FC<ShotProps> = ({ t, len }) => {
  const lift = clamp(t / Math.max(1, len * 0.8));
  return (
    <Frame cam={camV(540, 1030, 0.92)}>
      <KotaNiniwe id="s23" t={t} mode="pagi" />
      <g opacity={1 - lift} transform={`translate(0 ${-lift * 260})`}>
        <rect x={-700} y={-500} width={2500} height={700} fill="#232733" opacity={0.88} />
        <ellipse cx={200} cy={180} rx={480} ry={130} fill="#1B1F2A" />
        <ellipse cx={820} cy={130} rx={560} ry={150} fill="#1B1F2A" />
      </g>
      <g opacity={lift * 0.16} fill="#FFE9A8">
        <path d="M 700 -100 L 800 -100 L 1080 1200 L 900 1200 Z" />
        <path d="M 300 -100 L 370 -100 L 480 1200 L 340 1200 Z" />
      </g>
      <Figur x={330} y={1560} s={0.55} baju="#A9805A" pose="angkat" />
      <Figur x={760} y={1560} s={0.55} baju="#8A6844" pose="angkat" hadap={-1} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S24: the hero readout
const S24: React.FC<ShotProps> = ({ t }) => {
  const pop = backOut(clamp((t - 4) / 9));
  return (
    <Frame cam={camV(540, 1030, 0.92)}>
      <KotaNiniwe id="s24" t={t} mode="pagi" />
      <rect x={-700} y={-500} width={2500} height={2460} fill="#10182B" opacity={0.42} />
      <Figur x={300} y={1560} s={0.6} baju="#A9805A" pose="angkat" />
      <Figur x={770} y={1560} s={0.6} baju="#8A6844" pose="tunduk" hadap={-1} />
      <g transform={`translate(540 830) scale(${pop})`}>
        <text textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={186} fill="#FFFFFF" stroke="#1A1230" strokeWidth={13} paintOrder="stroke">
          100.000+
        </text>
        <text y={104} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={62} letterSpacing={8} fill="#FFE9A8" stroke="#1A1230" strokeWidth={7} paintOrder="stroke">
          ORANG ATAU LEBIH
        </text>
      </g>
      <g transform="translate(540 1120)" opacity={clamp((t - 14) / 10)}>
        {/* house pill standard: fully opaque, sized to the measured ink (380 px @ ls3 -> ~363 px @ ls2)
            + 13 px pads each side, height 1.67x cap height; ink centred both axes (x=1 offsets the
            trailing letter-spacing advance) */}
        <rect x={-216} y={-21} width={432} height={42} rx={21} fill="#0B0816" />
        <text x={1} y={11} textAnchor="middle" fontFamily={FONT.ui} fontSize={33} letterSpacing={2} fill="#F6EFE3">
          QS AS-SAFFAT · 147
        </text>
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S25–S26: the coda (modern science)
const Chip: React.FC<{ x: number; y: number; text: string }> = ({ x, y, text }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-36} width={text.length * 21.5 + 44} height={72} rx={36} fill="#0B0816" opacity={0.66} />
    <text x={22} y={13} fontFamily={FONT.ui} fontSize={33} letterSpacing={3} fill="#F6EFE3">
      {text}
    </text>
  </g>
);

const S25: React.FC<ShotProps> = ({ t, len }) => {
  const x = lerp(-260, 300, easeOut(clamp(t / Math.max(1, len))));
  return (
    <Frame cam={camV(540, 960, 1.0)}>
      <BawahLaut id="s25" t={t} />
      <g transform={`translate(${x} 900)`}>
        <HiuPaus t={t} s={1.0} id="s25" />
      </g>
      <g fill="#0A2E44" opacity={0.8}>
        <path d="M 120 1500 q 60 -26 120 0 q -60 20 -120 0 Z" />
        <path d="M 830 1620 q 50 -22 100 0 q -50 17 -100 0 Z" />
      </g>
      <Chip x={56} y={120} text="IKAN TERBESAR HARI INI" />
    </Frame>
  );
};

const S26: React.FC<ShotProps> = ({ t }) => {
  const draw = easeOut(clamp((t - 8) / 22));
  return (
    <Frame cam={camV(540, 960, 1.0)}>
      <BawahLaut id="s26" t={t} />
      {/* the surface and a small boat, for scale */}
      <rect x={-700} y={238} width={2500} height={10} fill="#BFE6F5" opacity={0.5} />
      <g transform="translate(770 238)">
        <path d="M -86 0 L 86 0 L 58 30 L -58 30 Z" fill="#54382A" stroke={INK} strokeWidth={4} />
        <rect x={-5} y={-64} width={9} height={64} fill="#54382A" />
        <circle cx={26} cy={-16} r={10} fill="#DFAF7E" stroke={INK} strokeWidth={3} />
      </g>
      <g transform="translate(540 950)">
        <HiuPaus t={t} s={1.02} id="s26" />
      </g>
      {/* the measuring bracket */}
      <g opacity={draw}>
        <line x1={16} y1={618} x2={1064} y2={618} stroke="#FFE9A8" strokeWidth={6} />
        <line x1={16} y1={586} x2={16} y2={650} stroke="#FFE9A8" strokeWidth={6} />
        <line x1={1064} y1={586} x2={1064} y2={650} stroke="#FFE9A8" strokeWidth={6} />
        <text x={540} y={566} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={84} fill="#FFE9A8" stroke="#1A1230" strokeWidth={8} paintOrder="stroke">
          12 METER
        </text>
      </g>
      <Chip x={56} y={120} text="HIU PAUS" />
    </Frame>
  );
};

// ---------------------------------------------------------------- S27: closing wide
const S27: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1030, 0.92)}>
    <KotaNiniwe id="s27" t={t} mode="pagi" />
    <Cahaya id="s27-glow" x={540} y={760} r={430} kuat={0.35} />
    <Figur x={330} y={1560} s={0.58} baju="#A9805A" pose="berdiri" />
    <Figur x={742} y={1560} s={0.58} baju="#8A6844" pose="berdiri" hadap={-1} />
    <g transform="translate(96 1770) scale(0.72)">
      <PohonLabu x={0} y={0} tumbuh={1} />
    </g>
  </Frame>
);

export const shots = {
  S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27,
};
