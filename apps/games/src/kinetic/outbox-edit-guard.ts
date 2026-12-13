import type { EditorState } from './state.ts';
import { capabilityNotice, editCapability, isDurableEdit } from './edit-capability.ts';
import { supportsVersionedEdits } from './revision-sync.ts';
import { runBlocked } from './run-control-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { outboxNoticeCopy } from './outbox-notice-copy.ts';

export function admitDurableEdit(s: EditorState, value: object) {
  const capability = editCapability(value);
  const reason =
    isDurableEdit(value) && s.phase !== 'edit'
      ? outboxNoticeCopy().resetFirst
      : runBlocked(s)
        ? outboxNoticeCopy().waitRun
        : capability &&
            (!s.member || !supportsVersionedEdits(s.revision) || !s.revision?.editCapabilities?.includes(capability))
          ? capabilityNotice(capability)
          : '';
  if (reason) updateFeedback('notice', reason);
  return !reason;
}
