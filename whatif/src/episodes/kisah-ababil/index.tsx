import { Timeline, defineEpisode } from '../../engine';
import timelineData from './timeline.json';
import { shots } from './shots';

const timeline = timelineData as unknown as Timeline;

// A story episode (Kisah Nabi): no HUD, no recurring motif overlay — narration, picture,
// and library SFX only (the Islamic series' sound standard: no music bed, no room tone).
export default defineEpisode('KisahAbabil', {
  timeline,
  shots,
  frame: { w: 1080, h: 1920 },
});
