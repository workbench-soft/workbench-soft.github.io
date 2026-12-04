import { SharedRoomFailure } from './room-api';
import { serverState } from './room-load-state';
import { prepareRoomUpdateAssets } from './room-session-assets';
import type { RoomSessionSeed } from './room-session-seed';
import type { RoomSessionCache } from './room-session-cache';
import type { RoomSessionLifecycle } from './room-session-lifecycle';
import type { createRoomAwareness } from './room-awareness';
import type { RoomTransportOptions } from './room-session-transport-types';

type Remote = Pick<
  RoomTransportOptions,
  'prepare' | 'state' | 'update' | 'acknowledge' | 'presence' | 'clearPresence' | 'republish' | 'changed'
>;
export function createRoomSessionRemote(
  seed: RoomSessionSeed,
  cache: RoomSessionCache,
  lifecycle: RoomSessionLifecycle,
  awareness: ReturnType<typeof createRoomAwareness>,
  refresh: () => void,
): Remote {
  const { options, initial, runtime, projection } = seed;
  const state = async (value: unknown) => {
    const next = serverState(value, cache.record, projection.size());
    if (next.member.role === 'viewer' && cache.record.pending.length) {
      await lifecycle.pause('access');
      throw new SharedRoomFailure('access');
    }
    const server = await projection.state(next, () => cache.record.pending);
    if (runtime.disposed || runtime.paused) throw new SharedRoomFailure('network');
    await cache.state(next, server);
    lifecycle.armExpiry();
    awareness.replace(next.participants);
  };
  return {
    ...(initial.documentVersion === 2
      ? {
          prepare: (entry: { id: string }, signal: AbortSignal) =>
            prepareRoomUpdateAssets(
              cache.record,
              entry.id,
              options.uploadAssets ??
                (async (snapshot) => {
                  if (snapshot.assets.size) throw new SharedRoomFailure('operation');
                }),
              signal,
            ),
        }
      : {}),
    state,
    async update(message) {
      const server = await projection.update(message.update, cache.record.confirmed!.document);
      if (runtime.disposed || runtime.paused) throw new SharedRoomFailure('network');
      await cache.remote(message.revision, server);
    },
    async acknowledge(id, revision) {
      const update = cache.record.pending.find((entry) => entry.id === id)!.update;
      const confirmed = projection.acknowledge(update, revision, cache.record.confirmed!);
      await cache.acknowledge(id, revision, confirmed);
    },
    presence(message) {
      if (message.type === 'leave') awareness.leave(message.memberId);
      else awareness.receive(message.member, message.presence);
    },
    clearPresence: awareness.clearRemote,
    republish: awareness.republish,
    changed(next, ready) {
      runtime.connection = next;
      runtime.synced = ready;
      refresh();
    },
  };
}
