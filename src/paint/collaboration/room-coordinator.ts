import { createRoomApi, SharedRoomFailure, type RoomApi } from './room-api';
import { openRoomStorage } from './room-storage';
import { acquireRoomLease } from './room-lock';
import { createRoomControlsState } from './room-controls-state';
import { createRoomActions } from './room-actions';
import { createOwnerActions } from './room-owner-actions';
import { attachRoom, type ActiveRoom } from './room-active';
import { sharedRoomErrorCode } from './shared-room-errors';
import type { RoomStorage } from './room-storage-types';
import type { PreparedRoom } from './room-project-types';
import type { SharedRoomControlsPort } from './shared-room-types';

export async function createSharedRoomCoordinator(options: {
  target: Document;
  api?: RoomApi;
  storage?: RoomStorage;
  locks?: LockManager;
}) {
  const abort = new AbortController();
  const api = options.api ?? createRoomApi({ signal: abort.signal });
  let storage: RoomStorage;
  try {
    storage = options.storage ?? (await openRoomStorage());
  } catch {
    throw new SharedRoomFailure('storage');
  }
  const state = createRoomControlsState();
  let active: ActiveRoom | null = null,
    disposed = false;
  let lease: { id: string; release: () => Promise<void> } | null = null;
  let work: Promise<unknown> | null = null;
  const assertLive = () => {
    if (disposed) throw new SharedRoomFailure('operation');
  };
  const local = () => {
    assertLive();
    if (active) throw new SharedRoomFailure('operation');
  };
  async function release() {
    const previous = lease;
    lease = null;
    await previous?.release();
  }
  async function claim(id: string) {
    assertLive();
    if (lease?.id === id) return;
    if (lease) throw new SharedRoomFailure('tab');
    const stop = await acquireRoomLease(id, options.locks);
    if (disposed) {
      await stop();
      assertLive();
    }
    lease = { id, release: stop };
  }
  const refresh = () => {
    if (disposed || !active) return;
    const snapshot = active.session?.statusSource.getSnapshot();
    let role = 'viewer' as 'viewer' | 'editor' | 'owner';
    try {
      role = active.session?.role() ?? 'viewer';
    } catch {
      /* Access loss keeps recovery read-only. */
    }
    const error = snapshot?.error;
    state.update({
      mode: 'shared',
      role,
      projectName: snapshot?.projectName ?? active.record.name,
      error: error ? sharedRoomErrorCode(error === 'connection' ? 'network' : error) : null,
      canReconnect: Boolean(active.session?.canReconnect() && snapshot?.connection !== 'connected'),
    });
  };
  async function attach(prepared: PreparedRoom) {
    if (disposed) {
      prepared.dispose();
      assertLive();
    }
    let attached: ActiveRoom | undefined;
    attached = await attachRoom({
      target: options.target,
      api,
      storage,
      prepared,
      changed: refresh,
      left: async (error) => {
        if (!attached || active !== attached) return;
        active = null;
        await release();
        if (!disposed)
          state.update({
            mode: 'local',
            role: undefined,
            projectName: undefined,
            canReconnect: false,
            error: error ? sharedRoomErrorCode(error) : null,
          });
      },
    });
    if (disposed) {
      await attached.dispose();
      assertLive();
    }
    active = attached;
    refresh();
  }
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
        if (!active) await release();
        work = null;
        if (!disposed) state.update({ busy: false, mode: active ? 'shared' : 'local' });
      });
    work = current;
    return current;
  }
  const actions = createRoomActions({ ...options, api, storage, signal: abort.signal, local, claim, attach });
  const owner = createOwnerActions(api, () => (disposed ? null : active));
  const port: SharedRoomControlsPort = {
    getSnapshot: state.getSnapshot,
    subscribe: state.subscribe,
    preview: actions.preview,
    create: (input) => mutate(() => actions.create(input), 'creating'),
    join: (invitation, identity) => mutate(() => actions.join(invitation, identity), 'joining'),
    members: owner.members,
    invites: owner.invites,
    invite: (role, expiry) => mutate(() => owner.invite(role, expiry)),
    updateMember: (id, role) => mutate(() => owner.updateMember(id, role)),
    revokeMember: (id) => mutate(() => owner.revokeMember(id)),
    revokeInvite: (id) => mutate(() => owner.revokeInvite(id)),
    recoveries: actions.recoveries,
    resume: (id) => mutate(() => actions.resume(id), 'joining'),
    recover: (id) => mutate(() => actions.recover(id), 'joining'),
    forget: (id) => mutate(() => actions.forget(id)),
    reconnect: () =>
      mutate(async () => {
        if (!active?.session) throw new SharedRoomFailure('access');
        await active.session.reconnect();
      }),
  };
  return {
    port,
    async dispose() {
      if (disposed) return;
      disposed = true;
      abort.abort();
      try {
        await work?.catch(() => {});
        await active?.dispose();
      } finally {
        await release();
        if (!options.storage) storage.close();
        state.clear();
      }
    },
  };
}
export type SharedRoomCoordinator = Awaited<ReturnType<typeof createSharedRoomCoordinator>>;
