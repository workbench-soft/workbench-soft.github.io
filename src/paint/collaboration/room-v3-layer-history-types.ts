import type { DocumentV3Snapshot } from './document-v3-read';
import { layerItemKey, type LayerField } from './document-v3-layer-items';
import type { LayerValue } from './document-v3-layer-transition';

/** `from` and `to` name the field state around the step. They stay the same when Undo and Redo write it again. */
export type LayerHistoryChange = {
  layerId: string;
  field: LayerField;
  before: LayerValue;
  after: LayerValue;
  from: string;
  to: string;
};
export type LayerHistoryStep = { id: string; revision: number; changes: LayerHistoryChange[]; undoneAt?: number };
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
