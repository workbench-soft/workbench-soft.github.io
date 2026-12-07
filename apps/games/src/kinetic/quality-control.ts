import type { EditorState } from './state.ts';
import { browserStorage } from './library-preferences.ts';
import { readQuality, writeQuality } from './render-quality-preferences.ts';
import { updateFeedback } from './feedback-ui.ts';
import type { RenderQuality } from './scene-quality.ts';

export function restoreRenderQuality(s: EditorState) {
  s.quality = readQuality(browserStorage());
}

export function setRenderQuality(s: EditorState, quality: RenderQuality) {
  if (s.quality === quality) return;
  s.quality = quality;
  s.scene?.setQuality(quality);
  const saved = writeQuality(browserStorage(), quality);
  const label = quality[0].toUpperCase() + quality.slice(1);
  updateFeedback('notice', `3D graphics quality: ${label}.${saved ? '' : ' Applies for this session only.'}`);
  s.invalidate();
}
