import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';
import { supportsVersionedEdits } from './revision-sync.ts';
import { canEditScene } from './scene-edit-guard.ts';

type PlacementAccess = Pick<EditorState, 'connected' | 'running' | 'member'> &
  Partial<Pick<EditorState, 'phase' | 'localSend' | 'revision'>>;

export function placementEditReason(s: PlacementAccess, status?: SaveStatus): string {
  if (!s.connected)
    return s.localSend ? 'Reopen the local project before placing a part.' : 'Reconnect before placing a part.';
  if (s.running || s.phase !== 'edit') return 'Reset the simulation before placing a part.';
  if (s.member?.role === 'viewer') return 'View-only members cannot place parts.';
  if (!canEditScene(s)) return 'Finish or recover the pending simulation action before placing a part.';
  if (s.localSend) {
    if (status === 'local-saved' || status === 'local-conflict-saved') return '';
    return status === 'local-saving'
      ? 'Wait for the local project to finish saving.'
      : 'Recover or reopen the local project before placing a part.';
  }
  if (!s.member?.participantId) return 'Room membership is required to place a part.';
  if (!supportsVersionedEdits(s.revision)) return 'Room editing is unavailable. Reconnect to check support.';
  if (status === 'error') return 'Local edit storage is unavailable. Reload before placing a part.';
  if (!status || status === 'loading') return 'Opening local edit storage before placing a part.';
  if (!['saved', 'conflict', 'rejected'].includes(status)) return 'Wait for the pending edit to be confirmed.';
  return '';
}
