import { paintAirOverlay } from './air-overlay.ts';
import { paintFireOverlay } from './fire-overlay.ts';
import { paintLightOverlay } from './light-overlay.ts';
import type { EditorState } from './state.ts';

/** Flames, beams and draughts over the parts. Kept in one file so the workshop can load them after its first frame. */
export function paintPartEffects(s: EditorState) {
  paintFireOverlay(s);
  paintLightOverlay(s);
  paintAirOverlay(s);
}
