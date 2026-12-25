import type { DocumentV3Snapshot } from './document-v3-read';
import { canEditLayerField, type LayerFieldEdit } from './document-v3-layer-fields';
import { layerResultReady } from './room-v3-layer-history-result';
import {
  layerFieldToken,
  layerPeerWork,
  type LayerHistory,
  type LayerHistoryChange,
} from './room-v3-layer-history-types';

// A step is ready only while each field still holds the state the step left.
// A peer write of any one of them, even with the same value, refuses the step.
export function planLayerHistory(
  history: LayerHistory,
  snapshot: DocumentV3Snapshot,
  memberId: string,
  direction: 'undo' | 'redo',
  floor = 0,
) {
  if (history.epoch !== snapshot.raster.epoch) return null;
  const layers = new Map(snapshot.raster.layers.map((layer) => [layer.id, layer]));
  const undo = direction === 'undo';
  const target = ({ before, after }: LayerHistoryChange) => (undo ? before : after);
  const editable = (change: LayerHistoryChange) => {
    const { layerId, field, from, to } = change;
    const layer = layers.get(layerId);
    if (!layer || !canEditLayerField(layer, field)) return false;
    if (layerFieldToken(history, snapshot.items, layerId, field) !== (undo ? to : from)) return false;
    return field !== 'deleted' || !target(change) || layerPeerWork(snapshot, layerId, memberId) === change.peer;
  };
  const keepsLayer = (changes: readonly LayerHistoryChange[]) => {
    const live = new Set(snapshot.raster.layers.filter((layer) => !layer.deleted).map((layer) => layer.id));
    for (const change of changes) {
      if (change.field !== 'deleted') continue;
      if (target(change)) live.delete(change.layerId);
      else live.add(change.layerId);
    }
    return live.size > 0;
  };
  const ready = history.steps.filter(
    (step) =>
      (step.undoneAt === undefined) === undo &&
      step.revision > floor &&
      step.changes.every(editable) &&
      layerResultReady(history, snapshot, memberId, step, undo) &&
      keepsLayer(step.changes),
  );
  const priority = (step: (typeof ready)[number]) => (undo ? step.revision : step.undoneAt!);
  const step = ready.sort((a, b) => priority(b) - priority(a))[0];
  if (!step) return null;
  const edits: LayerFieldEdit[] = step.changes.map((change) => ({
    layerId: change.layerId,
    field: change.field,
    value: target(change),
  }));
  return { stepId: step.id, priority: priority(step), edits, result: !!step.result };
}
