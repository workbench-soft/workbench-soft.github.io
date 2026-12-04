import type { Point } from './types.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { requiredElement, context2D } from './dom.js';
import { activeLayer, canEdit } from './document-state.js';
import { setPropertyButton } from './properties.js';
import {
  applySelection,
  refreshSelectionActions,
  refreshSelectionHandles,
  selectionFeatherRadius,
} from './selection-state.js';
import { allowSharedTool } from './shared-access.js';
import { capture } from './project-open.js';
import { say, value, toolValue } from './tool-settings.js';
import { makeCanvas } from './surfaces.js';
import { transformFramePresentation } from '../engine/transform-frame.js';
import { flood } from '../../../public/paint/modules/flood-fill.js';

export function refreshTransformFrame() {
  const frame = requiredElement('transformFrame', HTMLDivElement);
  const picked = input.tool === 'smart' && input.smartPickedLayer === model.activeId;
  const b = picked
    ? surfaces.layerBounds.get(activeLayer().canvas)
    : input.gesture?.kind === 'transform'
      ? input.gesture.bounds
      : input.selectionBounds || input.transformBounds;
  frame.toggleAttribute('data-smart-picked', picked);
  const presentation = transformFramePresentation(
    b,
    picked,
    input.tool,
    view.navigation.navigating,
    view.zoom,
    surfaces.image.width,
    surfaces.image.height,
    input.gesture?.kind === 'transform' ? input.gesture.angle || 0 : 0,
  );
  frame.toggleAttribute('data-offcanvas', presentation.offCanvas);
  setPropertyButton('centerMoveLayer', { disabled: !b || !canEdit() || input.selected || Boolean(input.gesture) });
  frame.hidden = presentation.hidden;
  if (presentation.style) Object.assign(frame.style, presentation.style);
}

export function renderOverlay() {
  surfaces.oc.clearRect(0, 0, surfaces.overlay.width, surfaces.overlay.height);
  if (input.selected && input.tool !== 'transform') {
    surfaces.oc.drawImage(surfaces.mask, 0, 0);
    surfaces.oc.globalCompositeOperation = 'source-in';
    surfaces.oc.fillStyle = 'rgba(50,130,255,.22)';
    surfaces.oc.fillRect(0, 0, surfaces.overlay.width, surfaces.overlay.height);
    surfaces.oc.globalCompositeOperation = 'source-over';
  }
  refreshSelectionHandles();
  refreshTransformFrame();
  refreshSelectionActions();
}

export function wand(p: Point, mode: string) {
  if (!allowSharedTool('wand')) return;
  const w = surfaces.image.width,
    h = surfaces.image.height;
  const bits = flood(
    capture().data,
    w,
    h,
    Math.floor(p.x),
    Math.floor(p.y),
    value('tolerance'),
    toolValue('contiguous'),
  );
  const tmp = makeCanvas();
  tmp.width = w;
  tmp.height = h;
  const tc = context2D(tmp),
    pixels = tc.createImageData(w, h);
  for (let i = 0; i < bits.length; i++) pixels.data[i * 4 + 3] = bits[i];
  tc.putImageData(pixels, 0, 0);
  applySelection((c) => c.drawImage(tmp, 0, 0), mode, selectionFeatherRadius());
  say('Magic selection active. Shift adds; use Selection mode to subtract.');
}
