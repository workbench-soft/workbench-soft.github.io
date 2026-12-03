import type { EditorState } from './state.ts';
import type { RejectedEdit } from './rejected-edit.ts';
import { previewRetry } from './rejected-retry.ts';
import { getLevel } from '../shared/machine-levels.ts';

export function retryRejected(s: EditorState, draft: RejectedEdit): string {
  if (!s.connected || s.running || !s.member || s.member.role === 'viewer') return 'Editing is unavailable.';
  if (draft.entry.room !== s.room || draft.entry.participantId !== s.member.participantId) {
    return 'Draft identity does not match the current room.';
  }
  const preview = previewRetry(draft, s.design, s.level);
  if ('reason' in preview) return preview.reason;
  const mission = getLevel(s.level)?.title ?? 'Free workshop';
  if (!confirm(preview.label + ' in ' + mission + '? This sends a new edit to everyone in the room.')) {
    return 'Retry cancelled.';
  }
  return s.send(preview.edit)
    ? 'Retry queued. Check the save status for confirmation. Original draft retained.'
    : 'Retry not queued. Check the save status and try again.';
}
