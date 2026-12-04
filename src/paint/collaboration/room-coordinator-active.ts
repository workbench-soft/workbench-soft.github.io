import { attachRoom, type ActiveRoom } from './room-active';
import { activeRoomState, localRoomState } from './room-active-state';
import { SharedRoomFailure } from './room-api';
import { sharedRoomErrorCode } from './shared-room-errors';
import type { RoomActionOptions } from './room-action-types';
import type { createRoomControlsState } from './room-controls-state';
import type { PreparedRoom } from './room-project-types';

export function createCoordinatorActive(
  options: Pick<RoomActionOptions, 'target' | 'api' | 'storage'> & {
    state: ReturnType<typeof createRoomControlsState>;
    assertLive: () => void;
    alive: () => boolean;
    retainLeases: () => boolean;
    releaseExcept: (id?: string) => Promise<void>;
  },
) {
  let active: ActiveRoom | null = null;
  const refresh = () => {
    if (options.alive() && active) options.state.update(activeRoomState(active));
  };
  return {
    get: () => active,
    refresh,
    local() {
      options.assertLive();
      if (active) throw new SharedRoomFailure('operation');
    },
    async attach(prepared: PreparedRoom) {
      if (!options.alive()) {
        prepared.dispose();
        options.assertLive();
      }
      let attached: ActiveRoom | undefined;
      attached = await attachRoom({
        ...options,
        prepared,
        changed: refresh,
        left: async (error) => {
          if (!attached || active !== attached) return;
          active = null;
          if (!options.retainLeases()) await options.releaseExcept();
          if (options.alive())
            options.state.update({ ...localRoomState(), error: error ? sharedRoomErrorCode(error) : null });
        },
      });
      if (!options.alive()) {
        await attached.dispose();
        options.assertLive();
      }
      active = attached;
      await options.releaseExcept(active.prepared.record.id);
      refresh();
    },
    async detach(expected: ActiveRoom) {
      options.assertLive();
      if (active !== expected) throw new SharedRoomFailure('changed');
      active = null;
      await expected.dispose();
      if (options.alive()) options.state.update(localRoomState());
      if (expected.failure) throw expected.failure;
    },
    async dispose() {
      const previous = active;
      active = null;
      await previous?.dispose();
    },
  };
}
