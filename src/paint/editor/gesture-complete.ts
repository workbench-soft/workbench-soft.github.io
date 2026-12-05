import type { FinishInput } from './input-types.js';
import { hasPosition } from './input-types.js';
import type { Axis, EditorGesture } from './types.js';
import { drawing } from './state-drawing.js';
import { input } from './state-input.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { move } from './pointer-move.js';
import { flushView } from './viewport-render.js';
import { resizeViewport } from './viewport-navigation.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { completeMaskGesture } from './gesture-complete-mask.js';
import { completeResizeGesture } from './gesture-complete-resize.js';
import { finishTransform } from './transform-keyboard.js';
import { completeDrawGesture } from './gesture-complete-drawing.js';
import { completeGesture } from '../engine/gesture-completion.js';

export function finishGesture(e: FinishInput, cancel = false) {
  completeGesture<Axis, EditorGesture>(e, cancel, {
    current: () => input.gesture,
    discard: () => drawing.gestureQueue.discard(),
    flush: () => drawing.gestureQueue.flush(),
    move: (event) => {
      if (hasPosition(event)) move(event);
    },
    clearGesture() {
      input.gesture = null;
    },
    clearGuides: () => surfaces.alignment.guides(null, view.zoom),
    pointer(next) {
      input.clonePointer = next;
    },
    axis(next) {
      input.hoverLock.axis = next;
    },
    flushView,
    resize: resizeViewport,
    stopPan: () => view.viewportMotion.stop(),
    releasePan: () => view.viewportMotion.release(),
    refreshPointer: refreshCloneIndicators,
    mask: completeMaskGesture,
    selectionResize: completeResizeGesture,
    transform: finishTransform,
    drawing: completeDrawGesture,
  });
  shared.sharedDocumentEdits.cancel();
}
