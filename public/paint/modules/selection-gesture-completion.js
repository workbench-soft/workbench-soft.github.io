// Generated from src/paint/engine/selection-gesture-completion.ts. Do not edit directly.
import { changedSelectionBounds } from './gesture-finalization.js';
export function completeInpaintMask(gesture, cancel, ports) {
  if (cancel) ports.restore(gesture);
  ports.clearStroke();
  ports.select();
  ports.updateBounds();
  ports.overlay();
  ports.pointer();
  ports.resize();
  if (!cancel && ports.selected()) ports.open();
}
export function completeSelectionResize(gesture, cancel, ports) {
  if (cancel || !changedSelectionBounds(gesture.bounds, gesture.target)) {
    ports.restore(gesture.documentBefore);
    ports.restoreMask(gesture);
  } else {
    ports.markResize(gesture.documentBefore);
    ports.remember(gesture.documentBefore);
    ports.layers();
  }
  ports.updateBounds();
  ports.render();
  ports.overlay();
  ports.resize();
}
