import type { Point } from './types.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { advancedValue } from './properties.js';
import { applySelection, clearMask, selectionFeatherRadius } from './selection-state.js';
import { say } from './tool-settings.js';
import { activeLayer, canEdit } from './document-state.js';
import { makeCanvas } from './surfaces.js';
import { selectLayer } from './layer-actions.js';
import { refreshTransformFrame } from './selection-preview.js';
import { allowSharedTool } from './shared-access.js';
import { smartMaskSurface } from '../engine/smart-selection-raster.js';
import { selectSmartObject } from '../engine/smart-object-selection.js';
import { objectAtPoint, sourceForObject } from '../engine/smart-object-layers.js';
import { selectSmartPoint } from '../engine/smart-selection.js';
import { setSmartTarget } from './smart-target.js';
import { choose } from './tool-palette.js';
export { refreshSmartCursor, setSmartTarget, smartKeyboard } from './smart-target.js';
export { finishSmart, cancelSmart, initializeSmartSelection } from './smart-session.js';

function moveAfterSmartSelection() {
  if (input.tool !== 'transform' && !choose('transform', false, false)) return false;
  surfaces.stage.focus({ preventScroll: true });
  return true;
}

export function selectExistingSmartObject(p: Point) {
  return selectSmartObject(p, {
    hit: (point) =>
      objectAtPoint(model.layers, point.x, point.y, (canvas: HTMLCanvasElement) => surfaces.layerBounds.get(canvas)),
    source: () => sourceForObject(model.layers, activeLayer()),
    clearMask,
    select: selectLayer,
    picked: (id) => {
      input.smartPickedLayer = id;
    },
    target: setSmartTarget,
    refreshFrame: refreshTransformFrame,
    move: moveAfterSmartSelection,
    progress: (message) => ui.propertyPresentation.setSmartProgress(message),
    say,
  });
}

export function smartSelect(p: Point, mode: string) {
  if (!allowSharedTool('smart')) return;
  return selectSmartPoint(p, mode, {
    size: () => surfaces.image,
    selectExisting: selectExistingSmartObject,
    editable: canEdit,
    target: setSmartTarget,
    feather: selectionFeatherRadius,
    method: () => advancedValue('smartMethod'),
    recognize: input.smartRecognition.start,
    apply(coverage, pw, ph, w, h, mode, radius) {
      const preview = smartMaskSurface(coverage, pw, ph, makeCanvas);
      applySelection((context) => context.drawImage(preview, 0, 0, w, h), mode, radius);
    },
    selected: () => input.selected,
    move: moveAfterSmartSelection,
    refinable: (allowed) => {
      input.smartSelectionLayer = allowed ? model.activeId : null;
    },
    say,
  });
}
