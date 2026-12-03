import React from 'react';
import {
  FONT, ShotProps, clamp, lerp, easeOut, easeInOut, backOut, camV, rnd,
} from '../../engine';
import {
  INK, Semut, SemutHadap, LembahDefs, LangitLembah, LantaiLembah, Butir, Sarang,
  KakiRaksasa, BayanganPasukan, BurungJauh, CahayaHangat, JudulZamrud, PilHook,
  DalamSarang, DaunLebar, STONE, STONE_D,
} from './sets';

// "Kisah Semut Kecil dan Pasukan Raja" — 17 shots in a native 1080x1920 world,
// told first-person by the ant. HARD RULES (see sets.tsx and FACTS.md): Nabi
// Sulaiman is never drawn in any form; the army is only giant blurred legs,
// a huge shadow, distant birds and marching sound. Jinn are never depicted.
// The only creatures are ants, all on the LOCKED Semut component (Bentuk A).
// Every shot is a pure function of t.

const Frame: React.FC<{ cam: string; children: React.ReactNode }> = ({ cam, children }) => <g transform={cam}>{children}</g>;

/** Dust motes hanging in the air, drifting very slowly (positions from the still). */
const Debu: React.FC<{ t: number; n?: number }> = ({ t, n = 10 }) => {
  const base: [number, number, number, number][] = [
    [180, 560, 4, 0.4], [420, 680, 5, 0.32], [660, 540, 3.5, 0.45], [920, 760, 5, 0.3],
    [300, 980, 4, 0.35], [780, 1020, 3.5, 0.4], [540, 1230, 4, 0.28], [140, 1420, 5, 0.3],
    [990, 1420, 4, 0.33], [700, 1620, 4.5, 0.26],
  ];
  return (
    <g fill="#FFF3D0">
      {base.slice(0, n).map(([x, y, r, o], i) => (
        <circle key={i} cx={x + Math.sin(t * 0.045 + i * 1.9) * 7} cy={y + Math.cos(t * 0.037 + i * 2.6) * 5} r={r} opacity={o} />
      ))}
    </g>
  );
};

/** The background and foreground grains of the approved opening still. */
const ButirLatar: React.FC = () => (
  <g>
    <Butir cx={120} cy={1080} r={20} fill={STONE} sw={3.5} />
    <Butir cx={350} cy={1150} r={15} fill={STONE_D} sw={3.5} />
    <Butir cx={880} cy={1120} r={18} fill={STONE} sw={3.5} />
    <Butir cx={1010} cy={1240} r={22} fill={STONE_D} sw={3.5} />
    <Butir cx={90} cy={1330} r={24} fill={STONE} sw={3.5} />
    <Butir cx={950} cy={1330} r={16} fill={STONE_D} sw={3.5} />
  </g>
);

const ButirDepan: React.FC = () => (
  <g>
    <Butir cx={150} cy={1660} r={62} fill={STONE} sw={5} />
    <Butir cx={955} cy={1650} r={55} fill={STONE} sw={5} />
    <Butir cx={620} cy={1740} r={44} fill={STONE_D} sw={5} />
    <Butir cx={255} cy={1565} r={30} fill={STONE_D} sw={4} />
    <Butir cx={1010} cy={1560} r={27} fill={STONE} sw={4} />
    <circle cx={-30} cy={1850} r={235} fill={STONE} stroke={INK} strokeWidth={6} />
    <ellipse cx={-95} cy={1762} rx={105} ry={44} transform="rotate(-16 -95 1762)" fill="#FFF3D0" opacity={0.35} />
    <circle cx={1115} cy={1800} r={205} fill="#DEC493" stroke={INK} strokeWidth={6} />
    <ellipse cx={1052} cy={1722} rx={88} ry={38} transform="rotate(-14 1052 1722)" fill="#FFF3D0" opacity={0.35} />
    <circle cx={330} cy={1965} r={130} fill="#D3B478" stroke={INK} strokeWidth={5.5} />
  </g>
);

/** Dust hanging along the horizon where the army marches (drawn under the legs). */
const DebuPasukan: React.FC = () => (
  <g filter="url(#ks-soft6)" fill="#F7E3B0" opacity={0.35}>
    <ellipse cx={200} cy={862} rx={260} ry={26} />
    <ellipse cx={560} cy={874} rx={320} ry={30} />
    <ellipse cx={910} cy={860} rx={240} ry={24} />
  </g>
);

// ---------------------------------------------------------------- S1: the hook — the approved opening composition
const S1: React.FC<ShotProps> = ({ t, len }) => {
  const push = lerp(0.99, 1.045, clamp(t / Math.max(1, len)));
  const pillO = clamp(t / 12) * clamp((len - t) / 16);
  const lift = lerp(0.85, 0.58, clamp(t / Math.max(1, len)));
  return (
    <>
      <Frame cam={camV(540, 1000, push)}>
        <LembahDefs />
        <LangitLembah />
        <DebuPasukan />
        <KakiRaksasa x={197} y={912} s={1} op={0.55} lift={0} />
        <KakiRaksasa x={820} y={884} s={0.8} op={0.5} lift={lift} />
        <LantaiLembah />
        <ButirLatar />
        <Sarang x={745} y={1470} />
        <BayanganPasukan geser={t * 0.12} />
        <Semut x={415} y={1470} s={0.92} />
        <ButirDepan />
        <Debu t={t} />
        <rect x={-400} y={-200} width={1880} height={2320} fill="url(#ks-vig)" />
      </Frame>
      <PilHook o={pillO} />
    </>
  );
};

// ---------------------------------------------------------------- S2: the ground trembles
const S2: React.FC<ShotProps> = ({ t, len }) => {
  const amp = lerp(0.6, 2.8, clamp(t / Math.max(1, len)));
  const grains: [number, number, number, string][] = [
    [120, 1080, 20, STONE], [350, 1150, 15, STONE_D], [880, 1120, 18, STONE],
    [1010, 1240, 22, STONE_D], [90, 1330, 24, STONE], [950, 1330, 16, STONE_D],
    [620, 1740, 44, STONE_D], [255, 1565, 30, STONE_D],
  ];
  return (
    <Frame cam={camV(430, 1400, 1.5)}>
      <LembahDefs />
      <LangitLembah />
      <LantaiLembah />
      {grains.map(([cx, cy, r, f], i) => (
        <Butir key={i} cx={cx} cy={cy} r={r} fill={f} sw={4} dy={Math.sin(t * 2.3 + i * 1.7) * amp} />
      ))}
      <BayanganPasukan op={0.35} geser={t * 0.1} />
      <g fill="#F7E3B0">
        {[0, 1, 2].map((i) => {
          const ph = ((t * 0.9 + i * 13) % 27) / 27;
          return <ellipse key={i} cx={300 + i * 90 + ph * 26} cy={1462 - ph * 16} rx={16 + ph * 15} ry={6 + ph * 5} opacity={0.3 * (1 - ph)} />;
        })}
      </g>
      <Semut x={415} y={1470} s={0.92} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S3: the title over the valley
const S3: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1000, 0.92)}>
    <LembahDefs />
    <LangitLembah />
    <DebuPasukan />
    <KakiRaksasa x={200} y={890} s={1} op={0.5} lift={0} />
    <KakiRaksasa x={565} y={868} s={0.85} op={0.42} lift={0.5} />
    <KakiRaksasa x={885} y={898} s={1.05} op={0.48} lift={0.2} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <BurungJauh
        key={i}
        x={((t * 2.6 + i * 230) % 1500) - 200}
        y={290 + (i % 3) * 85 + Math.sin(t * 0.1 + i) * 8}
        s={0.8 + (i % 3) * 0.2}
        op={0.65}
      />
    ))}
    <LantaiLembah />
    <Sarang x={700} y={1500} s={0.8} />
    <BayanganPasukan op={0.4} />
    <Semut x={468} y={1500} s={0.6} />
    <JudulZamrud t={t} />
  </Frame>
);

// ---------------------------------------------------------------- S4: she runs home
const S4: React.FC<ShotProps> = ({ t, len }) => {
  const p = easeInOut(clamp(t / Math.max(1, len)));
  const ax = lerp(880, 505, p);
  const bob = Math.abs(Math.sin(t * 0.85)) * 7;
  return (
    <Frame cam={camV(540, 1150, 1.05)}>
      <LembahDefs />
      <LangitLembah />
      <LantaiLembah />
      <Butir cx={120} cy={1080} r={20} fill={STONE} sw={3.5} />
      <Butir cx={950} cy={1330} r={16} fill={STONE_D} sw={3.5} />
      <Sarang x={300} y={1470} />
      <g fill="#F7E3B0">
        {[0, 1].map((i) => {
          const ph = ((t + i * 5) % 10) / 10;
          return <ellipse key={i} cx={ax + 165 + ph * 55} cy={1458 - ph * 20} rx={14 + ph * 18} ry={6 + ph * 6} opacity={0.28 * (1 - ph)} />;
        })}
      </g>
      <g transform={`rotate(-2.5 ${ax} 1470)`}>
        <Semut x={ax} y={1470 - bob} s={0.92} />
      </g>
      <Butir cx={150} cy={1660} r={62} fill={STONE} sw={5} />
      <Butir cx={955} cy={1650} r={55} fill={STONE} sw={5} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S5: the warning
const S5: React.FC<ShotProps> = ({ t }) => {
  const rear = Math.sin(t * 0.35) * 1.2 - 6;
  return (
    <Frame cam={camV(560, 1200, 0.9)}>
      <LembahDefs />
      <LangitLembah />
      <LantaiLembah />
      <Sarang x={745} y={1470} />
      <SemutHadap x={95} y={1470} s={0.58} hadap={-1} />
      <SemutHadap x={190} y={1470} s={0.62} hadap={-1} />
      <Semut x={915} y={1470} s={0.62} />
      <g transform={`rotate(${rear} 520 1470)`}>
        <Semut x={520} y={1470} s={0.95} />
      </g>
      <g stroke="#FFF3D0" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.35 + 0.25 * Math.sin(t * 0.6)}>
        <path d="M 330 1330 Q 300 1300 306 1258" />
        <path d="M 300 1360 Q 258 1322 268 1268" />
      </g>
      <Butir cx={620} cy={1740} r={44} fill={STONE_D} sw={5} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S6: "sedangkan mereka tidak menyadarinya"
const S6: React.FC<ShotProps> = ({ t, len }) => {
  const lift = lerp(0.9, 0.18, easeInOut(clamp(t / Math.max(1, len))));
  return (
    <Frame cam={camV(540, 1050, 1.0)}>
      <LembahDefs />
      <LangitLembah />
      <KakiRaksasa x={430} y={960} s={2.1} op={0.5} lift={lift} />
      <LantaiLembah />
      <Sarang x={800} y={1470} s={0.95} />
      <BayanganPasukan op={0.55} />
      {[0, 1, 2, 3].map((i) => {
        const ph = (t * 4.5 + i * 160) % 640;
        const x = 1280 - ph;
        return <g key={i} opacity={x < 850 ? 0 : 1}><Semut x={x} y={1470 - Math.abs(Math.sin(t * 0.9 + i)) * 4} s={0.5} /></g>;
      })}
      <Semut x={655} y={1470} s={0.55} />
      <Semut x={712} y={1470} s={0.5} />
      <Butir cx={150} cy={1660} r={62} fill={STONE} sw={5} />
      <Butir cx={1010} cy={1560} r={27} fill={STONE} sw={4} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S7: the last ones in
const S7: React.FC<ShotProps> = ({ t, len }) => {
  const starts = [430, 350, 275];
  const hx = lerp(430, 608, easeOut(clamp(t / Math.max(1, len * 0.6))));
  return (
    <Frame cam={camV(720, 1380, 1.45)}>
      <LembahDefs />
      <LangitLembah />
      <LantaiLembah />
      <Sarang x={745} y={1470} />
      {starts.map((sx, i) => {
        const p = clamp((t - i * 22) / 70);
        const x = lerp(sx, 738, easeInOut(p));
        return (
          <g key={i} opacity={1 - clamp((p - 0.85) / 0.15)}>
            <Semut x={x} y={1470 - Math.abs(Math.sin(t * 0.9 + i * 2)) * 4} s={0.55 * (1 - 0.25 * p)} />
          </g>
        );
      })}
      <Semut x={hx} y={1470} s={0.92} />
      <Butir cx={150} cy={1660} r={62} fill={STONE} sw={5} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S8: in the dark, they wait
const S8: React.FC<ShotProps> = ({ t }) => (
  <g>
    <LembahDefs />
    <DalamSarang cahaya={0.45} />
    <g fill="#FFE9A8">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={185 + i * 26 + Math.sin(t * 0.05 + i) * 5} cy={600 + ((t * 0.7 + i * 140) % 900)} r={3.2} opacity={0.5} />
      ))}
    </g>
    <Semut x={305} y={1545} s={0.85} />
    <g>
      <Semut x={585} y={1548} s={0.72} />
      <Semut x={760} y={1550} s={0.64} />
      <Semut x={905} y={1548} s={0.58} />
      <SemutHadap x={680} y={1552} s={0.55} hadap={-1} />
    </g>
    <rect x={-400} y={-200} width={1880} height={2320} fill="url(#ks-shade)" opacity={0.42} />
  </g>
);

// ---------------------------------------------------------------- S9: the army passes overhead
const S9: React.FC<ShotProps> = ({ t }) => {
  const kedip = 0.35 + 0.3 * Math.sin(t * 2.3);
  return (
    <g transform={`translate(${Math.sin(t * 2.9) * 3.5} ${Math.cos(t * 3.6) * 2.5})`}>
      <LembahDefs />
      <DalamSarang cahaya={0.4} kedip={kedip} />
      <g stroke="#C8A061" strokeWidth={3} strokeLinecap="round" opacity={0.5}>
        {Array.from({ length: 36 }, (_, i) => {
          const x = rnd(7, i) * 1080;
          const y = 560 + ((t * 9 + rnd(8, i) * 800) % 950);
          return <line key={i} x1={x} y1={y} x2={x} y2={y + 26} />;
        })}
      </g>
      <Semut x={305} y={1550} s={0.85} />
      <g>
        <Semut x={585} y={1554} s={0.72} />
        <Semut x={760} y={1556} s={0.64} />
        <Semut x={905} y={1554} s={0.58} />
        <SemutHadap x={680} y={1558} s={0.55} hadap={-1} />
      </g>
      <rect x={-400} y={-200} width={1880} height={2320} fill="url(#ks-shade)" opacity={0.47} />
    </g>
  );
};

// ---------------------------------------------------------------- S10: everything stops
const S10: React.FC<ShotProps> = ({ t, len }) => (
  <g>
    <LembahDefs />
    <DalamSarang cahaya={0.22} />
    {t < len * 0.7 && <circle cx={500} cy={700 + t * 1.15} r={5} fill="#C8A061" opacity={0.55} />}
    <Semut x={305} y={1545} s={0.85} />
    <g>
      <Semut x={585} y={1548} s={0.72} />
      <Semut x={760} y={1550} s={0.64} />
      <Semut x={905} y={1548} s={0.58} />
      <SemutHadap x={680} y={1552} s={0.55} hadap={-1} />
    </g>
    <rect x={-400} y={-200} width={1880} height={2320} fill="url(#ks-shade)" opacity={0.42} />
  </g>
);

// ---------------------------------------------------------------- S11: the light returns (the smile, unseen)
const S11: React.FC<ShotProps> = ({ t, len }) => {
  const p = easeOut(clamp(t / Math.max(1, len)));
  const cahaya = lerp(0.22, 0.78, p);
  return (
    <g>
      <LembahDefs />
      <DalamSarang cahaya={cahaya} />
      <g fill="#FFE9A8">
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={190 + i * 30 + Math.sin(t * 0.05 + i) * 5} cy={600 + ((t * 0.6 + i * 170) % 900)} r={3.2} opacity={0.55} />
        ))}
      </g>
      <Semut x={lerp(305, 268, p)} y={1545} s={0.85} />
      <g transform={`translate(0 ${-6 * p})`}>
        <Semut x={585} y={1548} s={0.72} />
        <Semut x={760} y={1550} s={0.64} />
        <Semut x={905} y={1548} s={0.58} />
        <SemutHadap x={680} y={1552} s={0.55} hadap={-1} />
      </g>
      <rect x={-400} y={-200} width={1880} height={2320} fill="url(#ks-shade)" opacity={0.42 * (1 - p * 0.5)} />
    </g>
  );
};

// ---------------------------------------------------------------- S12: the prayer, part 1
const S12: React.FC<ShotProps> = ({ t, len }) => {
  const kuat = lerp(0.25, 0.5, clamp(t / Math.max(1, len)));
  return (
    <Frame cam={camV(540, 1000, 0.93)}>
      <LembahDefs />
      <LangitLembah cerah />
      <DebuPasukan />
      <KakiRaksasa x={200} y={895} s={1.15} op={0.5} lift={0} />
      <LantaiLembah />
      <ButirLatar />
      <Sarang x={745} y={1470} />
      <BayanganPasukan op={0.3} geser={-60} />
      <CahayaHangat x={745} y={1400} r={380} kuat={kuat} />
      <Semut x={415} y={1470} s={0.92} />
      <Semut x={905} y={1470} s={0.6} />
      <Debu t={t} n={6} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S13: the prayer, part 2
const S13: React.FC<ShotProps> = ({ t, len }) => {
  const p = clamp(t / Math.max(1, len));
  const lift = clamp((p - 0.55) / 0.45) * 0.25;
  return (
    <Frame cam={camV(540, 1000, lerp(0.93, 0.97, p))}>
      <LembahDefs />
      <LangitLembah cerah />
      <DebuPasukan />
      <KakiRaksasa x={200} y={895} s={1.15} op={0.5} lift={lift} />
      <LantaiLembah />
      <ButirLatar />
      <Sarang x={745} y={1470} />
      <BayanganPasukan op={0.3} geser={-60 - t * 0.35} />
      <CahayaHangat x={745} y={1400} r={lerp(430, 540, p)} kuat={0.55} />
      <Semut x={415} y={1470} s={0.92} />
      <Semut x={905} y={1470} s={0.6} />
      <Debu t={t} n={6} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S14: they come out — all safe
const S14: React.FC<ShotProps> = ({ t }) => {
  const out = (delay: number, from: number, to: number, s: number, key: number) => {
    const p = clamp((t - delay) / 60);
    return (
      <g key={key} opacity={clamp(p / 0.2)}>
        <Semut x={lerp(from, to, easeOut(p))} y={1470 - Math.abs(Math.sin(t * 0.85 + key)) * 4 * p} s={s} />
      </g>
    );
  };
  return (
    <Frame cam={camV(720, 1380, 1.45)}>
      <LembahDefs />
      <LangitLembah cerah />
      <LantaiLembah />
      <Sarang x={745} y={1470} />
      <CahayaHangat x={745} y={1420} r={320} kuat={0.35} />
      {out(30, 745, 905, 0.6, 1)}
      {out(52, 745, 985, 0.55, 2)}
      {out(74, 745, 360, 0.6, 3)}
      {out(8, 745, 545, 0.92, 0)}
      <Butir cx={150} cy={1660} r={62} fill={STONE} sw={5} />
      <Butir cx={955} cy={1650} r={55} fill={STONE} sw={5} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S15: the hero line
const S15: React.FC<ShotProps> = ({ t }) => {
  const pop = backOut(clamp((t - 4) / 9));
  return (
    <Frame cam={camV(540, 1000, 0.92)}>
      <LembahDefs />
      <LangitLembah cerah />
      <LantaiLembah />
      <Sarang x={700} y={1500} s={0.9} />
      <Semut x={468} y={1500} s={0.66} />
      <Semut x={905} y={1500} s={0.55} />
      <rect x={-400} y={-200} width={1880} height={2320} fill="#10182B" opacity={0.32} />
      <g transform={`translate(540 690) scale(${pop})`}>
        <text textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={92} fill="#FFFFFF" stroke="#1A1230" strokeWidth={10} paintOrder="stroke">
          MASUKLAH KE DALAM
        </text>
        <text y={104} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={92} fill="#FFFFFF" stroke="#1A1230" strokeWidth={10} paintOrder="stroke">
          SARANGMU
        </text>
      </g>
      <g transform="translate(540 1010)" opacity={clamp((t - 14) / 10)}>
        <rect x={-196} y={-23} width={392} height={46} rx={23} fill="#0B0816" />
        <text x={1} y={11} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} letterSpacing={2} fill="#F6EFE3">
          QS AN-NAML · 18
        </text>
      </g>
    </Frame>
  );
};

// ---------------------------------------------------------------- S16: the coda (modern fact, separate)
const Chip: React.FC<{ x: number; y: number; text: string }> = ({ x, y, text }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-36} width={text.length * 24 + 52} height={72} rx={36} fill="#0B0816" opacity={0.66} />
    <text x={22} y={13} fontFamily={FONT.ui} fontSize={33} letterSpacing={3} fill="#F6EFE3">
      {text}
    </text>
  </g>
);

const S16: React.FC<ShotProps> = ({ t }) => {
  const pop = backOut(clamp((t - 8) / 10));
  return (
    <g>
      <rect x={-400} y={-200} width={1880} height={1760} fill="#0D4258" />
      <rect x={-400} y={1560} width={1880} height={560} fill="#083048" />
      <Chip x={56} y={120} text="SEGRE & TAYLOR · 2019" />
      <g transform={`translate(540 470) scale(${pop})`} opacity={clamp((t - 8) / 6)}>
        <text textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={92} fill="#FFE9A8" stroke="#1A1230" strokeWidth={8} paintOrder="stroke">
          ±9× BERAT BADAN
        </text>
      </g>
      <DaunLebar x={318} y={1305} s={1.1} rot={-12} />
      <Semut x={470} y={1470} s={1.2} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <DaunLebar x={180 + i * 300} y={1662} s={0.34} rot={-10 + i * 6} />
          <Semut x={215 + i * 300} y={1700 - Math.abs(Math.sin(t * 0.8 + i * 2)) * 3} s={0.45} />
        </g>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- S17: closing wide
const S17: React.FC<ShotProps> = ({ t }) => (
  <Frame cam={camV(540, 1000, 0.95)}>
    <LembahDefs />
    <LangitLembah cerah />
    <LantaiLembah />
    <ButirLatar />
    <Sarang x={745} y={1470} />
    <CahayaHangat x={745} y={1400} r={300} kuat={0.3} />
    <Semut x={415} y={1470} s={0.92} />
    <SemutHadap x={905} y={1470} s={0.6} hadap={-1} />
    <Semut x={150} y={1470} s={0.55} />
    <ButirDepan />
    <Debu t={t} n={6} />
  </Frame>
);

// ---------------------------------------------------------------- S18: the prayer, closer (cut inside beat 12)
const S18: React.FC<ShotProps> = ({ t, len }) => {
  const kuat = lerp(0.45, 0.62, clamp(t / Math.max(1, len))) + Math.sin(t * 0.07) * 0.04;
  return (
    <Frame cam={camV(600, 1330, 1.35)}>
      <LembahDefs />
      <LangitLembah cerah />
      <LantaiLembah />
      <Butir cx={880} cy={1120} r={18} fill={STONE} sw={3.5} />
      <Butir cx={90} cy={1330} r={24} fill={STONE} sw={3.5} />
      <Sarang x={745} y={1470} />
      <BayanganPasukan op={0.22} geser={-60} />
      <CahayaHangat x={745} y={1400} r={430} kuat={kuat} />
      <Semut x={415} y={1470} s={0.92} />
      <Semut x={880} y={1470} s={0.58} />
      <Debu t={t} n={5} />
    </Frame>
  );
};

// ---------------------------------------------------------------- S19: the colony starts to move (cut inside beat 5)
const S19: React.FC<ShotProps> = ({ t, len }) => {
  const p = easeInOut(clamp(t / Math.max(1, len)));
  const rear = Math.sin(t * 0.35) * 1.2 - 6;
  return (
    <Frame cam={camV(500, 1300, 1.3)}>
      <LembahDefs />
      <LangitLembah />
      <LantaiLembah />
      <Sarang x={745} y={1470} />
      {/* two near ants break into a run toward the hole */}
      <SemutHadap x={lerp(250, 345, p)} y={1470 - Math.abs(Math.sin(t * 0.9)) * 4 * p} s={0.62} hadap={-1} />
      <SemutHadap x={lerp(385, 460, p)} y={1470 - Math.abs(Math.sin(t * 0.9 + 2)) * 4 * p} s={0.7} hadap={-1} />
      <Semut x={800} y={1470} s={0.55} />
      <g transform={`rotate(${rear} 560 1470)`}>
        <Semut x={560} y={1470} s={1.0} />
      </g>
      <Butir cx={620} cy={1740} r={44} fill={STONE_D} sw={5} />
    </Frame>
  );
};

export const shots = {
  S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19,
};
