import type { PreparedRoom } from './room-project-types';
import type { EditorStatusSnapshot } from './editor-status-types';

export function recoveredRoomStatus(prepared: PreparedRoom): Partial<EditorStatusSnapshot> {
  const suffix = prepared.volatile
    ? ' (unsaved replacement)'
    : prepared.recovery === 'generation'
      ? ' (replacement draft)'
      : ' (recovered copy)';
  return {
    projectName: prepared.record.name.slice(0, 120 - suffix.length) + suffix,
    role: 'viewer',
    connection: 'offline',
    localReady: !prepared.volatile,
    pendingOperations: prepared.record.pending.length + (prepared.recovery === 'generation' ? 1 : 0),
    durable: false,
    error: prepared.volatile ? 'storage' : (prepared.record.rejected ?? 'connection'),
  };
}
