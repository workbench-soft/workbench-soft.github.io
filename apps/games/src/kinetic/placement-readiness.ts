import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';
import { supportsVersionedEdits } from './revision-sync.ts';
import { canEditScene } from './scene-edit-guard.ts';
import { placementTextCopy } from './placement-text-copy.ts';

type PlacementAccess = Pick<EditorState, 'connected' | 'running' | 'member'> &
  Partial<Pick<EditorState, 'phase' | 'localSend' | 'revision'>>;

export function placementEditReason(s: PlacementAccess, status?: SaveStatus): string {
  const copy = placementTextCopy();
  if (!s.connected) return s.localSend ? copy.reopenLocal : copy.reconnect;
  if (s.running || s.phase !== 'edit') return copy.reset;
  if (s.member?.role === 'viewer') return copy.viewer;
  // A save also holds back the scene for a moment. That needs no recovery, so say only one reason.
  if (s.localSend && status === 'local-saving') return copy.localSaving;
  if (!canEditScene(s)) return copy.control;
  if (s.localSend) return status === 'local-saved' || status === 'local-conflict-saved' ? '' : copy.localRecover;
  if (!s.member?.participantId) return copy.membership;
  if (!supportsVersionedEdits(s.revision)) return copy.protocol;
  if (status === 'error') return copy.storageError;
  if (!status || status === 'loading') return copy.storageOpening;
  if (!['saved', 'conflict', 'rejected'].includes(status)) return copy.pending;
  return '';
}
