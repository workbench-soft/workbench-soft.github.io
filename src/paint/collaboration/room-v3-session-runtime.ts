import { SharedRoomFailure } from './room-api';
import type { SharedRoomError } from './shared-room-types';
import type { V3SessionOptions, V3SessionPhase, V3SessionStatus } from './room-v3-session-types';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3SessionState } from './room-v3-session-state';

export function createV3SessionRuntime(
  options: V3SessionOptions, ports: V3SessionResources, state: V3SessionState, owner: AbortController,
  disconnect: () => void,
) {
  let phase: V3SessionPhase = 'idle', busy = false, pending = false;
  let error: SharedRoomError | null = null;
  let availability = { canUndo: false, canRedo: false };
  let tail = Promise.resolve();
  function snapshot(): V3SessionStatus {
    const enabled = phase === 'ready' && !busy && !pending;
    return { phase, busy, revision: state.revision(), pending, error,
      canUndo: enabled && availability.canUndo, canRedo: enabled && availability.canRedo };
  }
  const emit = () => options.changed?.(snapshot());
  function setPhase(next: V3SessionPhase) {
    phase = next;
    emit();
  }
  function assertActive() {
    owner.signal.throwIfAborted();
    options.assertActive();
  }
  function fail(cause: unknown) {
    if (phase === 'closed' || phase === 'blocked') return;
    error = cause instanceof SharedRoomFailure ? cause.code : 'operation';
    if (error === 'access') {
      phase = 'blocked';
      owner.abort();
      disconnect();
    } else if (error !== 'conflict' && error !== 'changed') {
      phase = 'offline';
      disconnect();
    }
    emit();
  }
  async function flags() {
    pending = !!(await ports.journal.read());
    availability = pending ? { canUndo: false, canRedo: false } : await state.availability();
    emit();
  }
  function queue<T>(task: () => Promise<T>) {
    const next = tail.then(async () => {
      assertActive();
      return task();
    });
    tail = next.then(() => {}, () => {});
    return next;
  }
  async function action<T>(task: () => Promise<T>) {
    assertActive();
    if (phase !== 'ready' || busy) throw new SharedRoomFailure('conflict');
    busy = true;
    error = null;
    emit();
    try {
      return await queue(task);
    } catch (cause) {
      fail(cause);
      throw cause;
    } finally {
      busy = false;
      if (!owner.signal.aborted) {
        try { await queue(flags); } catch (cause) { fail(cause); }
      }
      emit();
    }
  }
  return {
    snapshot, emit, setPhase, assertActive, fail, flags, queue, action,
    clearError() { error = null; },
    drain: () => tail,
  };
}
