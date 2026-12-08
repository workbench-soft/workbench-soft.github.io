import { SharedRoomFailure } from './room-api';
import type { admitRoomV3Draft } from './room-v3-draft';
import { readCorrectionHistory } from './room-v3-history-read';
import { requireHistoryPlan } from './room-v3-history-plan';
import {
  maxCorrectionHistoryBytes,
  maxCorrectionHistorySteps,
  sameCorrectionStack,
  type CorrectionHistory,
  type CorrectionHistoryMode,
} from './room-v3-history-types';

type Admission = ReturnType<typeof admitRoomV3Draft>;

function trim(history: CorrectionHistory) {
  const count = () => history.chains.reduce((sum, chain) => sum + chain.steps.length, 0);
  while (count() > maxCorrectionHistorySteps || JSON.stringify(history).length > maxCorrectionHistoryBytes) {
    // Preserve only contiguous chains. Evict their oldest edge, never an
    // intermediate inverse whose removal would bridge another author's edit.
    const oldest = history.chains.reduce((a, b) => (a.steps[0]!.revision < b.steps[0]!.revision ? a : b));
    if (oldest.cursor > 0) {
      oldest.steps.shift();
      oldest.cursor--;
    } else {
      oldest.steps.length = 0;
    }
    history.chains = history.chains.filter((chain) => chain.steps.length);
  }
}

export function advanceCorrectionHistory(raw: unknown, admission: Admission, mode: CorrectionHistoryMode, floor = 0) {
  const { basis, draft, edit } = admission;
  const history = readCorrectionHistory(raw, basis);
  if (history.revision > draft.commit.expectedRevision) throw new SharedRoomFailure('conflict');
  const revision = draft.commit.expectedRevision + 1;
  const previous = basis.entries.get(edit.key);
  let chain = history.chains.find((value) => value.key === edit.key);
  if (mode === 'edit') {
    // A new normal edit clears redo globally. Do not connect a new edit
    // to an old local chain if a peer replaced that target in between.
    for (const value of history.chains) value.steps.length = value.cursor;
    history.chains = history.chains.filter((value) => value.steps.length);
    if (
      !chain?.steps.length ||
      previous?.id !== chain.head ||
      previous.author !== draft.memberId ||
      !sameCorrectionStack(chain.steps[chain.cursor - 1]!.after, edit.previous)
    ) {
      history.chains = history.chains.filter((value) => value.key !== edit.key);
      chain = { key: edit.key, head: edit.entry.id, cursor: 0, steps: [] };
      history.chains.push(chain);
    }
    chain.steps.push({ id: edit.entry.id, revision, before: edit.previous, after: edit.stack });
    chain.cursor++;
  } else {
    if (mode !== 'undo' && mode !== 'redo') throw new SharedRoomFailure('operation');
    requireHistoryPlan(history, basis, draft.memberId, mode, edit.key, edit.stack, floor);
    if (!chain) throw new SharedRoomFailure('conflict');
    if (mode === 'undo') chain.steps[--chain.cursor]!.undoneAt = revision;
    else delete chain.steps[chain.cursor++]!.undoneAt;
  }
  chain.head = edit.entry.id;
  history.revision = revision;
  trim(history);
  return readCorrectionHistory(history, basis);
}
