import { describe, expect, it, vi } from 'vitest';
import { deliverProfileCredits } from './machine-profile-delivery.ts';
import { readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { ProfileProgress } from './machine-profile-progress.ts';
import { PROFILE, DeliveryStorage, deliveryFixture, earned } from './machine-profile-delivery-fixture.ts';
import { RoomQueue } from './machine-room-queue.ts';

describe('PRG-S07 profile credit acknowledgement recovery', () => {
  it('recovers a committed remote award when the room acknowledgement write fails', async () => {
    const { storage, queue, award } = await deliveryFixture();
    const remote = new DeliveryStorage();
    await new ProfileProgress(remote).mergeEarned(earned([4]));
    await award([3]);
    const now = Date.now();
    // The alarm has fired. The drain must schedule recovery before sending.
    storage.alarmAt = null;
    await expect(
      deliverProfileCredits(
        storage,
        queue,
        async (id, credits) => {
          expect(id).toBe(PROFILE);
          expect(storage.alarmAt).toBe(now + 60000);
          await new ProfileProgress(remote).mergeEarned(credits);
          storage.fail = true;
          return true;
        },
        () => now,
      ),
    ).rejects.toThrow('Storage unavailable');
    storage.fail = false;
    expect(await new ProfileProgress(remote).read()).toEqual(earned([4, 3]));
    expect((await readProfileDeliveries(storage))[0]).toMatchObject({
      generation: 2,
      delivered: 0,
    });
    expect(storage.alarmAt).toBe(now + 60000);

    // Recreate the room queue and profile adapter after the failed settlement.
    const writes = remote.writes;
    const retry = vi.fn<(id: string, credits: ReturnType<typeof earned>) => Promise<boolean>>(async (_id, credits) => {
      await new ProfileProgress(remote).mergeEarned(credits);
      return true;
    });
    storage.alarmAt = null;
    await deliverProfileCredits(storage, new RoomQueue(), retry, () => now + 60000);
    expect(retry).toHaveBeenCalledExactlyOnceWith(PROFILE, earned([3]));
    expect(remote.writes).toBe(writes);
    expect(await new ProfileProgress(remote).read()).toEqual(earned([4, 3]));
    expect((await readProfileDeliveries(storage))[0]).toMatchObject({
      generation: 2,
      delivered: 2,
      attempts: 0,
      retryAt: 0,
    });
    await deliverProfileCredits(storage, new RoomQueue(), retry, () => now + 120000);
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
