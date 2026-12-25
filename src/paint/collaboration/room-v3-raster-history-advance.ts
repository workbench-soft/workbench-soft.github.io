import type { admitRoomV3RasterDraft } from './room-v3-raster-draft';
import { SharedRoomFailure } from './room-api';
import type { CorrectionHistoryMode } from './room-v3-history-types';
import { emptyRasterHistory, readRasterHistory } from './room-v3-raster-history-read';
import {
  editableRasterChain,
  lastAuthorRaster,
  planRasterHistory,
  rasterHistoryIsCurrent,
} from './room-v3-raster-history-plan';
import { liveRasterHistory } from './room-v3-raster-history-live';
import { sameRasterPatch, sameRasterPatchShape } from './room-v3-raster-history-patch';
import {
  maxRasterHistoryBytes,
  maxRasterHistorySteps,
  rasterHistoryBytes,
  type RasterHistory,
  type RasterHistoryPatch,
} from './room-v3-raster-history-types';

type Admission = ReturnType<typeof admitRoomV3RasterDraft>;

export function clearRasterRedo(history: RasterHistory) {
  for (const chain of history.chains) chain.steps.length = chain.cursor;
  history.chains = history.chains.filter((chain) => chain.steps.length);
}

function trim(history: RasterHistory) {
  const count = () => history.chains.reduce((sum, chain) => sum + chain.steps.length, 0);
  const bytes = () =>
    history.chains.reduce(
      (sum, chain) => sum + chain.steps.reduce((total, step) => total + rasterHistoryBytes(step.before), 0),
      0,
    );
  while (count() > maxRasterHistorySteps || bytes() > maxRasterHistoryBytes) {
    const oldest = history.chains.reduce((a, b) => (a.steps[0]!.revision < b.steps[0]!.revision ? a : b));
    if (oldest.cursor > 0) {
      oldest.steps.shift();
      oldest.cursor--;
    } else oldest.steps.length = 0;
    history.chains = history.chains.filter((chain) => chain.steps.length);
  }
}

export function advanceRasterHistory(
  raw: unknown,
  admission: Admission,
  mode: CorrectionHistoryMode,
  before?: RasterHistoryPatch,
  covered?: (layerId: string, revision: number) => boolean,
) {
  const { basis, draft, operation } = admission;
  const { epoch, expectedRevision } = draft.commit;
  const revision = expectedRevision + 1;
  let history = readRasterHistory(raw, basis, draft.memberId);
  if (history.revision > expectedRevision) throw new SharedRoomFailure('conflict');
  if (!rasterHistoryIsCurrent(history, basis, draft.memberId)) {
    if (mode !== 'edit') throw new SharedRoomFailure('conflict');
    history = emptyRasterHistory(epoch, expectedRevision, lastAuthorRaster(basis, draft.memberId));
  }
  history = liveRasterHistory(history, basis, draft.memberId);
  let chain = history.chains.find((value) => value.layerId === operation.layerId);
  if (mode === 'edit') {
    if (!before || !sameRasterPatchShape(before, operation.patch) || sameRasterPatch(before, operation.patch))
      throw new SharedRoomFailure('operation');
    clearRasterRedo(history);
    if (!chain?.steps.length || !editableRasterChain(chain, basis)) {
      history.chains = history.chains.filter((value) => value.layerId !== operation.layerId);
      chain = { layerId: operation.layerId, head: operation.id, cursor: 0, steps: [] };
      history.chains.push(chain);
    }
    chain.steps.push({ id: operation.id, revision, before: structuredClone(before) });
    chain.cursor++;
  } else {
    if (mode !== 'undo' && mode !== 'redo') throw new SharedRoomFailure('operation');
    const plan = planRasterHistory(history, basis, draft.memberId, mode, covered);
    if (
      before ||
      !chain ||
      !plan ||
      plan.layerId !== operation.layerId ||
      !sameRasterPatch(plan.patch, operation.patch)
    )
      throw new SharedRoomFailure('conflict');
    if (mode === 'undo') chain.steps[--chain.cursor]!.undoneAt = revision;
    else delete chain.steps[chain.cursor++]!.undoneAt;
  }
  chain.head = operation.id;
  history.last = operation.id;
  history.revision = revision;
  trim(history);
  return readRasterHistory(
    history,
    { ...basis, raster: { ...basis.raster, operations: [...basis.raster.operations, operation] } },
    draft.memberId,
  );
}
