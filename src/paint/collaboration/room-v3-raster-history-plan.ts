import type { DocumentV3Snapshot } from './document-v3-read';
import { isV3PlainRaster } from './document-v3-raster-append';
import type { RasterHistory, RasterHistoryChain } from './room-v3-raster-history-types';

export function lastAuthorRaster(snapshot: DocumentV3Snapshot, memberId: string) {
  return snapshot.raster.operations.findLast((op) => op.author === memberId && op.kind === 'patch')?.id ?? null;
}

export function rasterHistoryIsCurrent(history: RasterHistory, snapshot: DocumentV3Snapshot, memberId: string) {
  return history.epoch === snapshot.raster.epoch && history.last === lastAuthorRaster(snapshot, memberId);
}

export function currentRasterChain(chain: RasterHistoryChain, snapshot: DocumentV3Snapshot, memberId: string) {
  const layer = snapshot.raster.layers.find((item) => item.id === chain.layerId);
  const head = snapshot.raster.operations.findLast((op) => op.layerId === chain.layerId);
  return (
    !!layer &&
    !layer.deleted &&
    !layer.locked &&
    layer.visible &&
    isV3PlainRaster(snapshot.raster.objects.get(chain.layerId)) &&
    head?.kind === 'patch' &&
    head.id === chain.head &&
    head.author === memberId
  );
}

// Conservative per-layer ownership. Even a same-value peer write breaks
// the chain; independent layers remain eligible for author-local history.
export function planRasterHistory(
  history: RasterHistory,
  snapshot: DocumentV3Snapshot,
  memberId: string,
  direction: 'undo' | 'redo',
) {
  if (!rasterHistoryIsCurrent(history, snapshot, memberId)) return null;
  let best:
    | {
        layerId: string;
        stepId: string;
        priority: number;
        patch: RasterHistoryChain['steps'][number]['before'];
        expected: RasterHistoryChain['steps'][number]['before'];
      }
    | undefined;
  for (const chain of history.chains) {
    if (!currentRasterChain(chain, snapshot, memberId)) continue;
    const step = chain.steps[direction === 'undo' ? chain.cursor - 1 : chain.cursor];
    if (!step) continue;
    const priority = direction === 'undo' ? step.revision : step.undoneAt;
    if (priority === undefined || (best && best.priority >= priority)) continue;
    const original = snapshot.raster.operations.find((op) => op.id === step.id);
    if (original?.kind !== 'patch' || original.author !== memberId || original.layerId !== chain.layerId) continue;
    best = {
      layerId: chain.layerId,
      stepId: step.id,
      priority,
      patch: direction === 'undo' ? step.before : original.patch,
      expected: direction === 'undo' ? original.patch : step.before,
    };
  }
  return best ?? null;
}
