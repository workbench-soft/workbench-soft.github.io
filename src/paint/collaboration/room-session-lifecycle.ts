import { SharedRoomFailure } from './room-api';
import type { SharedRole } from './editor-port';
import type { RoomPauseReason } from './room-session-types';
import type { RoomSessionSeed } from './room-session-seed';
import type { RoomSessionCache } from './room-session-cache';
import type { RoomTransport } from './room-session-transport';

export function createRoomSessionLifecycle(
  seed: RoomSessionSeed,
  cache: () => RoomSessionCache,
  transport: () => RoomTransport | undefined,
  refresh: () => void,
) {
  const { runtime, staging, now, scheduler } = seed;
  let expiry: unknown = null,
    pausing: Promise<void> | undefined;
  function pause(reason: RoomPauseReason): Promise<void> {
    if (runtime.disposed) return Promise.resolve();
    runtime.paused ??= reason;
    if (reason === 'storage') cache().unrecorded();
    if (expiry !== null) scheduler.cancel(expiry);
    expiry = null;
    staging.abort();
    transport()?.stop();
    refresh();
    return (pausing ??= cache().reject(reason));
  }
  function generation(epoch: number) {
    if (runtime.disposed) return Promise.resolve();
    if (cache().record.documentVersion !== 2 || !Number.isSafeInteger(epoch) || epoch <= cache().record.epoch!)
      return pause('commit');
    cache().record.latestEpoch = Math.max(cache().record.latestEpoch ?? 0, epoch);
    return pause('commit');
  }
  const armExpiry = () => {
    if (expiry !== null) scheduler.cancel(expiry);
    expiry = null;
    if (runtime.disposed || runtime.paused) return;
    const remaining = cache().record.member!.expiresAt - now();
    if (remaining <= 0) {
      void pause('access').catch(() => {});
      return;
    }
    expiry = scheduler.schedule(armExpiry, Math.min(remaining, 2_147_483_647));
  };
  const role = (): SharedRole => {
    if (runtime.disposed || runtime.paused || cache().failed)
      throw new SharedRoomFailure(cache().failed ? 'storage' : 'access');
    if (cache().record.member!.expiresAt <= now()) {
      void pause('access').catch(() => {});
      throw new SharedRoomFailure('access');
    }
    return cache().record.member!.role;
  };
  const stopExpiry = () => {
    if (expiry !== null) scheduler.cancel(expiry);
    expiry = null;
  };
  return { pause, generation, armExpiry, role, stopExpiry };
}
export type RoomSessionLifecycle = ReturnType<typeof createRoomSessionLifecycle>;
