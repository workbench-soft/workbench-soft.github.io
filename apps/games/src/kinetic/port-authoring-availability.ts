import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';
import { selectionCount } from './selection-state.ts';
import type { PortContext } from './port-authoring-state.ts';
import { supportsVersionedEdits } from './revision-sync.ts';
import { canEditScene } from './scene-edit-guard.ts';
import { portReasonsCopy } from './port-reasons-copy.ts';

export type ConnectionState = PortContext &
  Pick<EditorState, 'connected' | 'running' | 'member'> &
  Partial<Pick<EditorState, 'revision' | 'localSend'>> & {
    selectedIds?: Set<string>;
    phase?: EditorState['phase'];
    scale?: number;
  };

export function portUnavailable(s: ConnectionState, status?: SaveStatus) {
  const copy = portReasonsCopy();
  if (!s.connected) return copy.reconnect;
  if (s.member?.role === 'viewer') return copy.viewer;
  if (s.running || (s.phase && s.phase !== 'edit')) return copy.reset;
  if (!canEditScene(s)) return copy.control;
  if (s.localSend && status !== 'local-saved') return status === 'local-saving' ? copy.localSaving : copy.localRecover;
  if (!s.localSend && s.member) {
    if (!supportsVersionedEdits(s.revision)) return copy.protocol;
    if (status === 'error') return copy.storageError;
    if (!status || status === 'loading') return copy.storageOpening;
  }
  if (status === 'saving' || status === 'waiting') return copy.pending;
  if (selectionCount(s) > 1) return copy.group;
  return '';
}
