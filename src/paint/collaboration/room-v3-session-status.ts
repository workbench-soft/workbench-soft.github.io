import type { SharedRoomError } from './shared-room-types';
import type { V3SessionOptions, V3SessionPhase, V3SessionStatus } from './room-v3-session-types';

export function createV3SessionStatus(options: V3SessionOptions, revision: () => number | null) {
  let phase: V3SessionPhase = 'idle',
    busy = false,
    pending = false,
    rejected = false;
  let error: SharedRoomError | null = null;
  let availability = { canUndo: false, canRedo: false };
  function snapshot(): V3SessionStatus {
    const enabled = phase === 'ready' && !busy && !pending;
    return {
      phase,
      busy,
      revision: revision(),
      pending,
      rejected,
      error: error ?? (rejected ? 'conflict' : null),
      canUndo: enabled && availability.canUndo,
      canRedo: enabled && availability.canRedo,
    };
  }
  const emit = () => options.changed?.(snapshot());
  return {
    snapshot,
    emit,
    setPhase(next: V3SessionPhase) {
      phase = next;
      emit();
    },
    busy(value: boolean) {
      busy = value;
    },
    error(value: SharedRoomError | null) {
      error = value;
    },
    flags(value: boolean, next: typeof availability, rejectedDraft = false) {
      pending = value;
      rejected = rejectedDraft;
      availability = next;
      emit();
    },
  };
}
