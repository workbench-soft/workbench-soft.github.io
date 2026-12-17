import type { EditorState } from './state.ts';
import { cancelPointers } from './pointer-edit.ts';
import { resizeCamera } from './viewport-fit.ts';
import { workbenchNoticeCopy } from './workbench-notice-copy.ts';

export function resizeEditorViewport(s: EditorState, width: number, height: number) {
  if (width === s.width && height === s.height) return;
  // Browser chrome or contextual controls can change height during a touch drag.
  // Keep the origin stable for the captured finger; orientation changes still cancel.
  const keep =
    width === s.width &&
    (!!s.drag || (!!s.placement && s.tool === 'select' && !s.pan)) &&
    s.activePointer !== null &&
    s.touch.points.size === 1 &&
    s.touch.points.has(s.activePointer) &&
    !s.touch.consumed;
  if (!keep) {
    cancelPointers(s, workbenchNoticeCopy().moveResized);
    Object.assign(s, resizeCamera(s, width, height));
  }
  Object.assign(s, { width, height });
}
