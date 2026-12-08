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

type Admission = ReturnType<typeof admitRoomV3Command>;

function clearCorrectionRedo(history: CorrectionHistory) {
  for (const chain of history.chains) chain.steps.length = chain.cursor;
  history.chains = history.chains.filter((chain) => chain.steps.length);
  return history;
}

// Plan and advance against the same two stores in a single transaction.
// New edits clear redo across both domains, not just the edited target.
export function advanceCombinedHistory(
  raw: StoredV3Histories,
  admission: Admission,
  mode?: CorrectionHistoryMode,
  before?: RasterHistoryPatch,
): { correction?: CorrectionHistory; raster?: RasterHistory } {
  const { basis, draft } = admission.value;
  const { epoch, expectedRevision } = draft.commit;
  let raster = readRasterHistory(raw.raster, basis, draft.memberId);
  const correction = readCorrectionHistory(raw.correction, basis);
  if (correction.revision > expectedRevision || raster.revision > expectedRevision)
    throw new SharedRoomFailure('conflict');
  const direction = mode === 'undo' || mode === 'redo' ? mode : null;
  if (mode !== undefined && mode !== 'edit' && !direction) throw new SharedRoomFailure('operation');
  if (direction) {
    const plan = planCombinedHistory(raw, basis, draft.memberId, expectedRevision, direction);
    if (plan?.kind !== admission.kind) throw new SharedRoomFailure('conflict');
  }
  if (admission.kind === 'correction') {
    if (before !== undefined) throw new SharedRoomFailure('operation');
    if (!direction) {
      if (!rasterHistoryIsCurrent(raster, basis, draft.memberId))
        raster = emptyRasterHistory(epoch, expectedRevision, lastAuthorRaster(basis, draft.memberId));
      clearRasterRedo(raster);
    }
    return {
      correction: advanceCorrectionHistory(correction, admission.value, mode ?? 'edit', raster.floor),
      ...(raw.raster !== undefined || raster.last !== null ? { raster } : {}),
    };
  }
  if (mode === undefined) {
    // Old persisted v2 raster drafts lack inverse pixels. Admit the write
    // but start a safe history boundary instead of guessing an inverse.
    if (before !== undefined) throw new SharedRoomFailure('operation');
    return {
      correction: clearCorrectionRedo(correction),
      raster: emptyRasterHistory(epoch, expectedRevision + 1, admission.value.operation.id),
    };
  }
  return {
    ...(direction ? {} : { correction: clearCorrectionRedo(correction) }),
    raster: advanceRasterHistory(raw.raster, admission.value, mode, before),
  };
}
