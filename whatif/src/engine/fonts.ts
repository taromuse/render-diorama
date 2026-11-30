import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
import { STUDIO } from '../studio.config';

// Three faces: a heavy display face for the title card, a mono for on-screen readouts (timers, labels, chips),
// and a handwriting face for chalk and notes.
//
// LOCAL TEST PATCH (2026-11-30, what-if-test only; original in fonts.ts.orig): on this VM the headless Chrome
// cannot fetch Google Fonts through the egress proxy (ERR_SSL_PROTOCOL_ERROR), so the same three faces are
// served locally from public/fonts/ instead of @remotion/google-fonts.

loadFont({ family: 'Bricolage Grotesque', url: staticFile('fonts/bricolage.woff2'), weight: '600 800' });
loadFont({ family: 'Fragment Mono', url: staticFile('fonts/fragment-mono.woff2'), weight: '400' });
loadFont({ family: 'Kalam', url: staticFile('fonts/kalam-400.woff2'), weight: '400' });
loadFont({ family: 'Kalam', url: staticFile('fonts/kalam-700.woff2'), weight: '700' });
if (STUDIO.titleFont) loadFont({ family: STUDIO.titleFont.family, url: staticFile(STUDIO.titleFont.file), weight: STUDIO.titleFont.weight });

export const FONT = {
  title: STUDIO.titleFont ? STUDIO.titleFont.family : 'Bricolage Grotesque',
  ui: 'Fragment Mono',
  hand: 'Kalam',
};
