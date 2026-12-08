import { SharedRoomFailure } from './room-api';
import { correctionKeyTarget } from './document-v3-correction-schema';
import type { DocumentV3Snapshot } from './document-v3-read';
import { sameCorrectionStack, type CorrectionHistory } from './room-v3-history-types';

export function planCorrectionHistory(
  history: CorrectionHistory,
  snapshot: DocumentV3Snapshot,
  memberId: string,
  direction: 'undo' | 'redo',
  floor = 0,
) {
  if (history.epoch !== snapshot.raster.epoch) return null;
  let selected: { chain: CorrectionHistory['chains'][number]; index: number; priority: number } | undefined;
  for (const chain of history.chains) {
    const current = snapshot.entries.get(chain.key);
    if (!current || current.author !== memberId || current.id !== chain.head) continue;
    const target = correctionKeyTarget(chain.key);
    if (target.kind === 'layer') {
      const layer = snapshot.raster.layers.find((item) => item.id === target.layerId);
      if (!layer || layer.deleted || layer.locked || !layer.visible) continue;
    }
    const index = direction === 'undo' ? chain.cursor - 1 : chain.cursor;
    const step = chain.steps[index];
    if (
      !step ||
      step.revision <= floor ||
      !sameCorrectionStack(current.stack, direction === 'undo' ? step.after : step.before)
    )
      continue;
    const priority = direction === 'undo' ? step.revision : step.undoneAt;
    if (priority === undefined) continue;
    if (!selected || priority > selected.priority) selected = { chain, index, priority };
  }
  if (!selected) return null;
  const { chain, index } = selected;
  const step = chain.steps[index]!;
  return {
    key: chain.key,
    target: correctionKeyTarget(chain.key),
    head: chain.head,
    stepId: step.id,
    priority: selected.priority,
    stack: structuredClone(direction === 'undo' ? step.before : step.after),
  };
}

export function requireHistoryPlan(
  history: CorrectionHistory,
  snapshot: DocumentV3Snapshot,
  memberId: string,
  direction: 'undo' | 'redo',
  key: string,
  stack: Parameters<typeof sameCorrectionStack>[0],
  floor = 0,
) {
  const plan = planCorrectionHistory(history, snapshot, memberId, direction, floor);
  if (!plan || plan.key !== key || !sameCorrectionStack(plan.stack, stack)) throw new SharedRoomFailure('conflict');
  return plan;
}
