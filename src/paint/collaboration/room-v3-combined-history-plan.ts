import type { DocumentV3Snapshot } from './document-v3-read';
import { readCorrectionHistory } from './room-v3-history-read';
import { planCorrectionHistory } from './room-v3-history-plan';
import { readRasterHistory } from './room-v3-raster-history-read';
import { planRasterHistory, rasterHistoryIsCurrent } from './room-v3-raster-history-plan';

export type StoredV3Histories = { correction: unknown; raster: unknown };

export function planCombinedHistory(
  raw: StoredV3Histories,
  snapshot: DocumentV3Snapshot,
  memberId: string,
  revision: number,
  direction: 'undo' | 'redo',
) {
  const correction = readCorrectionHistory(raw.correction, snapshot);
  const raster = readRasterHistory(raw.raster, snapshot, memberId);
  if (
    correction.revision > revision ||
    raster.revision > revision ||
    !rasterHistoryIsCurrent(raster, snapshot, memberId)
  )
    return null;
  const a = planCorrectionHistory(correction, snapshot, memberId, direction, raster.floor);
  const b = planRasterHistory(raster, snapshot, memberId, direction);
  if (a && (!b || a.priority > b.priority)) return { kind: 'correction' as const, plan: a, floor: raster.floor };
  if (b) return { kind: 'raster' as const, plan: b };
  return null;
}
