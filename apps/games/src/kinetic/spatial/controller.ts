import { syncChuteHeight } from './chute-height-control.ts';
import { finishChute } from './chute-draw.ts';
import { updateOrbitIndicator } from '../orbit-indicator.ts';
import type { EditorState } from '../state.ts';
import { drawSpatial } from './draw.ts';
import { bindSpatialKeys } from './keyboard.ts';
import type { SpatialController } from './mode.ts';
import { bindSpatialPointers } from './pointer.ts';
import { finishSpatialPointer } from './pointer-motion.ts';
import { spatialSession } from './session.ts';
import { updateSpatialPose } from './pose-ui.ts';
import { SpatialRuntime } from './runtime.ts';
import { compassView, pressCompass, spatialViewAction } from './view-actions.ts';
import { syncSpatialViewMenu } from './view-menu.ts';

/** Loaded on the first spatial design: binds input once and draws each spatial frame. */
export function createController(s: EditorState): SpatialController {
  const runtime = new SpatialRuntime();
  bindSpatialPointers(s, runtime);
  bindSpatialKeys(s);
  let shown = false;
  const controller: SpatialController = {
    draw(state, now, reducedMotion) {
      if (!shown) {
        shown = true;
        syncSpatialViewMenu(state);
        updateSpatialPose(state);
      }
      syncChuteHeight(state);
      updateOrbitIndicator(state, compassView(spatialSession(state)));
      drawSpatial(state, runtime, now, reducedMotion);
    },
    updatePose: updateSpatialPose,
    finishDrawing: finishChute,
    viewAction(state, action) {
      const used = spatialViewAction(state, action);
      if (used) syncSpatialViewMenu(state);
      return used;
    },
    pressCompass(state, e) {
      pressCompass(state, e);
      syncSpatialViewMenu(state);
    },
    hide(state) {
      if (!shown) return;
      shown = false;
      finishSpatialPointer(state, false);
      const session = spatialSession(state);
      session.fingers.clear();
      session.ghost = null;
      runtime.hide();
      syncSpatialViewMenu(state, false);
    },
  };
  return controller;
}
