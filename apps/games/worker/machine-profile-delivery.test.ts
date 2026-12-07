import { describe, expect, it } from 'vitest';
import { deliverProfileCredits } from './machine-profile-delivery.ts';
import { linkProfile, readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { ProfileProgress } from './machine-profile-progress.ts';
import { ACTOR, PROFILE, DeliveryStorage, deliveryFixture, earned } from './machine-profile-delivery-fixture.ts';
import { RoomQueue } from './machine-room-queue.ts';

describe('Durable profile delivery', () => {
  it('retries lost remote acknowledgements after reconstruction and preserves prior achievements', async () => {
    const { storage, queue, award } = await deliveryFixture();
    const remote = new DeliveryStorage();
    await award([3]);
    expect(storage.alarmAt).not.toBeNull();
    storage.alarmAt = null;
    const now = Date.now();
    await deliverProfileCredits(
      storage,
      queue,
      async (id, credits) => {
        expect(id).toBe(PROFILE);
        await new ProfileProgress(remote).mergeEarned(credits);
        throw Error('Lost response after commit');
      },
      () => now,
    );
    const [pending] = await readProfileDeliveries(storage);
    expect(pending).toMatchObject({ generation: 2, delivered: 0, attempts: 1, retryAt: now + 2000 });
    const writes = remote.writes;
    storage.alarmAt = null;
    await deliverProfileCredits(
      storage,
      new RoomQueue(),
      async (_id, credits) => {
        await new ProfileProgress(remote).mergeEarned(credits);
        return true;
      },
      () => pending.retryAt,
    );
    expect(remote.writes).toBe(writes);
    expect(await new ProfileProgress(remote).read()).toEqual(earned([3]));
    expect((await readProfileDeliveries(storage))[0]).toMatchObject({ generation: 2, delivered: 2, attempts: 0 });
  });

  it('does not block room operations or acknowledge awards earned during an in-flight delivery', async () => {
    const { storage, queue, award } = await deliveryFixture();
    await award([3]);
    const remote = new ProfileProgress(new DeliveryStorage());
    let release!: () => void;
    let started!: () => void;
    const pending = new Promise<void>((resolve) => (release = resolve));
    const sent = new Promise<void>((resolve) => (started = resolve));
    const drain = deliverProfileCredits(storage, queue, async (_id, credits) => {
      await remote.mergeEarned(credits);
      started();
      await pending;
      return true;
    });
    await sent;
    await award([3, 4]);
    release();
    await drain;
    expect((await readProfileDeliveries(storage))[0]).toMatchObject({ generation: 3, delivered: 2 });
    await deliverProfileCredits(storage, queue, async (_id, credits) => {
      await remote.mergeEarned(credits);
      return true;
    });
    expect(await remote.read()).toEqual(earned([3, 4]));
    expect((await readProfileDeliveries(storage))[0]).toMatchObject({ generation: 3, delivered: 3 });
  });

  it('allows only one profile per room actor and makes link retries idempotent', async () => {
    const { storage } = await deliveryFixture();
    const writes = storage.writes;
    expect(await linkProfile(storage, ACTOR, PROFILE)).toBe('linked');
    expect(await linkProfile(storage, ACTOR, 'c'.repeat(32))).toBe('conflict');
    expect(storage.writes).toBe(writes);
    expect(await readProfileDeliveries(storage)).toHaveLength(1);
  });
});
