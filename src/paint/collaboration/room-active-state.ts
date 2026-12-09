import { sharedRoomErrorCode } from './shared-room-errors';
import type { ActiveRoom } from './room-active';
import type { SharedRoomState } from './shared-room-types';

export const localRoomState = (): Partial<SharedRoomState> => ({
  mode: 'local',
  role: undefined,
  projectName: undefined,
  canReconnect: false,
  documentVersion: undefined,
  epoch: undefined,
  canCheckpoint: false,
  canReplaceGeneration: false,
  canReadGenerations: false,
  canOpenGeneration: false,
});
export function activeRoomState(active: ActiveRoom): Partial<SharedRoomState> {
  const snapshot = active.session?.statusSource.getSnapshot();
  let role: 'owner' | 'editor' | 'viewer' = 'viewer';
  let authorized = false;
  try {
    if (active.session) {
      role = active.session.role();
      authorized = true;
    }
  } catch {
    /* Recovery stays read-only. */
  }
  // Session status is a tiny immutable snapshot; do not clone its document/outbox per stroke.
  const record = active.prepared.record;
  const ready = Boolean(snapshot?.durable && snapshot.localReady && active.session?.checkpoint());
  const error = snapshot?.error;
  return {
    mode: 'shared',
    role,
    projectName: snapshot?.projectName ?? record.name,
    error: active.prepared.volatile
      ? 'storage'
      : record.latestEpoch || error === 'conflict'
        ? 'generation'
        : error
          ? sharedRoomErrorCode(error === 'connection' ? 'network' : error)
          : null,
    canReconnect: Boolean(active.session?.canReconnect() && snapshot?.connection !== 'connected'),
    documentVersion: record.documentVersion ?? 1,
    epoch: active.epoch ?? record.epoch,
    canCheckpoint: ready && role === 'owner' && record.documentVersion === 2,
    canReplaceGeneration: ready && role !== 'viewer' && record.documentVersion === 2,
    canReadGenerations: authorized && record.documentVersion === 2,
  };
}
