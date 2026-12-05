import { acquireRoomLease } from './room-lock';
import { SharedRoomFailure } from './room-api';

// A transition may hold the old record and one newly prepared recovery record.
export function createCoordinatorLeases(assertLive: () => void, locks?: LockManager) {
  const held = new Map<string, () => Promise<void>>();
  return {
    async claim(id: string) {
      assertLive();
      if (held.has(id)) return;
      if (held.size >= 3) throw new SharedRoomFailure('tab');
      const release = await acquireRoomLease(id, locks);
      try {
        assertLive();
      } catch (error) {
        await release();
        throw error;
      }
      held.set(id, release);
    },
    async releaseExcept(id?: string) {
      for (const [key, release] of held) {
        if (key === id) continue;
        held.delete(key);
        await release();
      }
    },
  };
}
