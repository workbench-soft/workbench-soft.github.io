import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { acquireRoomLease, roomLeaseWait } from './room-lock';

/** Queues a request behind the holder and drops it on abort, as the browser does. */
function browserLocks() {
  let tail = Promise.resolve();
  return {
    request(name: string, { signal }: LockOptions, callback: (lock: Lock) => Promise<void>) {
      const turn = tail;
      const run = new Promise<void>((resolve, reject) => {
        signal?.addEventListener('abort', () => reject(signal.reason));
        void turn.then(() => {
          if (!signal?.aborted) callback({ name, mode: 'exclusive' }).then(resolve, reject);
        });
      });
      tail = run.catch(() => {});
      return run;
    },
  } as unknown as LockManager;
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('takes the room over once the dead tab lets its lock go', async () => {
  const locks = browserLocks();
  const dead = await acquireRoomLease('room', locks);
  const reopened = acquireRoomLease('room', locks);
  await vi.advanceTimersByTimeAsync(roomLeaseWait - 1000);
  await dead();
  const release = await reopened;
  // The wait is over, so its timer must not end the lease of the reopened tab.
  await vi.advanceTimersByTimeAsync(roomLeaseWait);
  await release();
});

it('says that another tab has the room once the wait is over', async () => {
  const locks = browserLocks();
  const other = await acquireRoomLease('room', locks);
  const second = expect(acquireRoomLease('room', locks)).rejects.toMatchObject({ code: 'tab' });
  await vi.advanceTimersByTimeAsync(roomLeaseWait);
  await second;
  await other();
});

it('reports a browser that refuses locks as a storage failure', async () => {
  const locks = { request: () => Promise.reject(new Error('denied')) } as unknown as LockManager;
  await expect(acquireRoomLease('room', locks)).rejects.toMatchObject({ code: 'storage' });
});
