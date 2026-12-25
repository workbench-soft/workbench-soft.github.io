import type { DocumentV3Snapshot } from './document-v3-read';
import { layerItemKey, type LayerField } from './document-v3-layer-items';
import type { LayerValue } from './document-v3-layer-fields';

/** `from` and `to` name the field state around the step. They stay the same when Undo and Redo write it again. */
export type LayerHistoryChange = {
  layerId: string;
  field: LayerField;
  before: LayerValue;
  after: LayerValue;
  from: string;
  to: string;
  /** Newest work of a peer on a layer that the step adds or deletes. */
  peer?: string;
};
export type LayerHistoryStep = {
  id: string;
  revision: number;
  changes: LayerHistoryChange[];
  /** The step ID is also the ID of its result operation. `from` names the result state before it. */
  result?: { layerId: string; from: string };
  undoneAt?: number;
};
/** Says which earlier field state an Undo or a Redo brought back. */
export type LayerHistoryHead = { key: string; item: string; token: string };
export type LayerHistory = {
  version: 1;
  epoch: number;
  revision: number;
  heads: LayerHistoryHead[];
  steps: LayerHistoryStep[];
};
export const maxLayerHistorySteps = 32;
export const emptyLayerHistory = (epoch: number): LayerHistory => ({
  version: 1,
  epoch,
  revision: 0,
  heads: [],
  steps: [],
});

/** Undo of an added layer, or Redo of a deletion, can't take newer work of a peer with it. */
export function layerPeerWork(snapshot: DocumentV3Snapshot, layerId: string, memberId: string) {
  const operation = snapshot.raster.operations.findLast((op) => op.layerId === layerId && op.author !== memberId);
  const correction = snapshot.entries.get('layer:' + layerId);
  return [operation?.id, correction && correction.author !== memberId ? correction.id : ''].join('/');
}

export function layerFieldToken(
  history: LayerHistory,
  items: DocumentV3Snapshot['items'],
  layerId: string,
  field: LayerField,
) {
  const key = layerItemKey(layerId, field);
  const item = items.get(key) ?? '';
  return history.heads.find((head) => head.key === key && head.item === item)?.token ?? item;
}
