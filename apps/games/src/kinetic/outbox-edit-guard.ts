import type { EditorState } from './state.ts';
import { capabilityNotice, editCapability, isDurableEdit } from './edit-capability.ts';
import { supportsVersionedEdits } from './revision-sync.ts';
import { runBlocked } from './run-control-state.ts';
import { updateFeedback } from './feedback-ui.ts';

export function admitDurableEdit(s: EditorState, value: object) {
  const capability = editCapability(value);
  const reason =
    isDurableEdit(value) && s.phase !== 'edit'
      ? 'Reset the simulation before changing the blueprint.'
      : runBlocked(s)
        ? 'Wait for the saved simulation action to finish before changing the workshop.'
        : capability &&
            (!s.member || !supportsVersionedEdits(s.revision) || !s.revision?.editCapabilities?.includes(capability))
          ? capabilityNotice(capability)
          : '';
  if (reason) updateFeedback('notice', reason);
  return !reason;
}
