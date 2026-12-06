import { input } from './state-input.js';
import { createTouchTracker } from '../engine/pointer-input.js';

export function initializePointerState() {
  input.lastNonMoveTool = 'brush';
  input.altReturnTool = null;
  input.smartSelectionLayer = null;
  input.smartPickedLayer = null;
  input.hoverLock = { axis: null };
  input.touches = createTouchTracker();
}
