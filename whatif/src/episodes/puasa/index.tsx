import React from 'react';
import { FONT, LookDef, Timeline, clamp, defineEpisode } from '../../engine';
import timelineData from './timeline.json';
import { shots } from './shots';

const timeline = timelineData as unknown as Timeline;

// The episode's recurring motif, drawn over every "hari" segment: the hour of the fasting day and the
// body's fuel, switching GLUKOSA -> LEMAK at the S12 segment and landing on BERBUKA at maghrib (S18).
// The clock runs 04.30 (sahur) to 18.00 (maghrib) across the frames before maghrib, in 5-minute steps.
const segStart = (id: string) => timeline.segments.find((s) => s.shot === id)?.a ?? 0;
const F_SWITCH = segStart('S12');
const F_MAGH = segStart('S18');
// Story-time anchors (frame -> minutes of the day): the clock follows the narration's day, not the
// episode's runtime — sahur 04.30, morning 07.00, midday 12.00, afternoon 15.30, the switch at 16.30
// (twelve hours after sahur, as the S14 schematic says), maghrib 18.00.
const ANCHORS: [number, number][] = [
  [0, 270],
  [segStart('S5'), 420],
  [segStart('S7'), 720],
  [segStart('S10'), 930],
  [F_SWITCH, 990],
  [F_MAGH, 1080],
];
const storyMinutes = (f: number) => {
  for (let i = 1; i < ANCHORS.length; i++) {
    if (f <= ANCHORS[i][0]) {
      const [f0, m0] = ANCHORS[i - 1];
      const [f1, m1] = ANCHORS[i];
      return m0 + ((m1 - m0) * (f - f0)) / Math.max(1, f1 - f0);
    }
  }
  return 1080;
};

const FuelChip: React.FC<{ f: number }> = ({ f }) => {
  const mins = storyMinutes(f);
  const hh = Math.floor(mins / 60);
  const mm = Math.floor((mins % 60) / 5) * 5;
  const clock = `JAM ${String(hh).padStart(2, '0')}.${String(mm).padStart(2, '0')}`;
  let fuel = 'GLUKOSA';
  let fill = 1 - 0.92 * clamp((mins - 270) / 720);
  let color = fill < 0.25 ? '#FF5A4A' : '#5BE08A';
  if (f >= F_MAGH) {
    fuel = 'BERBUKA';
    fill = 1;
    color = '#FFD9A0';
  } else if (f >= F_SWITCH) {
    fuel = 'LEMAK';
    fill = 0.9 - 0.3 * clamp((f - F_SWITCH) / Math.max(1, F_MAGH - F_SWITCH));
    color = '#FF8A3D';
  }
  return (
    <g transform="translate(44 84)">
      <rect x={0} y={0} width={472} height={118} rx={24} fill="#0B0816" opacity={0.62} />
      <g transform="translate(54 42)">
        <circle r={22} fill="none" stroke="#F6EFE3" strokeWidth={5} />
        <line x1={0} y1={0} x2={0} y2={-13} stroke="#F6EFE3" strokeWidth={5} strokeLinecap="round" />
        <line x1={0} y1={0} x2={10} y2={6} stroke="#F6EFE3" strokeWidth={5} strokeLinecap="round" />
      </g>
      <text x={92} y={58} fontFamily={FONT.ui} fontSize={35} fill="#F6EFE3" letterSpacing={1}>
        {clock}
      </text>
      <text x={448} y={58} textAnchor="end" fontFamily={FONT.ui} fontSize={30} fill={color} letterSpacing={1}>
        {fuel}
      </text>
      <rect x={24} y={78} width={424} height={20} rx={10} fill="#FFFFFF" opacity={0.14} />
      <rect x={24} y={78} width={424 * clamp(fill)} height={20} rx={10} fill={color} />
    </g>
  );
};

const hariLook: LookDef = {
  Overlay: ({ f }) => <FuelChip f={f} />,
};

export default defineEpisode('Puasa', {
  timeline,
  shots,
  looks: { hari: hariLook },
  frame: { w: 1080, h: 1920 },
});
