import type { V3SessionStatus } from './room-v3-session-types';
import type { RoomV3State } from './room-v3-state';
import type { EditorStatusError, EditorStatusSnapshot } from './editor-status-types';

export function v3EditorStatus(status: V3SessionStatus, state: RoomV3State): Partial<EditorStatusSnapshot> {
  const error: EditorStatusError | null =
    status.error === null
      ? null
      : status.error === 'access'
        ? 'access'
        : status.error === 'storage'
          ? 'storage'
          : status.rejected
            ? 'rejected-draft'
            : status.error === 'network'
              ? 'connection'
              : status.error === 'conflict' || status.error === 'generation'
                ? 'conflict'
                : 'commit';
  return {
    projectName: state.name,
    role: state.member.role,
    connection: status.phase === 'ready' ? 'connected' : status.phase === 'connecting' ? 'connecting' : 'offline',
    providerSynced: status.phase === 'ready',
    localReady: true,
    pendingOperations: Number(status.pending),
    durable: status.phase === 'ready' && !status.pending && !status.busy && error === null,
    error,
  };
}
