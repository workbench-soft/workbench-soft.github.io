import type { admitRoomV3Command } from './room-v3-command-draft';
import { SharedRoomFailure } from './room-api';
import { advanceCorrectionHistory } from './room-v3-history-advance';
import { readCorrectionHistory } from './room-v3-history-read';
import type { CorrectionHistory, CorrectionHistoryMode } from './room-v3-history-types';
import { advanceRasterHistory, clearRasterRedo } from './room-v3-raster-history-advance';
import { emptyRasterHistory, readRasterHistory } from './room-v3-raster-history-read';
import { lastAuthorRaster, rasterHistoryIsCurrent } from './room-v3-raster-history-plan';
import { planCombinedHistory, type StoredV3Histories } from './room-v3-combined-history-plan';
import type { RasterHistory, RasterHistoryPatch } from './room-v3-raster-history-types';
import { advanceLayerHistory, clearLayerRedo } from './room-v3-layer-history-advance';
import { dropCoveredSteps, underAppliedResult } from './room-v3-history-covered';
import { readLayerHistory } from './room-v3-layer-history-read';
import type { LayerHistory } from './room-v3-layer-history-types';

type Admission = ReturnType<typeof admitRoomV3Command>;
export type NextV3Histories = { correction?: CorrectionHistory; raster?: RasterHistory; layers?: LayerHistory };

function clearCorrectionRedo(history: CorrectionHistory) {
  for (const chain of history.chains) chain.steps.length = chain.cursor;
  history.chains = history.chains.filter((chain) => chain.steps.length);
  return history;
}

export function advanceCombinedHistory(
  raw: StoredV3Histories,
  admission: Admission,
  mode?: CorrectionHistoryMode,
  before?: RasterHistoryPatch,
): NextV3Histories {
  const { basis, draft } = admission.value;
  const next = advanceHistories(raw, admission, mode, before);
  if (mode === 'undo' || mode === 'redo') return next;
  const raster = readRasterHistory(raw.raster, basis, draft.memberId);
  return dropCoveredSteps({ raster, layers: readLayerHistory(raw.layers, draft.commit.epoch) }, next);
}

// Plan and advance against the same stores in a single transaction.
// New edits clear redo across every domain, not just the edited target.
function advanceHistories(
  raw: StoredV3Histories,
  admission: Admission,
  mode?: CorrectionHistoryMode,
  before?: RasterHistoryPatch,
): NextV3Histories {
  const { basis, draft } = admission.value;
  const { epoch, expectedRevision } = draft.commit;
  let raster = readRasterHistory(raw.raster, basis, draft.memberId);
  const correction = readCorrectionHistory(raw.correction, basis);
  const layers = readLayerHistory(raw.layers, epoch);
  if ([correction, raster, layers].some((history) => history.revision > expectedRevision))
    throw new SharedRoomFailure('conflict');
  const direction = mode === 'undo' || mode === 'redo' ? mode : null;
  if (mode !== undefined && mode !== 'edit' && !direction) throw new SharedRoomFailure('operation');
  if (direction) {
    const plan = planCombinedHistory(raw, basis, draft.memberId, expectedRevision, direction);
    if (plan?.kind !== admission.kind) throw new SharedRoomFailure('conflict');
  }
  const clearedLayers = direction || raw.layers === undefined ? {} : { layers: clearLayerRedo(layers) };
  if (admission.kind === 'raster') {
    if (mode === undefined) {
      // Old persisted v2 raster drafts lack inverse pixels. Admit the write
      // but start a safe history boundary instead of guessing an inverse.
      if (before !== undefined) throw new SharedRoomFailure('operation');
      return {
        ...clearedLayers,
        correction: clearCorrectionRedo(correction),
        raster: emptyRasterHistory(epoch, expectedRevision + 1, admission.value.operation.id),
      };
    }
    return {
      ...clearedLayers,
      ...(direction ? {} : { correction: clearCorrectionRedo(correction) }),
      raster: advanceRasterHistory(raw.raster, admission.value, mode, before, underAppliedResult(layers)),
    };
  }
  if (before !== undefined) throw new SharedRoomFailure('operation');
  if (!direction) {
    if (!rasterHistoryIsCurrent(raster, basis, draft.memberId))
      raster = emptyRasterHistory(epoch, expectedRevision, lastAuthorRaster(basis, draft.memberId));
    clearRasterRedo(raster);
  }
  const nextRaster = raw.raster !== undefined || raster.last !== null ? { raster } : {};
  if (admission.kind === 'layer')
    return {
      ...nextRaster,
      ...(direction || raw.correction === undefined ? {} : { correction: clearCorrectionRedo(correction) }),
      layers: advanceLayerHistory(raw.layers, admission.value, mode ?? 'edit', raster.floor),
    };
  return {
    ...nextRaster,
    ...clearedLayers,
    correction: advanceCorrectionHistory(correction, admission.value, mode ?? 'edit', raster.floor),
  };
}
