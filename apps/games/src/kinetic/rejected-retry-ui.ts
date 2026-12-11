import type { EditorState } from './state.ts';
import type { RejectedEdit } from './rejected-edit.ts';
import { previewRetry } from './rejected-retry.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { fill } from './i18n/define.ts';
import { libraryEntryCopy } from './library-entry-copy.ts';
import { editNoticeCopy } from './edit-notice-copy.ts';

export function retryRejected(s: EditorState, draft: RejectedEdit): string {
  const copy = editNoticeCopy();
  if (!s.connected || s.running || !s.member || s.member.role === 'viewer') return copy.editingUnavailable;
  if (draft.entry.room !== s.room || draft.entry.participantId !== s.member.participantId) {
    return copy.identity;
  }
  const preview = previewRetry(draft, s.design, s.level);
  if ('reason' in preview) return preview.reason;
  const mission = getLevel(s.level)?.title ?? libraryEntryCopy().sandbox;
  if (!confirm(fill(copy.confirm, { label: preview.label, mission }))) {
    return copy.retryCancelled;
  }
  return s.send(preview.edit) ? copy.retryQueued : copy.retryNotQueued;
}
