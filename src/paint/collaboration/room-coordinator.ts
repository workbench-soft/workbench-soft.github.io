import { createRoomApi, SharedRoomFailure } from './room-api';
import { openRoomStorage } from './room-storage';
import { createRoomControlsState } from './room-controls-state';
import { createRoomActions } from './room-actions';
import { createOwnerActions } from './room-owner-actions';
import { createCoordinatorLeases } from './room-coordinator-leases';
import { createCoordinatorActive } from './room-coordinator-active';
import { createCoordinatorPort } from './room-coordinator-port';
import { createRoomGenerationControls } from './room-generation-controls';
import { createRoomReplacementControls } from './room-replacement-controls';
import { registerSharedRoomReplacement } from './shared-room-replacement';
import { sharedRoomErrorCode } from './shared-room-errors';
import type { RoomStorage } from './room-storage-types';
import type { SharedRoomCoordinatorOptions } from './room-coordinator-types';

export async function createSharedRoomCoordinator(options: SharedRoomCoordinatorOptions) {
  const abort = new AbortController();
  const api = options.api ?? createRoomApi({ signal: abort.signal });
  let storage: RoomStorage;
  try {
    storage = options.storage ?? (await openRoomStorage());
  } catch {
    throw new SharedRoomFailure('storage');
  }
  const state = createRoomControlsState();
  let disposed = false,
    work: Promise<unknown> | null = null;
  const assertLive = () => {
    if (disposed) throw new SharedRoomFailure('operation');
  };
  const leases = createCoordinatorLeases(assertLive, options.locks);
  const active = createCoordinatorActive({
    ...options,
    api,
    storage,
    state,
    assertLive,
    alive: () => !disposed,
    retainLeases: () => !!work,
    releaseExcept: leases.releaseExcept,
  });
  function mutate<T>(action: () => Promise<T>, mode?: 'creating' | 'joining'): Promise<T> {
    assertLive();
    if (work) return Promise.reject(new SharedRoomFailure('operation'));
    state.update({ busy: true, error: null, ...(mode ? { mode } : {}) });
    const current = Promise.resolve()
      .then(action)
      .catch((error) => {
        if (!disposed) state.update({ error: sharedRoomErrorCode(error) });
        throw error;
      })
      .finally(async () => {
        await leases.releaseExcept(active.get()?.prepared.record.id);
        work = null;
        if (!disposed) state.update({ busy: false, mode: active.get() ? 'shared' : 'local' });
      });
    work = current;
    return current;
  }
  const context = { ...options, api, storage, signal: abort.signal, claim: leases.claim, attach: active.attach };
  const generationContext = { ...context, active: active.get, detach: active.detach, assertLive };
  const actions = createRoomActions({ ...context, local: active.local });
  const generations = createRoomGenerationControls(generationContext);
  const replacements = createRoomReplacementControls({ ...generationContext, busy: () => disposed || !!work, mutate });
  const unregister = registerSharedRoomReplacement(options.target, replacements.port);
  const owner = createOwnerActions(api, () => (disposed ? null : active.get()));
  const port = createCoordinatorPort({
    state,
    actions,
    owner,
    generations,
    mutate,
    reconnect: async () => {
      const current = active.get();
      if (!current?.session) throw new SharedRoomFailure('access');
      await current.session.reconnect();
    },
  });
  return {
    port,
    async dispose() {
      if (disposed) return;
      disposed = true;
      unregister();
      replacements.dispose();
      abort.abort();
      try {
        await work?.catch(() => {});
        await active.dispose();
      } finally {
        await leases.releaseExcept();
        if (!options.storage) storage.close();
        state.clear();
      }
    },
  };
}
export type SharedRoomCoordinator = Awaited<ReturnType<typeof createSharedRoomCoordinator>>;
