import type { Point, DocumentSnapshot } from './types.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { surfaces } from './state-surfaces.js';
import { activeLayer, canEdit } from './document-state.js';
import { selectLayer } from './layer-actions.js';
import { say } from './tool-settings.js';
import { allowSharedTool, beginSharedEdit } from './shared-access.js';
import { advancedValue } from './properties.js';
import { smartReturnSource } from '../engine/smart-object-selection.js';
import { sourceForObject } from '../../../public/paint/modules/smart-object-layers.js';
import { beginPointerTransform } from '../engine/transform-pointer-start.js';

export function smartMoveSource() {
  return smartReturnSource(
    {
      selected: input.selected,
      selectionLayer: input.smartSelectionLayer,
      activeId: model.activeId,
      pickedLayer: input.smartPickedLayer,
      returnTool: input.altReturnTool,
      previousTool: input.lastNonMoveTool,
    },
    () => sourceForObject(model.layers, activeLayer())?.id ?? null,
  );
}

export function startTransform(e: PointerEvent, p: Point, target: EventTarget | null = e.target) {
  if (!allowSharedTool('transform')) return;
  if (!(target instanceof Element)) return;
  const corner = target.closest('[data-transform-corner]')?.getAttribute('data-transform-corner') ?? undefined;
  const next = beginPointerTransform<DocumentSnapshot>(
    {
      point: p,
      pointerId: e.pointerId,
      corner: corner === undefined ? undefined : Number(corner),
      rotate: Boolean(target.closest('[data-transform-rotate]')),
    },
    { recognizing: input.smartPending, autoSelect: advancedValue('moveAutoSelect'), loading: model.loadingProject },
    input.transformSources,
  );
  if (!next) return;
  if (!beginSharedEdit()) return;
  e.preventDefault();
  input.gesture = next;
  surfaces.stage.setPointerCapture(e.pointerId);
}

export function initializeTransformStart() {
  input.transformSources = {
    active: activeLayer,
    layers: () => model.layers,
    editable: canEdit,
    selection: () => ({ selected: input.selected, bounds: input.selectionBounds }),
    frame: () => input.transformBounds,
    bounds: (canvas) => surfaces.layerBounds.get(canvas) ?? null,
    returnSource: smartMoveSource,
    select: selectLayer,
    say,
  };
}
