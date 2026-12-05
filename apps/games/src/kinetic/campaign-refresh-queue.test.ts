import { describe, expect, it } from 'vitest';
import { campaignRefreshQueue } from './campaign-refresh-queue.ts';

function gate() {
  let release!: () => void;
  const promise = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { promise, release };
}

describe('Campaign progress refresh notifications', () => {
  it('rereads a commit arriving after the first database read while other data is pending', async () => {
    const otherData = gate();
    const started = gate();
    let committed = 0;
    let displayed = -1;
    let reads = 0;
    const refresh = campaignRefreshQueue(async () => {
      reads++;
      const captured = committed;
      started.release();
      await otherData.promise;
      displayed = captured;
    });
    const initial = refresh();
    await started.promise;
    committed = 1;
    const notification = refresh();
    committed = 2;
    refresh();
    otherData.release();
    await Promise.all([initial, notification]);
    expect(displayed).toBe(2);
    expect(reads).toBe(2);
  });

  it('can retry after a failed refresh instead of staying permanently busy', async () => {
    let unavailable = true;
    const refresh = campaignRefreshQueue(async () => {
      if (unavailable) throw Error('Unavailable');
    });
    await expect(refresh()).rejects.toThrow('Unavailable');
    unavailable = false;
    await expect(refresh()).resolves.toBeUndefined();
  });
});
