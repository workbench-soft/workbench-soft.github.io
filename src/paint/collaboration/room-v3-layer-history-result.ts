import type { DocumentV2Operation, DocumentV2Result } from './document-v2-types';
import type { DocumentV3Snapshot } from './document-v3-read';
import { acceptsV3Result } from './document-v3-layer-result';
import type { LayerHistory, LayerHistoryStep } from './room-v3-layer-history-types';
import { objectBefore } from './room-v3-result-inverse';

export const layerPixelKey = (layerId: string) => layerId + '/result';

/** Names the result state of a layer. Undo and Redo bring an earlier name back. */
export function layerPixelToken(history: LayerHistory, operations: readonly DocumentV2Operation[], layerId: string) {
  const item = operations.findLast((op) => op.kind === 'result' && op.layerId === layerId)?.id ?? '';
  const key = layerPixelKey(layerId);
  return history.heads.find((head) => head.key === key && head.item === item)?.token ?? item;
}

/** A peer operation after the result, even on other pixels, ends the step. Its rectangle covers the layer. */
export function layerResultReady(
  history: LayerHistory,
  { raster }: DocumentV3Snapshot,
  memberId: string,
  { id, result }: LayerHistoryStep,
  undo: boolean,
) {
  if (!result) return true;
  const { layerId, from } = result;
  const index = raster.operations.findIndex((op) => op.id === id);
  return (
    index >= 0 &&
    acceptsV3Result(raster.layers.find((layer) => layer.id === layerId)) &&
    layerPixelToken(history, raster.operations, layerId) === (undo ? id : from) &&
    !raster.operations.slice(index + 1).some((op) => op.layerId === layerId && op.author !== memberId)
  );
}

/** The appended operation has to be the exact inverse of the planned step. */
export function isLayerResultInverse(
  snapshot: DocumentV3Snapshot,
  step: LayerHistoryStep,
  written: DocumentV2Result | undefined,
  undo: boolean,
) {
  if (!step.result || !written) return !step.result && !written;
  const { operations } = snapshot.raster;
  const index = operations.findIndex((op) => op.id === step.id);
  const original = operations[index];
  if (original?.kind !== 'result') return false;
  const { layerId, rect } = original;
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (written.layerId !== layerId || !same(written.rect, rect)) return false;
  if (undo) return written.mask === null && same(written.object, objectBefore(snapshot, layerId, index));
  return same([written.asset, written.mask, written.object], [original.asset, original.mask, original.object]);
}
