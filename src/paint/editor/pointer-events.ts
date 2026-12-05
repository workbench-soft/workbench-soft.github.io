import { drawing } from './state-drawing.js';
import { input } from './state-input.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { trackClonePointer } from './temporary-tools.js';
import { reconcileSharedTool } from './shared-tool-recovery.js';
import { refreshSmartCursor } from './smart-selection.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import {
  beginPointerSession,
  movePointerSession,
  cancelPointerSession,
  endPointerSession,
} from '../engine/pointer-session.js';

export function cancelNavigation() {
  cancelPointerSession(drawing.pointerSessionPorts);
  shared.sharedPresence?.clear();
  reconcileSharedTool(true);
  shared.sharedEditor?.flush();
}

export function endPointer(e: PointerEvent, cancel = false) {
  endPointerSession(e, cancel, drawing.pointerSessionPorts);
  shared.sharedPresence?.end();
  reconcileSharedTool(true);
  shared.sharedEditor?.flush();
}

export function initializePointerEvents() {
  surfaces.viewport.addEventListener('pointerdown', (e) => beginPointerSession(e, drawing.pointerSessionPorts));
  surfaces.stage.addEventListener('pointerenter', trackClonePointer);
  surfaces.stage.addEventListener('focus', refreshSmartCursor);
  surfaces.stage.addEventListener('blur', refreshSmartCursor);
  surfaces.viewport.addEventListener('pointermove', (e) => movePointerSession(e, drawing.pointerSessionPorts));
  surfaces.stage.addEventListener('pointerleave', () => {
    shared.sharedPresence?.clear();
    input.clonePointer = null;
    input.hoverLock.axis = null;
    if (!view.viewScheduler.pending()) refreshCloneIndicators();
  });
  surfaces.viewport.addEventListener('pointerup', (e) => endPointer(e));
  surfaces.viewport.addEventListener('pointercancel', (e) => endPointer(e, true));
  surfaces.viewport.addEventListener('lostpointercapture', (e) => {
    if (surfaces.stage.hasPointerCapture(e.pointerId) || surfaces.viewport.hasPointerCapture(e.pointerId)) return;
    endPointer(e, true);
  });
  surfaces.viewport.addEventListener('contextmenu', (e) => e.preventDefault());
}
