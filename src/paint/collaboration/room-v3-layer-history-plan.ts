import type { DocumentV3Snapshot } from './document-v3-read';
import { canEditLayerField, type LayerFieldEdit } from './document-v3-layer-transition';
import { layerFieldToken, type LayerHistory } from './room-v3-layer-history-types';

// A step is ready only while each field still holds the state the step left.
// A peer write of any one of them, even with the same value, refuses the step.
export function planLayerHistory(
  history: LayerHistory,
  snapshot: DocumentV3Snapshot,
  direction: 'undo' | 'redo',
  floor = 0,
) {
  if (history.epoch !== snapshot.raster.epoch) return null;
  const layers = new Map(snapshot.raster.layers.map((layer) => [layer.id, layer]));
  const undo = direction === 'undo';
  const ready = history.steps.filter(
    (step) =>
      (step.undoneAt === undefined) === undo &&
      step.revision > floor &&
      step.changes.every(({ layerId, field, from, to }) => {
        const layer = layers.get(layerId);
        const state = layerFieldToken(history, snapshot.items, layerId, field);
        return !!layer && canEditLayerField(layer, field) && state === (undo ? to : from);
      }),
  );
  const priority = (step: (typeof ready)[number]) => (undo ? step.revision : step.undoneAt!);
  const step = ready.sort((a, b) => priority(b) - priority(a))[0];
  if (!step) return null;
  const edits: LayerFieldEdit[] = step.changes.map(({ layerId, field, before, after }) => ({
    layerId,
    field,
    value: undo ? before : after,
  }));
  return { stepId: step.id, priority: priority(step), edits };
}
