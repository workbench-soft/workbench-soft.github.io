import type { SharedRoomError } from './shared-room-types';
import type { V3SessionOptions, V3SessionPhase, V3SessionStatus } from './room-v3-session-types';

type LocalStatus = { queued: number; saving: boolean; full: boolean };

export function createV3SessionStatus(
  options: V3SessionOptions,
  revision: () => number | null,
  local: () => LocalStatus,
) {
  let phase: V3SessionPhase = 'idle',
    busy = false,
    pending = false,
    rejected = false,
    blocked = false;
  let error: SharedRoomError | null = null;
  let availability = { canUndo: false, canRedo: false };
  function snapshot(): V3SessionStatus {
    const { queued, saving, full } = local();
    const ready = phase === 'ready';
    const waiting = Math.max(queued + Number(pending), Number(saving));
    const enabled = ready && !busy && !waiting;
    // Another cause than the network needs an answer first, such as a new version of the project.
    const offline =
      (phase === 'offline' || phase === 'connecting') && !rejected && !blocked && (!error || error === 'network');
    return {
      phase,
      busy,
      revision: revision(),
      pending: waiting > 0,
      queued,
      waiting,
      saving,
      full,
      offline,
      accepts: offline || (ready && !rejected),
      canDraw: (enabled || offline) && !saving && !(full && queued),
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
    flags(value: boolean, next: typeof availability, rejectedDraft = false, blocksDrawing = false) {
      pending = value;
      rejected = rejectedDraft;
      blocked = blocksDrawing;
      availability = next;
      emit();
    },
  };
}
