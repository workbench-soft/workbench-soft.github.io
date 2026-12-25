import { SharedRoomFailure } from './room-api';
import type { admitRoomV3LayerDraft } from './room-v3-layer-draft';
import type { CorrectionHistoryMode } from './room-v3-history-types';
import { planLayerHistory } from './room-v3-layer-history-plan';
import { readLayerHistory } from './room-v3-layer-history-read';
import { layerFieldToken, layerPeerWork, maxLayerHistorySteps, type LayerHistory } from './room-v3-layer-history-types';
import { isLayerResultInverse, layerPixelKey, layerPixelToken } from './room-v3-layer-history-result';
import { layerItemKey } from './document-v3-layer-items';

type Admission = ReturnType<typeof admitRoomV3LayerDraft>;

export function clearLayerRedo(history: LayerHistory) {
  history.steps = history.steps.filter((step) => step.undoneAt === undefined);
  return history;
}

function prune(history: LayerHistory) {
  history.steps = history.steps.slice(-maxLayerHistorySteps);
  const used = new Set(
    history.steps.flatMap(({ id, changes, result }) => [
      ...changes.flatMap(({ from, to }) => [from, to]),
      ...(result ? [id, result.from] : []),
    ]),
  );
  history.heads = history.heads.filter((head) => used.has(head.token));
}

export function advanceLayerHistory(raw: unknown, admission: Admission, mode: CorrectionHistoryMode, floor = 0) {
  const { basis, draft, changes, result } = admission;
  const { operations } = basis.raster;
  const history = readLayerHistory(raw, draft.commit.epoch);
  if (history.revision > draft.commit.expectedRevision) throw new SharedRoomFailure('conflict');
  const revision = draft.commit.expectedRevision + 1;
  if (mode === 'edit') {
    clearLayerRedo(history);
    history.steps.push({
      id: draft.commit.id,
      revision,
      changes: changes.map(({ layerId, field, before, after, newItem }) => ({
        layerId,
        field,
        before,
        after,
        from: layerFieldToken(history, basis.items, layerId, field),
        to: newItem,
        ...(field === 'deleted' ? { peer: layerPeerWork(basis, layerId, draft.memberId) } : {}),
      })),
      ...(result
        ? { result: { layerId: result.layerId, from: layerPixelToken(history, operations, result.layerId) } }
        : {}),
    });
  } else {
    const plan = planLayerHistory(history, basis, draft.memberId, mode, floor);
    const step = history.steps.find((item) => item.id === plan?.stepId);
    if (
      !plan ||
      !step ||
      plan.edits.length !== changes.length ||
      !isLayerResultInverse(basis, step, result, mode === 'undo')
    )
      throw new SharedRoomFailure('conflict');
    const setHead = (key: string, item: string, token: string) => {
      history.heads = history.heads.filter((head) => head.key !== key);
      history.heads.push({ key, item, token });
    };
    for (const change of step.changes) {
      const written = changes.find((item) => item.layerId === change.layerId && item.field === change.field);
      if (!written || written.after !== (mode === 'undo' ? change.before : change.after))
        throw new SharedRoomFailure('conflict');
      const key = layerItemKey(change.layerId, change.field);
      setHead(key, written.newItem, mode === 'undo' ? change.from : change.to);
    }
    if (result && step.result)
      setHead(layerPixelKey(result.layerId), result.id, mode === 'undo' ? step.result.from : step.id);
    if (mode === 'undo') step.undoneAt = revision;
    else delete step.undoneAt;
  }
  history.revision = revision;
  prune(history);
  return readLayerHistory(history, history.epoch);
}
