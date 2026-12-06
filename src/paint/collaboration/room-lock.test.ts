import { expect, it } from 'vitest';
import { acquireRoomLease } from './room-lock';

it('excludes a duplicate tab until the complete room lifetime is released', async () => {
  const held = new Set<string>();
  const locks = {
    async request(name: string, _options: unknown, callback: (lock: object | null) => Promise<void>) {
      if (held.has(name)) return callback(null);
      held.add(name);
      try {
        await callback({ name });
      } finally {
        held.delete(name);
      }
    },
  } as LockManager;
  const release = await acquireRoomLease('room-1', locks);
  await expect(acquireRoomLease('room-1', locks)).rejects.toMatchObject({ code: 'tab' });
  const other = await acquireRoomLease('room-2', locks);
  await release();
  const next = await acquireRoomLease('room-1', locks);
  await Promise.all([next(), other()]);
  expect(held.size).toBe(0);
});

it('does not permit writable shared caches when browser locking is unavailable', async () => {
  await expect(acquireRoomLease('room', null)).rejects.toMatchObject({ code: 'storage' });
});
