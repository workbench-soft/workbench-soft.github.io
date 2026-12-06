import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';
import { selectionCount } from './selection-state.ts';
import type { PortContext } from './port-authoring-state.ts';
import { supportsVersionedEdits } from './revision-sync.ts';
import { canEditScene } from './scene-edit-guard.ts';

export type ConnectionState = PortContext &
  Pick<EditorState, 'connected' | 'running' | 'member'> &
  Partial<Pick<EditorState, 'revision' | 'localSend'>> & {
    selectedIds?: Set<string>;
    phase?: EditorState['phase'];
    scale?: number;
  };

export function portUnavailable(s: ConnectionState, status?: SaveStatus) {
  if (!s.connected) return 'Reconnect before changing connections.';
  if (s.member?.role === 'viewer') return 'View-only participants can inspect ports but cannot change connections.';
  if (s.running || (s.phase && s.phase !== 'edit')) return 'Reset the simulation before changing connections.';
  if (!canEditScene(s)) return 'Resolve the pending simulation control before changing connections.';
  if (s.localSend && status !== 'local-saved')
    return status === 'local-saving'
      ? 'Wait for the local project to finish saving.'
      : 'Recover or reopen the local project before changing connections.';
  if (!s.localSend && s.member) {
    if (!supportsVersionedEdits(s.revision))
      return 'Room edit protocol is unavailable. Reconnect before changing connections.';
    if (status === 'error') return 'Local edit storage is unavailable. Reload before changing connections.';
    if (!status || status === 'loading') return 'Opening local edit storage before changing connections.';
  }
  if (status === 'saving' || status === 'waiting') return 'Wait for the pending edit before changing connections.';
  if (selectionCount(s) > 1) return 'Select one part to choose its ports and connections.';
  return '';
}
