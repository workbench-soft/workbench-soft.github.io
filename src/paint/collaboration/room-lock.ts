import { SharedRoomFailure } from './room-api';

export async function acquireRoomLease(
  id: string,
  locks: LockManager | null | undefined = globalThis.navigator?.locks,
) {
  if (!locks) throw new SharedRoomFailure('storage');
  let release!: () => void;
  const lifetime = new Promise<void>((resolve) => {
    release = resolve;
  });
  let pending!: Promise<void>;
  await new Promise<void>((resolve, reject) => {
    pending = locks.request('paint:shared-room:' + id, { mode: 'exclusive', ifAvailable: true }, async (lock) => {
      if (!lock) {
        reject(new SharedRoomFailure('tab'));
        return;
      }
      resolve();
      await lifetime;
    });
    void pending.catch(() => reject(new SharedRoomFailure('storage')));
  });
  return async () => {
    release();
    await pending;
  };
}
