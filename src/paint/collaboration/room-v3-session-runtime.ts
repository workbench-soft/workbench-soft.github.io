import { SharedRoomFailure } from './room-api';
import type { V3SessionOptions } from './room-v3-session-types';
import { createV3SessionStatus } from './room-v3-session-status';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3SessionState } from './room-v3-session-state';

export function createV3SessionRuntime(
  options: V3SessionOptions,
  ports: V3SessionResources,
  state: V3SessionState,
  owner: AbortController,
  disconnect: () => void,
) {
  const status = createV3SessionStatus(options, state.revision, ports.queue.status);
  const { snapshot, emit, setPhase } = status;
  let tail = Promise.resolve();
  function assertActive() {
    owner.signal.throwIfAborted();
    options.assertActive();
  }
  function fail(cause: unknown) {
    if (snapshot().phase === 'closed' || snapshot().phase === 'blocked') return;
    const error = cause instanceof SharedRoomFailure ? cause.code : 'operation';
    status.error(error);
    if (error === 'access') {
      owner.abort();
      disconnect();
      setPhase('blocked');
    } else if (error !== 'conflict' && error !== 'changed') {
      disconnect();
      setPhase('offline');
    }
    emit();
  }
  async function flags() {
    const entry = await ports.journal.read();
    const generation = await ports.journal.readGeneration();
    status.flags(
      !!entry || !!generation,
      entry || generation || ports.queue.first() ? { canUndo: false, canRedo: false } : await state.availability(),
      entry?.rejected === true,
      !!generation || entry?.draft.version === 3,
    );
  }
  function queue<T>(task: () => Promise<T>) {
    const next = tail.then(async () => {
      assertActive();
      return task();
    });
    tail = next.then(
      () => {},
      () => {},
    );
    return next;
  }
  async function action<T>(task: () => Promise<T>) {
    assertActive();
    if (snapshot().phase !== 'ready' || snapshot().busy) throw new SharedRoomFailure('conflict');
    status.busy(true);
    status.error(null);
    emit();
    try {
      return await queue(task);
    } catch (cause) {
      fail(cause);
      throw cause;
    } finally {
      if (!owner.signal.aborted) {
        try {
          await queue(flags);
        } catch (cause) {
          fail(cause);
        }
      }
      status.busy(false);
      emit();
    }
  }
  return {
    snapshot,
    emit,
    setPhase,
    assertActive,
    fail,
    flags,
    queue,
    action,
    clearError() {
      status.error(null);
    },
    drain: () => tail,
  };
}
