import { drawing } from './state-drawing.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { flushView, localPoint } from './viewport-render.js';
import { panTo, resizeViewport, setZoom } from './viewport-navigation.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { start } from './pointer-start.js';
import { finish, queueGestureMove } from './gesture-queue.js';
import { refreshSelectionHandles } from './selection-state.js';
import { refreshTransformFrame } from './selection-preview.js';
import { initializeDragModifiers, move } from './pointer-move.js';
import { syncModifiers } from './pointer-modifiers.js';
import { trackClonePointer } from './temporary-tools.js';
import { shouldDeferPointerAction } from '../engine/pointer-input.js';

export function shouldDeferTouch(e: PointerEvent) {
  const target = e.target instanceof Element ? e.target : null;
  return shouldDeferPointerAction(
    surfaces.stage.contains(target),
    Boolean(target?.closest('[data-corner], [data-transform-corner], [data-transform-rotate]')),
    input.space,
    input.tool,
    input.sampling,
  );
}

export function initializePointerSession() {
  drawing.pointerSessionPorts = {
    state: () => ({ loading: Boolean(model.loadingProject || shared.sharedHold), gesture: input.gesture }),
    touches: input.touches,
    beginNavigation: (e, cancel) => view.navigation.begin(e, localPoint(e), () => shouldDeferTouch(e), cancel),
    moveNavigation: (e) =>
      view.navigation.move(e, localPoint(e), {
        localPoint,
        beginPan(dx, dy) {
          input.clonePointer = null;
          view.viewportMotion.begin();
          panTo(view.viewX + dx, view.viewY + dy);
          refreshCloneIndicators();
        },
        zoom: (ratio, from, to) => setZoom(view.zoom * ratio, from, to),
        drag: view.viewportMotion.drag,
      }),
    endNavigation: (e, cancel) =>
      view.navigation.end(e, cancel, {
        begin: view.viewportMotion.begin,
        finishPan(cancel) {
          input.clonePointer = null;
          flushView();
          resizeViewport();
          if (cancel) view.viewportMotion.stop();
          else view.viewportMotion.release();
        },
        start,
        resize: resizeViewport,
      }),
    resetNavigation: () => view.navigation.reset(),
    cancelGesture: (pointerId) => finish({ pointerId }, true),
    capture: (pointerId) => surfaces.viewport.setPointerCapture(pointerId),
    releaseCapture(id) {
      if (surfaces.stage.hasPointerCapture(id)) surfaces.stage.releasePointerCapture(id);
      if (surfaces.viewport.hasPointerCapture(id)) surfaces.viewport.releasePointerCapture(id);
    },
    clearPointer() {
      input.clonePointer = null;
    },
    clearHover() {
      input.hoverLock.axis = null;
    },
    refreshNavigation() {
      refreshCloneIndicators();
      refreshSelectionHandles();
      refreshTransformFrame();
    },
    resize: resizeViewport,
    start,
    modifiers: initializeDragModifiers,
    syncModifiers,
    move,
    track: trackClonePointer,
    queue: queueGestureMove,
    finish,
    stopMotion: () => view.viewportMotion.stop(),
  };
}
