import React from 'react';
import {
  FONT, ShotProps, clamp, lerp, easeOut, backOut, kf, camV, rnd,
} from '../../engine';
import {
  Cahaya, Figur, Panji, Kabah, PadangLembah, MakkahJauh, HalamanKabah, BukitKota, RumahKota,
  Gajah, Unta, Burung, Kawanan, BatuJatuh, DaunBeterbangan, DaunBaru, INK,
} from './sets';

// "Kisah Pasukan Gajah dan Burung Ababil" — 23 shots in a native 1080x1920 world.
// No prophet is ever drawn (see sets.tsx); the army's defeat is shown without gore:
// falling stones, dust, fallen banners, fleeing ranks, and the leaves of verse 5.
// Every shot is a pure function of its own clock t.

const Frame: React.FC<{ cam: string; children: React.ReactNode }> = ({ cam, children }) => <g transform={cam}>{children}</g>;
const LINEAR = (t: number) => t;

const SOLDIER = '#6B4A3A';
const SOLDIER2 = '#5A4034';
const SOLDIER3 = '#77604A';

// ---------------------------------------------------------------- S1: the army comes
const S1: React.FC<ShotProps> = ({ t }) => {
  const drift = -t * 1.1;
  return (
    <Frame cam={camV(540, 1030, 0.92)}>
      <PadangLembah id="s1" t={t} />
      <g transform={`translate(${drift} 0)`}>
        <g transform="translate(1180 1480)"><Gajah t={t} s={0.52} hadap={1} jalan={1} fase={2} /></g>
        <g transform="translate(1560 1520)"><Gajah t={t} s={0.46} hadap={1} jalan={1} fase={5} /></g>
        {[0, 1, 2, 3].map((i) => (
          <Figur key={i} x={880 + i * 130} y={1560} s={0.36} baju={SOLDIER} pose="berdiri" hadap={-1} surban={false} bayangan={0.6} />
        ))}
        {[0, 1, 2].map((i) => (
          <Figur key={i} x={1420 + i * 140} y={1570} s={0.33} baju={SOLDIER2} pose="berdiri" hadap={-1} surban={false} bayangan={0.6} />
        ))}
        <Panji x={1060} y={1560} s={0.62} t={t} />
        <Panji x={1700} y={1560} s={0.58} warna="#31597F" t={t} />
      </g>
      {/* dust at their feet */}
      <g fill="#D9BE85" opacity={0.5}>
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse key={i} cx={700 + i * 190 + Math.sin(t * 0.2 + i) * 14} cy={1576} rx={70 + (i % 3) * 22} ry={13} />
        ))}
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S2: the column, closer
const S2: React.FC<ShotProps> = ({ t }) => {
  const drift = -t * 0.9;
  return (
    <Frame cam={camV(540, 1060, 1.0)}>
      <PadangLembah id="s2" t={t} />
      <g transform={`translate(${drift} 0)`}>
        <g transform="translate(620 1500)"><Gajah t={t} s={1.02} hadap={1} jalan={1} selimut /></g>
        <Figur x={180} y={1560} s={0.72} baju={SOLDIER} pose="pegang" hadap={-1} surban={false} />
        <Figur x={1010} y={1560} s={0.7} baju={SOLDIER2} pose="berdiri" hadap={-1} surban={false} />
        <Figur x={1150} y={1560} s={0.66} baju={SOLDIER3} pose="berdiri" hadap={-1} surban={false} />
        <Panji x={920} y={1560} s={0.95} t={t} />
        <g transform="translate(1420 1520)"><Gajah t={t} s={0.6} hadap={1} jalan={1} fase={4} /></g>
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S3: the title over Makkah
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
    const x0 = row === 0 ? 168 : 204;
    for (let x = x0; x <= 912; x += 72) {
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
          KISAH PASUKAN GAJAH
        </text>
      )}
      {keyS > 0 && (
        <g opacity={clamp(keyLt / 5)} transform={`translate(540 614) scale(${keyS}) translate(-540 -614)`}>
          <defs>
            <clipPath id="apill">
              <rect x={100} y={542} width={880} height={144} rx={72} />
            </clipPath>
            <radialGradient id="afade" gradientUnits="userSpaceOnUse" cx={540} cy={614} r={470}>
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.08} />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.35} />
              <stop offset="75%" stopColor="#FFFFFF" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={1} />
            </radialGradient>
            <mask id="amask" maskUnits="userSpaceOnUse" x={100} y={542} width={880} height={144}>
              <rect x={100} y={542} width={880} height={144} fill="url(#afade)" />
            </mask>
          </defs>
          <rect x={100} y={542} width={880} height={144} rx={72} fill={TITLE_EMERALD} />
          <g clipPath="url(#apill)" mask="url(#amask)" fill={TITLE_GOLD} fillOpacity={0.14}>
            {stars}
          </g>
          <text x={540} y={640} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={80} fill="#FFFFFF">
            DAN BURUNG ABABIL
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
    <MakkahJauh id="s3" t={t} />
    <JudulZamrud t={t} />
  </Frame>
);

// ---------------------------------------------------------------- S4: the camels seized
const S4: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1080, 1.0)}>
    <PadangLembah id="s4" t={t} />
    {/* a palm and a low thorn bush: the pasture at the valley's edge */}
    <g transform="translate(120 1560)">
      <path d="M 0 0 Q 14 -190 -6 -330" stroke="#6B4A33" strokeWidth={20} fill="none" strokeLinecap="round" />
      {[-70, -30, 15, 55, 95].map((a, i) => (
        <path key={i} d={`M -6 -330 Q ${a} ${-392 - (i % 3) * 16} ${a * 2.1} -336`} stroke="#4E7D3A" strokeWidth={13} fill="none" strokeLinecap="round" />
      ))}
    </g>
    <g transform="translate(520 1500)"><Unta t={t} s={0.92} hadap={1} fase={1} /></g>
    <g transform="translate(1080 1520)"><Unta t={t} s={0.85} hadap={1} fase={4} beban /></g>
    {/* the soldiers lead them away by their ropes (a 'pegang' hand always lands at
        x + s*138 in world space; the ropes run from there to each camel's head) */}
    <Figur x={240} y={1560} s={0.78} baju={SOLDIER} pose="pegang" hadap={-1} surban={false} />
    <line x1={348} y1={1336} x2={325} y2={1128} stroke="#54382A" strokeWidth={5} />
    <Figur x={790} y={1560} s={0.74} baju={SOLDIER2} pose="pegang" hadap={-1} surban={false} />
    <line x1={892} y1={1347} x2={900} y2={1177} stroke="#54382A" strokeWidth={5} />
  </Frame>
);

// ---------------------------------------------------------------- S5–S7: the meeting
const Tenda: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={330} ry={16} fill="#000" opacity={0.15} />
    <path d="M -320 0 L 0 -330 L 320 0 Z" fill="#5E2F22" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -320 0 L 0 -330 L 0 0 Z" fill="#6E3A2A" />
    <path d="M -52 0 L 0 -120 L 52 0 Z" fill="#2E1A12" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <line x1={0} y1={-330} x2={0} y2={-386} stroke="#54382A" strokeWidth={7} strokeLinecap="round" />
    <path d="M 0 -386 L 62 -372 L 0 -356 Z" fill="#31597F" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

const S5: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1060, 1.05)}>
    <PadangLembah id="s5" t={t} />
    <Tenda x={800} y={1560} s={1.05} />
    {/* Abdul Muttalib, in a light robe, faces the commander Abrahah */}
    <Figur x={330} y={1560} s={0.92} baju="#E8DFC8" ikat="#8A6D14" pose="berdiri" hadap={1} />
    <Figur x={620} y={1560} s={0.95} baju="#4A3A52" ikat="#C9A227" pose="silang" hadap={-1} surban={false} />
    <Figur x={930} y={1560} s={0.8} baju={SOLDIER} pose="berdiri" hadap={-1} surban={false} />
  </Frame>
);

const S6: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(580, 1080, 0.92)}>
    <PadangLembah id="s6" t={t} />
    <Tenda x={100} y={1560} s={0.9} />
    {/* Abrahah listens at the left; Abdul Muttalib gestures toward his camels,
        held at the camp's right edge (a 'pegang' hand points to world +x).
        Restaged: the old camera (520,1080,1.12) framed only camel 1's head and
        left camel 2 wholly offscreen; the wider camera and nearer camels put
        camel 1's whole body in frame and camel 2's head, neck and fore-body
        in at the right edge, with the gesturing hand landing just short of
        camel 1's face. */}
    <Figur x={310} y={1560} s={0.92} baju="#4A3A52" ikat="#C9A227" pose="berdiri" hadap={1} surban={false} />
    <Figur x={620} y={1560} s={1.0} baju="#E8DFC8" ikat="#8A6D14" pose="pegang" hadap={1} />
    <g transform="translate(1000 1470)"><Unta t={t} s={0.64} hadap={1} fase={2} /></g>
    <g transform="translate(1260 1510)"><Unta t={t} s={0.52} hadap={1} fase={5} beban /></g>
  </Frame>
);

const S7: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1040, 0.98)}>
    <PadangLembah id="s7" t={t} />
    {/* far across the valley, centred in the gap between the hills: the city
        he is speaking of, standing on its OWN distant ground — a wide, pale
        band of valley floor with its own horizon line (the curve through
        212,1466 → 560,1412 → 948,1466, well above the foreground floor at
        1560), in a hazier tone than the near sand so it reads as distance.
        The Ka'bah stands at the band's heart with a few small houses of the
        town around it; every base sits ON the far line (each base = the
        curve's lowest point across its span, sunk 3 more units) with its
        contact shadow beneath it, and the morning glow rests on the House.
        (Earlier stagings failed three times: the Ka'bah hung on the cliff
        face; then sat on a tall mesa that read as a display table; then
        stood on the foreground floor at the frame's left edge, parked like
        an afterthought. A wide ground band is NOT a platform: it spans the
        whole hill gap and the town shares it.) */}
    <path d="M 190 1560 L 212 1466 Q 560 1412 948 1466 L 978 1560 Z" fill="#F2E1B2" />
    <path d="M 212 1466 Q 560 1412 948 1466" stroke="#D3B478" strokeWidth={3} fill="none" opacity={0.55} />
    <RumahKota x={238} base={1465} w={60} h={38} i={0} />
    <RumahKota x={308} base={1456} w={50} h={33} i={1} />
    <Kabah x={585} y={1443} w={88} />
    <RumahKota x={648} base={1445} w={52} h={34} i={2} />
    <RumahKota x={852} base={1464} w={58} h={37} i={4} />
    <Cahaya id="s7-glow" x={585} y={1408} r={190} kuat={0.38} />
    <Figur x={430} y={1560} s={1.06} baju="#E8DFC8" ikat="#8A6D14" pose="berdiri" hadap={1} />
    <Figur x={760} y={1560} s={1.0} baju="#4A3A52" ikat="#C9A227" pose="berdiri" hadap={-1} surban={false} />
  </Frame>
);

// ---------------------------------------------------------------- S8: up to the hills
const S8: React.FC<ShotProps> = ({ t }) => {
  const bob = (i: number) => Math.sin(t * 0.22 + i * 1.4) * 5;
  // Every pair sits exactly ON the BukitKota path ribbon's centreline (sampled
  // from its bezier in sets.tsx: seg1 t=.25/.75, seg2 t=.5, seg3 t=.25/.75,
  // seg4 t=.5) — feet-to-centreline distance 0, plus at most the ±5 bob.
  // (The old list left figures 3 and 6 standing 92 and 81 units off the path,
  // feet on the bare slope while the ribbon passed behind their waists.)
  const folk: [number, number, number, string][] = [
    [212, 1838, 0.62, '#A9805A'], [297, 1638, 0.58, '#8A6844'], [350, 1460, 0.55, '#97754E'],
    [630, 1375, 0.52, '#A9805A'], [784, 1295, 0.5, '#8A6844'], [945, 1140, 0.47, '#97754E'],
  ];
  return (
    <Frame cam={camV(540, 1010, 0.95)}>
      <BukitKota id="s8" t={t} />
      {folk.map(([fx, fy, fs, c], i) => (
        <g key={i} transform={`translate(0 ${bob(i)})`}>
          <Figur x={fx} y={fy} s={fs} baju={c} pose="belakang" hadap={1} />
        </g>
      ))}
    </Frame>
  );
};

// ---------------------------------------------------------------- S9: the empty city
const S9: React.FC<ShotProps> = ({ t }) => {
  const breathe = 0.4 + 0.07 * Math.sin(t * 0.045);
  return (
    <Frame cam={camV(540, 1010, 0.94)}>
      <HalamanKabah id="s9" t={t} />
      <Cahaya id="s9-glow" x={545} y={1090} r={330} kuat={breathe} />
      {/* one small bird crosses the still sky, far away */}
      <Burung x={lerp(1180, -80, clamp(t / 110))} y={330} s={0.8} t={t} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S10: the advance
const S10: React.FC<ShotProps> = ({ t }) => {
  const drift = -t * 0.7;
  return (
    <Frame cam={camV(540, 1030, 0.92)}>
      <PadangLembah id="s10" t={t} />
      <g transform={`translate(${drift} 0)`}>
        <g transform="translate(700 1490)"><Gajah t={t} s={1.06} hadap={1} jalan={1} selimut /></g>
        <g transform="translate(1230 1520)"><Gajah t={t} s={0.62} hadap={1} jalan={1} fase={3} /></g>
        {/* the banner now marches beside the lead elephant's hind leg, clear of
            the second elephant's face (at x=1010 its cloth covered that face and
            its pole stood held by nobody). The first soldier grips its pole:
            a 'pegang' hand always lands at x + s*138 in world space, so at
            x=845, s=0.4 it lands at 900 — exactly on the pole. */}
        <Figur x={845} y={1570} s={0.4} baju={SOLDIER} pose="pegang" hadap={-1} surban={false} bayangan={0.6} />
        {[0, 1, 2, 3].map((i) => (
          <Figur key={i} x={1090 + i * 120} y={1570} s={0.4} baju={i % 2 ? SOLDIER2 : SOLDIER} pose="berdiri" hadap={-1} surban={false} bayangan={0.6} />
        ))}
        <Panji x={900} y={1560} s={0.7} t={t} />
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S11: it kneels
const S11: React.FC<ShotProps> = ({ t, len }) => {
  const k = easeOut(clamp((t - 5) / Math.max(1, len * 0.55)));
  return (
    <Frame cam={camV(540, 1080, 1.08)}>
      <PadangLembah id="s11" t={t} />
      <g transform="translate(560 1500)"><Gajah t={t} s={1.12} hadap={1} jalan={1 - k} berlutut={k} selimut /></g>
      <Figur x={130} y={1560} s={0.8} baju={SOLDIER} pose="berdiri" hadap={1} surban={false} />
      <Figur x={1010} y={1560} s={0.8} baju={SOLDIER2} pose="berdiri" hadap={-1} surban={false} />
      {/* dust settles around the folded knees */}
      <g fill="#D9BE85" opacity={0.55 * k}>
        <ellipse cx={330} cy={1512} rx={120} ry={14} />
        <ellipse cx={760} cy={1518} rx={90} ry={11} />
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S12: they cannot move it
const S12: React.FC<ShotProps> = ({ t }) => {
  const pull = 0.5 + 0.5 * Math.sin(t * 0.16);
  return (
    <Frame cam={camV(540, 1080, 1.08)}>
      <PadangLembah id="s12" t={t} />
      {/* Restaged so the head reads: the elephant sits a little right and the two
          rope handlers stand clear of the trunk (world x 285..356) and the tusk
          (258..348) — both used to be hidden behind handler 2, the tusk down to
          a white sliver. The ropes are drawn BEFORE the figures, so they pass
          behind the second handler instead of crossing his chest. The third
          handler now stands fully in frame at the elephant's hip, his prod
          stick's tip ON its hind leg (it used to float in empty air). */}
      <g transform="translate(650 1500)"><Gajah t={t} s={1.02} hadap={1} berlutut={1} selimut geleng={1} /></g>
      <line x1={192} y1={1358} x2={377 + pull * 5} y2={1277} stroke="#54382A" strokeWidth={5.5} />
      <line x1={261} y1={1370} x2={358 + pull * 5} y2={1296} stroke="#54382A" strokeWidth={5.5} />
      <Figur x={95} y={1560} s={0.7} baju={SOLDIER} pose="pegang" hadap={1} surban={false} />
      <Figur x={170} y={1560} s={0.66} baju={SOLDIER3} pose="pegang" hadap={1} surban={false} />
      <Figur x={975} y={1560} s={0.58} baju={SOLDIER2} pose="berdiri" hadap={-1} surban={false} />
      {/* a prod stick in his forward hand, raised and lowered in vain */}
      <g transform={`rotate(${-6 + pull * 8} 937 1463)`}>
        <line x1={952} y1={1495} x2={880} y2={1330} stroke="#54382A" strokeWidth={8} strokeLinecap="round" />
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S13: the plot comes to nothing
const S13: React.FC<ShotProps> = ({ t, len }) => {
  const suram = clamp(t / Math.max(1, len * 0.7));
  const specks = clamp((t - len * 0.55) / Math.max(1, len * 0.4));
  return (
    <Frame cam={camV(540, 1030, 0.92)}>
      <PadangLembah id="s13" t={t} suram={suram} />
      <g transform="translate(430 1500)"><Gajah t={t} s={0.94} hadap={1} berlutut={1} selimut /></g>
      {[0, 1, 2, 3].map((i) => (
        <Figur key={i} x={900 + i * 110} y={1565} s={0.44} baju={i % 2 ? SOLDIER : SOLDIER2} pose="berdiri" hadap={-1} surban={false} bayangan={0.6} />
      ))}
      {/* the rank's banner stands at the front man's forward hand (his fist is at
          world x≈871), its cloth flying BACK over the empty ground toward the
          elephant — the pole is mirrored so the cloth streams left, away from
          the rank. The old staging planted the pole at x=850 with the cloth
          waving right, straight across the first soldier's face (his head was
          simply gone behind it), and the banner then vanished at the S14 cut. */}
      <g transform="translate(868 1560) scale(-0.66 0.66)">
        <Panji x={0} y={0} s={1} t={t * (1 - suram * 0.85)} />
      </g>
      {/* the first specks at the sky's edge: the flocks are coming */}
      {specks > 0 ? <g transform={`translate(${lerp(1500, 1150, specks)} 300)`} opacity={specks}><Kawanan t={t} n={7} s={0.5} seed={21} /></g> : null}
    </Frame>
  );
};

// ---------------------------------------------------------------- S14: the flocks pour in
const S14: React.FC<ShotProps> = ({ t, len }) => {
  const sweep = easeOut(clamp(t / Math.max(1, len * 0.8)));
  return (
    <Frame cam={camV(540, 1000, 0.9)}>
      <PadangLembah id="s14" t={t} />
      <g transform="translate(430 1510) scale(0.55)"><Gajah t={0} s={1} hadap={1} berlutut={1} selimut /></g>
      {[0, 1, 2].map((i) => (
        <Figur key={i} x={820 + i * 100} y={1565} s={0.36} baju={SOLDIER} pose="berdiri" hadap={-1} surban={false} bayangan={0.5} />
      ))}
      {/* the SAME banner as S13, at the front man's forward hand in this wider
          framing (his fist is at world x≈796), cloth streaming back toward the
          elephant — it used to vanish entirely at the cut while the camera
          jumped, and in S13 it covered the bearer's face */}
      <g transform="translate(793 1565) scale(-0.54 0.54)">
        <Panji x={0} y={0} s={1} t={t} />
      </g>
      {/* wave after wave, sweeping in from the sea side (the right) — every bird
          already carrying its stone, as the close-up in S15 shows */}
      <g transform={`translate(${lerp(1650, 700, sweep)} 330)`}><Kawanan t={t} n={11} s={1.0} seed={5} batu /></g>
      <g transform={`translate(${lerp(1950, 1050, sweep)} 560) scale(0.8)`}><Kawanan t={t} n={9} s={1.0} seed={11} batu /></g>
      <g transform={`translate(${lerp(1500, 380, sweep)} 700) scale(1.2)`}><Kawanan t={t} n={8} s={1.0} seed={17} batu /></g>
      <g transform={`translate(${lerp(2200, 1350, sweep)} 200) scale(0.65)`}><Kawanan t={t} n={10} s={1.0} seed={23} batu /></g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S15: one flock, close
const S15: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 960, 1.0)}>
    <rect x={-700} y={-500} width={2500} height={2460} fill="#A8CFE4" />
    <circle cx={880} cy={300} r={64} fill="#FFE9A8" opacity={0.9} />
    <g fill="#FFFFFF" opacity={0.5}>
      <ellipse cx={240} cy={420} rx={210} ry={44} />
      <ellipse cx={830} cy={560} rx={260} ry={52} />
    </g>
    <g transform={`translate(${540 - t * 1.6} 800)`}>
      <Kawanan t={t} n={8} s={2.1} batu seed={31} />
    </g>
    <g transform={`translate(${900 - t * 1.1} 430) scale(0.7)`}>
      {/* the far flock carries stones too — every flock in this episode does
          (S14's rule); it flew bare in the first cut of this close-up */}
      <Kawanan t={t} n={6} s={2.1} seed={37} batu />
    </g>
  </Frame>
);

// ---------------------------------------------------------------- S16: the stones fall
const S16: React.FC<ShotProps> = ({ t, len }) => {
  const rapat = clamp(t / Math.max(1, len * 0.4));
  // The flock's bird positions, mirroring Kawanan's own scatter math for
  // seed 41 (x from rnd(41,i), y from rnd(48,i), plus its bob) at the flock's
  // translate(500 260), dropped to feet level (+18): the stone rain spawns at
  // these points, so it falls FROM the birds that carry it.
  const burungS16 = Array.from({ length: 8 }).map((_, i) => ({
    x: 500 + (rnd(41, i) - 0.5) * 560,
    y: 260 + (rnd(48, i) - 0.5) * 260 + Math.sin(t * 0.11 + i * 1.7) * 12 + 18,
  }));
  return (
    <Frame cam={camV(540, 1030, 0.92)}>
      <PadangLembah id="s16" t={t} suram={0.7} />
      <g transform="translate(400 1505) scale(0.6)"><Gajah t={0} s={1} hadap={1} berlutut={1} selimut /></g>
      {/* the ranks scatter under the falling stones (no gore: dust, flight, fallen cloth) */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${Math.sin(t * 0.3 + i * 2.2) * 16 * rapat} 0)`}>
          <Figur x={830 + i * 105} y={1565} s={0.42} baju={i % 2 ? SOLDIER : SOLDIER2} pose="berdiri" hadap={i % 2 ? 1 : -1} surban={false} bayangan={0.55} />
        </g>
      ))}
      <Panji x={790} y={1562} s={0.66} jatuh t={t} />
      <BatuJatuh t={t} n={46} rapat={rapat} burung={burungS16} />
      {/* dust bursts where the stones land */}
      <g fill="#D9BE85" opacity={0.5}>
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={760 + i * 170 + ((t * 3 + i * 90) % 120)} cy={1568} rx={44 + ((t + i * 30) % 40)} ry={10} />
        ))}
      </g>
      <g transform="translate(500 260)"><Kawanan t={t} n={8} s={0.8} seed={41} batu /></g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S17: one stone, close
const S17: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 960, 1.0)}>
    <rect x={-700} y={-500} width={2500} height={2460} fill="#8FB8D8" />
    <BatuJatuh t={t} n={20} rapat={1} s={1.7} />
    {/* the hero stone: baked clay, cracked, tumbling past the camera */}
    <g transform={`translate(540 ${560 + Math.sin(t * 0.2) * 16}) rotate(${t * 2.4})`}>
      <path d="M -118 0 L -40 -104 L 84 -84 L 122 34 L 30 112 L -84 88 Z" fill="#8A4A38" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -60 -30 L 4 16 L 52 -44 M 4 16 L -12 74" stroke="#5E2F22" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M -118 0 L -40 -104 L 84 -84 L 60 -30 L -30 -44 Z" fill="#A05A44" opacity={0.7} />
    </g>
    <g stroke="#E8DCC8" strokeWidth={6} opacity={0.45} strokeLinecap="round">
      <line x1={470} y1={210} x2={486} y2={330} />
      <line x1={620} y1={160} x2={636} y2={290} />
    </g>
  </Frame>
);

// ---------------------------------------------------------------- S18: the rout
const S18: React.FC<ShotProps> = ({ t }) => {
  const run = t * 2.6;
  return (
    <Frame cam={camV(540, 1030, 0.92)}>
      <PadangLembah id="s18" t={t} />
      <Panji x={330} y={1562} s={0.8} jatuh t={t} />
      <Panji x={120} y={1566} s={0.66} warna="#31597F" jatuh t={t} />
      {/* the elephants turn away; the ranks flee up the road to the right */}
      <g transform={`translate(${1150 + run * 0.5} 1500)`}><Gajah t={t} s={0.78} hadap={-1} jalan={1} fase={2} /></g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${run * (0.8 + i * 0.12)} ${Math.abs(Math.sin(t * 0.35 + i * 1.8)) * -7})`}>
          <Figur x={620 + i * 120} y={1565} s={0.46} baju={i % 2 ? SOLDIER : SOLDIER2} pose="belakang" hadap={1} surban={false} bayangan={0.55} />
        </g>
      ))}
      <g fill="#D9BE85" opacity={0.45}>
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={700 + i * 210 + run * 0.4} cy={1574} rx={80} ry={13} />
        ))}
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S19: like eaten leaves
const S19: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1010, 0.94)}>
    <PadangLembah id="s19" t={t} />
    <Panji x={240} y={1564} s={0.85} jatuh t={t} />
    <Panji x={900} y={1568} s={0.7} warna="#31597F" jatuh t={t} />
    {/* the verse-5 leaves on the wind — the daun-tes variant C staging the user
        picked: rebuilt eaten leaves, mixed depths, tumbling across the field */}
    <DaunBeterbangan t={t} />
    {/* a few leaves already rest on the sand — rebuilt leaves now, like the
        flying ones (the old resting pair were plain hole-less clones) */}
    <g opacity={0.9}>
      <g transform="translate(420 1520) rotate(6) scale(0.9 0.78)"><DaunBaru seed={1201} uid="s19-r1" /></g>
      <g transform="translate(700 1546) rotate(24) scale(0.75 0.65)"><DaunBaru seed={1217} uid="s19-r2" health={0.8} /></g>
    </g>
  </Frame>
);

// ---------------------------------------------------------------- S20: the House stands safe
const S20: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1010, 0.94)}>
    <HalamanKabah id="s20" t={t} pagi />
    <Cahaya id="s20-glow" x={545} y={1060} r={360} kuat={0.5} />
    <Figur x={196} y={1560} s={0.78} baju="#8A6844" pose="tunduk" />
    <Figur x={330} y={1560} s={0.86} baju="#A9805A" pose="angkat" />
    <Figur x={472} y={1560} s={0.8} baju="#97754E" pose="tunduk" hadap={-1} />
    <Figur x={640} y={1560} s={0.88} baju="#7A5A3E" pose="angkat" hadap={-1} />
    <Figur x={790} y={1560} s={0.8} baju="#A9805A" pose="tunduk" />
    <Figur x={922} y={1560} s={0.76} baju="#8A6844" pose="angkat" />
  </Frame>
);

// ---------------------------------------------------------------- S21: the readout
const Chip: React.FC<{ x: number; y: number; text: string }> = ({ x, y, text }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-36} width={text.length * 21.5 + 44} height={72} rx={36} fill="#0B0816" opacity={0.66} />
    <text x={22} y={13} fontFamily={FONT.ui} fontSize={33} letterSpacing={3} fill="#F6EFE3">
      {text}
    </text>
  </g>
);

const S21: React.FC<ShotProps> = ({ t }) => {
  const pop = backOut(clamp((t - 4) / 9));
  return (
    <Frame cam={camV(540, 1000, 0.9)}>
      <MakkahJauh id="s21" t={t} pagi />
      <rect x={-700} y={-500} width={2500} height={2460} fill="#10182B" opacity={0.38} />
      <g transform={`translate(540 800) scale(${pop})`}>
        {/* fontSize 140 (was 172): at 172 the ink spanned screen x 0..1073 of
            1080 — clipped at the left edge. At 140 the settled ink half-width
            is ≈440 screen px and even at the backOut entrance's overshoot peak
            (scale ≈1.10, local t≈9) it reaches only ≈484, keeping ≥56 px
            margins on both sides. */}
        <text textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={140} fill="#FFFFFF" stroke="#1A1230" strokeWidth={12} paintOrder="stroke">
          TAHUN GAJAH
        </text>
        <text y={100} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={58} letterSpacing={7} fill="#FFE9A8" stroke="#1A1230" strokeWidth={7} paintOrder="stroke">
          NAMA TAHUN ITU
        </text>
      </g>
      <g transform="translate(540 1090)" opacity={clamp((t - 14) / 10)}>
        {/* house pill standard: fully opaque, sized to the ink + pads, centred */}
        <rect x={-208} y={-21} width={416} height={42} rx={21} fill="#0B0816" />
        <text x={1} y={11} textAnchor="middle" fontFamily={FONT.ui} fontSize={33} letterSpacing={2} fill="#F6EFE3">
          QS AL-FIL · 105
        </text>
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S22: the coda (modern science)
const S22: React.FC<ShotProps> = ({ t }) => {
  const draw = easeOut(clamp((t - 8) / 22));
  return (
    <Frame cam={camV(540, 960, 1.0)}>
      <rect x={-700} y={-500} width={2500} height={2460} fill="#0D4258" />
      <rect x={-700} y={1560} width={2500} height={900} fill="#083048" />
      <g transform="translate(520 1560)"><Gajah t={t} s={1.18} hadap={1} warna="#7E8CA0" /></g>
      {/* a person beside it, for scale */}
      <Figur x={84} y={1560} s={0.62} baju="#A9805A" pose="berdiri" />
      {/* the measuring bracket (raised clear of the redrawn elephant's higher back) */}
      <g opacity={draw}>
        <line x1={130} y1={935} x2={950} y2={935} stroke="#FFE9A8" strokeWidth={6} />
        <line x1={130} y1={903} x2={130} y2={967} stroke="#FFE9A8" strokeWidth={6} />
        <line x1={950} y1={903} x2={950} y2={967} stroke="#FFE9A8" strokeWidth={6} />
        <text x={540} y={875} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={88} fill="#FFE9A8" stroke="#1A1230" strokeWidth={8} paintOrder="stroke">
          6 TON
        </text>
      </g>
      <Chip x={56} y={120} text="GAJAH AFRIKA" />
    </Frame>
  );
};

// ---------------------------------------------------------------- S23: closing wide
const S23: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1000, 0.9)}>
    <MakkahJauh id="s23" t={t} pagi />
    <Cahaya id="s23-glow" x={545} y={900} r={430} kuat={0.32} />
    <g transform="translate(880 300) scale(0.55)"><Kawanan t={t} n={6} s={1} seed={43} /></g>
    <Figur x={330} y={1810} s={0.5} baju="#A9805A" pose="berdiri" />
    <Figur x={720} y={1810} s={0.5} baju="#8A6844" pose="berdiri" hadap={-1} />
  </Frame>
);

export const shots = {
  S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23,
};
