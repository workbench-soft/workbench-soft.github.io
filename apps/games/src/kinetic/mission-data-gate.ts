import type { EditorState } from './state.ts';
import type { LocalDraft } from './local-draft-record.ts';
import { applyLocalDraft } from './local-editor-state.ts';
import { clearNotice, updateFeedback } from './feedback-ui.ts';
import { inspector } from './inspector.ts';
import { missionDataCopy } from './mission-data-copy.ts';
import { MISSION_DATA_EVENT, missionDataReady, untilMissionData } from './mission-data.ts';

let warned = false;
const failed = () => {
  warned = true;
  updateFeedback('notice', missionDataCopy().failed);
};

/** Waits for the mission data; once it arrives, the failure notice goes. */
export async function waitForMissions(wait = untilMissionData) {
  await wait(failed);
  if (warned) clearNotice(missionDataCopy().failed);
  warned = false;
}

const queues = new WeakMap<object, Promise<void>>();

/**
 * Runs room messages in their order. A message that shows a mission waits for the
 * mission data, and the messages after it wait behind it.
 */
export function inMissionOrder(owner: object, level: number | undefined, run: () => void, wait = waitForMissions) {
  const before = queues.get(owner);
  const needs = level !== undefined && level !== -1 && !missionDataReady();
  if (!before && !needs) return run();
  const next = (before ?? Promise.resolve())
    .then(() => (needs ? wait() : undefined))
    .then(run)
    .catch((error: unknown) => console.error('kinetic-room-message-failed', error));
  queues.set(owner, next);
  void next.then(() => {
    if (queues.get(owner) === next) queues.delete(owner);
  });
}

/** A local project on a mission opens once the mission data is there. */
export async function applyLocalDraftReady(s: EditorState, draft: LocalDraft) {
  if (draft.backup.level !== -1 && !missionDataReady()) await waitForMissions();
  applyLocalDraft(s, draft);
}

/** The free workshop starts without the data; mission lists refresh when it arrives. */
export function bindMissionDataRefresh(s: EditorState) {
  addEventListener(MISSION_DATA_EVENT, () => {
    inspector(s);
    s.invalidate();
  });
}
