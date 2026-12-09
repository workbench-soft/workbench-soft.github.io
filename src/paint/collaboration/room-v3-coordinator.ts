import { SharedRoomFailure } from './room-api';
import { createRoomV3Api } from './room-v3-api';
import { createRoomControlsState } from './room-controls-state';
import { createCoordinatorLeases } from './room-coordinator-leases';
import { createV3CoordinatorActive } from './room-v3-coordinator-active';
import { openV3MembershipStorage } from './room-v3-membership-storage';
import { membershipStorage } from './room-v3-membership-context';
import { createV3CoordinatorPort } from './room-v3-coordinator-port';
import { sharedRoomErrorCode } from './shared-room-errors';
import type { V3CoordinatorSettings } from './room-v3-coordinator-types';

export async function createV3RoomCoordinator(target: Document, settings: V3CoordinatorSettings, locks?: LockManager) {
  const abort = new AbortController();
  const api = createRoomV3Api({ origin: settings.origin, fetch: settings.fetch, signal: abort.signal });
  const storage = settings.storage ?? (await membershipStorage(() => openV3MembershipStorage()));
  const state = createRoomControlsState();
  let disposed = false,
    work: Promise<unknown> | null = null;
  const assertActive = () => {
    if (disposed) throw new SharedRoomFailure('operation');
  };
  const leases = createCoordinatorLeases(assertActive, locks);
  const context = { target, settings, api, storage, assertActive, signal: abort.signal, claim: leases.claim };
  const active = createV3CoordinatorActive({
    ...context,
    changed() {
      if (!disposed && active.get()) state.update(active.state());
    },
    async left() {
      if (!work) await leases.releaseExcept();
      if (!disposed) state.update(active.state());
    },
  });
  function mutate<T>(action: () => Promise<T>, mode?: 'creating' | 'joining') {
    assertActive();
    if (work) return Promise.reject(new SharedRoomFailure('operation'));
    state.update({ busy: true, error: null, ...(mode ? { mode } : {}) });
    const current = Promise.resolve()
      .then(action)
      .then((value) => {
        if (!disposed) state.update(active.state());
        return value;
      })
      .catch((error) => {
        if (!disposed) state.update({ ...active.state(), error: sharedRoomErrorCode(error) });
        throw error;
      })
      .finally(async () => {
        await leases.releaseExcept(active.get()?.record.id);
        work = null;
        if (!disposed) state.update({ busy: false, mode: active.get() ? 'shared' : 'local' });
      });
    work = current;
    return current;
  }
  const controls = createV3CoordinatorPort({ ...context, state, active, mutate });
  return {
    ...controls,
    has: (id: string) => membershipStorage(async () => (await storage.get(id))?.origin === api.origin),
    async dispose() {
      if (disposed) return;
      disposed = true;
      abort.abort();
      try {
        await work?.catch(() => {});
        await active.dispose();
      } finally {
        await leases.releaseExcept();
        if (!settings.storage) storage.close();
        state.clear();
      }
    },
  };
}
