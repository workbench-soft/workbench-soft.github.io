import type { DocumentV3Snapshot } from './document-v3-read';
import { readCorrectionHistory } from './room-v3-history-read';
import { planCorrectionHistory } from './room-v3-history-plan';
import { readRasterHistory } from './room-v3-raster-history-read';
import { planRasterHistory, rasterHistoryIsCurrent } from './room-v3-raster-history-plan';

import { underAppliedResult } from './room-v3-history-covered';
import { readLayerHistory } from './room-v3-layer-history-read';
import { planLayerHistory } from './room-v3-layer-history-plan';

export type StoredV3Histories = { correction: unknown; raster: unknown; layers?: unknown };

export function planCombinedHistory(
  raw: StoredV3Histories,
  snapshot: DocumentV3Snapshot,
  memberId: string,
  revision: number,
  direction: 'undo' | 'redo',
) {
  const correction = readCorrectionHistory(raw.correction, snapshot);
  const raster = readRasterHistory(raw.raster, snapshot, memberId);
  const layers = readLayerHistory(raw.layers, snapshot.raster.epoch);
  if (
    correction.revision > revision ||
    layers.revision > revision ||
    raster.revision > revision ||
    !rasterHistoryIsCurrent(raster, snapshot, memberId)
  )
    return null;
  const a = planCorrectionHistory(correction, snapshot, memberId, direction, raster.floor);
  const b = planRasterHistory(raster, snapshot, memberId, direction, underAppliedResult(layers));
  const c = planLayerHistory(layers, snapshot, memberId, direction, raster.floor);
  const newest = Math.max(a?.priority ?? 0, b?.priority ?? 0, c?.priority ?? 0);
  if (c?.priority === newest) return { kind: 'layer' as const, plan: c };
  if (a?.priority === newest) return { kind: 'correction' as const, plan: a, floor: raster.floor };
  if (b) return { kind: 'raster' as const, plan: b };
  return null;
}
