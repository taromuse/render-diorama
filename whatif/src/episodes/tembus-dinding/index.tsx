import React from 'react';
import { defineEpisode, Timeline, LookDef, HudChip } from '../../engine';
import timeline from './timeline.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13 } from './shots';

// The power's look: while Pip phases through something solid, the picture cools and thins (less saturation, a
// cyan shift, a breath of jitter) and a TEMBUS chip names the power. The ghosting itself — Pip half-transparent,
// his eyes lit cyan, ripple rings on the surface — is drawn inside the shots, where the surface is.
const tembusLook: LookDef = {
  grade: (lv) => `saturate(${1 - 0.3 * lv}) hue-rotate(${12 * lv}deg) brightness(${1 + 0.06 * lv})`,
  jitter: 2,
  Overlay: ({ f }) => (
    <g>
      <HudChip f={f} label="TEMBUS" icon="dot" x={56} y={104} />
    </g>
  ),
};

// The series' first vertical episode: the frame is 1080 x 1920 (YouTube Shorts), so the episode carries its own
// frame size and its shots draw in a 1080 x 1920 world (see sets.tsx). Everything else — timeline, looks, audio —
// is the engine's usual contract.
export const tembusDinding = defineEpisode('TembusDinding', {
  timeline: timeline as Timeline,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13 },
  looks: { tembus: tembusLook },
  frame: { w: 1080, h: 1920 },
});
