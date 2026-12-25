import { SharedRoomFailure } from './room-api';

/** A closed or crashed tab can keep its lock for a moment, so a reopened room waits for it this long. */
export const roomLeaseWait = 5000;

export async function acquireRoomLease(
  id: string,
  locks: LockManager | null | undefined = globalThis.navigator?.locks,
  wait = roomLeaseWait,
) {
  if (!locks) throw new SharedRoomFailure('storage');
  let release!: () => void;
  const lifetime = new Promise<void>((resolve) => {
    release = resolve;
  });
  const patience = new AbortController();
  const timer = setTimeout(() => patience.abort(), wait);
  let pending!: Promise<void>;
  try {
    await new Promise<void>((resolve, reject) => {
      const options = { mode: 'exclusive', signal: patience.signal } as const;
      pending = locks.request('paint:shared-room:' + id, options, async (lock) => {
        if (!lock) {
          reject(new SharedRoomFailure('tab'));
          return;
        }
        resolve();
        await lifetime;
      });
      void pending.catch(() => reject(new SharedRoomFailure(patience.signal.aborted ? 'tab' : 'storage')));
    });
  } finally {
    clearTimeout(timer);
  }
  return async () => {
    release();
    await pending;
  };
}
