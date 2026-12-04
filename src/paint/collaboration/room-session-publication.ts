import { createRoomSessionStatus } from './room-session-status';
import type { RoomSessionSeed } from './room-session-seed';
import type { RoomSessionCache } from './room-session-cache';
import type { RoomTransport } from './room-session-transport';

export function createRoomSessionPublication(
  seed: RoomSessionSeed,
  readCache: () => RoomSessionCache,
  readTransport: () => RoomTransport | undefined,
) {
  const { initial, runtime } = seed;
  const status = createRoomSessionStatus({
    projectName: initial.name,
    role: initial.member.role,
    connection: runtime.connection,
  });
  const refresh = () => {
    const cache = readCache();
    status.update({
      projectName: cache.record.name,
      role: cache.record.member!.role,
      connection: runtime.connection,
      providerSynced: runtime.synced,
      localReady: cache.localReady && !runtime.drafts,
      pendingOperations: cache.record.pending.length + runtime.drafts,
      durable:
        runtime.synced &&
        runtime.connection === 'connected' &&
        cache.localReady &&
        !cache.record.pending.length &&
        !runtime.paused &&
        !runtime.drafts,
      error: cache.failed
        ? 'storage'
        : cache.record.latestEpoch
          ? 'conflict'
          : (runtime.paused ?? (runtime.connection === 'offline' ? 'connection' : null)),
    });
    readTransport()?.pump();
  };
  return { status, refresh };
}
export type RoomSessionPublication = ReturnType<typeof createRoomSessionPublication>;
