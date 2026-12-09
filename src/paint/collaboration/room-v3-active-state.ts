import type { ActiveV3Room } from './room-v3-coordinator-open';
import type { SharedRoomState } from './shared-room-types';
import { localRoomState } from './room-active-state';

export function activeV3State(active: ActiveV3Room | null, enabled?: true): Partial<SharedRoomState> {
  if (!active) return { ...localRoomState(), error: null };
  const status = active.transport?.status();
  const role = active.session?.role() ?? 'viewer';
  const readable = enabled === true && status?.phase === 'ready';
  const idle = !!status && readable && !status.busy && !status.pending;
  return {
    mode: 'shared',
    role,
    projectName: active.record.name,
    documentVersion: 3,
    epoch: active.retainedEpoch ?? active.record.epoch,
    error: status?.error ?? null,
    canReconnect: status?.phase === 'offline',
    canCheckpoint: idle && role === 'owner',
    canReplaceGeneration: idle && role !== 'viewer',
    canReadGenerations: readable,
    canOpenGeneration: idle,
  };
}
