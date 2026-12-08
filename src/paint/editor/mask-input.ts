import { hasPointerId } from './gesture-kind.js';
import type { Point } from './types.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { inpaint } from './state-inpaint.js';
import { surfaces } from './state-surfaces.js';
import { allowSharedTool } from './shared-access.js';
import { activeLayer, canEdit } from './document-state.js';
import { discardFloatingReview } from './inpaint-dialog-lifecycle.js';
import { point } from './viewport-navigation.js';
import { canStartMaskGesture } from '../engine/gesture-start-routing.js';
import { advancedValue } from './properties.js';
import { say, value } from './tool-settings.js';
import { paintGesture } from './gesture-preview.js';
import { beginMaskInput } from '../engine/mask-input-start.js';
import { beginMaskGesture, strokeMask } from '../engine/inpaint-mask.js';

// Release the staged request before normal shared-edit and mask-input gates.
export function refineFloatingReview(e: PointerEvent, target: Element) {
  if (
    input.tool !== 'inpaint' ||
    !inpaint.aiFloating ||
    !inpaint.aiFormState.getSnapshot().preview ||
    input.space ||
    input.gesture ||
    model.loadingProject ||
    shared.sharedHold ||
    shared.sharedDocumentEdits.committing ||
    e.button !== 0 ||
    !surfaces.stage.contains(target)
  )
    return;
  const layer = activeLayer();
  if (!layer.visible || layer.locked) return;
  const corner = target.closest('[data-corner]')?.getAttribute('data-corner') ?? undefined;
  if (canStartMaskGesture(advancedValue('inpaintMaskMode'), corner, input.selectionBounds, point(e)))
    discardFloatingReview();
}

export function startMaskInput(e: PointerEvent, p: Point, corner: string | undefined) {
  if (!allowSharedTool('inpaint')) return;
  beginMaskInput<ReturnType<typeof beginMaskGesture> & { pointerId?: number }>(e, p, corner, {
    editable: canEdit,
    generating: () => Boolean(inpaint.aiRequest),
    mode: () => advancedValue('inpaintMaskMode'),
    bounds: () => input.selectionBounds,
    width: () => value('size'),
    create: (bounds, point, mode, handle, size) =>
      beginMaskGesture(surfaces.mask, surfaces.layer, bounds, point, mode, handle, size),
    set(next) {
      if (!hasPointerId(next)) throw new Error('A mask gesture requires an active pointer.');
      input.gesture = next;
    },
    capture: (id) => surfaces.stage.setPointerCapture(id),
    selected() {
      input.selected = true;
    },
    stroke: (gesture, point) => strokeMask(gesture, surfaces.layer, point),
    paint: (gesture) => {
      if (hasPointerId(gesture)) paintGesture(gesture);
    },
    say,
  });
}
