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
  if (!canEditScene(s)) return copy.control;
  if (s.localSend) {
    if (status === 'local-saved' || status === 'local-conflict-saved') return '';
    return status === 'local-saving' ? copy.localSaving : copy.localRecover;
  }
  if (!s.member?.participantId) return copy.membership;
  if (!supportsVersionedEdits(s.revision)) return copy.protocol;
  if (status === 'error') return copy.storageError;
  if (!status || status === 'loading') return copy.storageOpening;
  if (!['saved', 'conflict', 'rejected'].includes(status)) return copy.pending;
  return '';
}
