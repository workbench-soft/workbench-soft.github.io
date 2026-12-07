import { describe, expect, it } from 'vitest';
import { deliverProfileCredits } from './machine-profile-delivery.ts';
import { linkProfile, readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { unlinkProfile } from './machine-profile-unlink.ts';
import { creditKey } from './machine-personal-credit.ts';
import { ACTOR, PROFILE, deliveryFixture, earned } from './machine-profile-delivery-fixture.ts';
import { RoomQueue } from './machine-room-queue.ts';

describe('Unlink and relink delivery fencing', () => {
  it('preserves local credits and ignores an acknowledgement from a replaced link to the same profile', async () => {
    const { storage, queue, award } = await deliveryFixture();
    await award([3]);
    const original = (await readProfileDeliveries(storage))[0];
    let release!: () => void;
    let started!: () => void;
    const pending = new Promise<void>((resolve) => (release = resolve));
    const sent = new Promise<void>((resolve) => (started = resolve));
    const drain = deliverProfileCredits(storage, queue, async () => {
      started();
      await pending;
      return true;
    });
    await sent;
    expect(await queue.run(() => unlinkProfile(storage, ACTOR, 'c'.repeat(32)))).toBe('conflict');
    expect(await queue.run(() => unlinkProfile(storage, ACTOR, PROFILE))).toBe('unlinked');
    await award([3, 4]);
    expect(await readProfileDeliveries(storage)).toEqual([]);
    expect((await storage.get([creditKey(ACTOR)])).get(creditKey(ACTOR))).toEqual(earned([3, 4]));
    await queue.run(() => linkProfile(storage, ACTOR, PROFILE));
    const replacement = (await readProfileDeliveries(storage))[0];
    expect(replacement.linkId).not.toBe(original.linkId);
    release();
    await drain;
    expect(await readProfileDeliveries(storage)).toEqual([replacement]);
    const deliveries: unknown[] = [];
    await deliverProfileCredits(storage, new RoomQueue(), async (_id, credits) => {
      deliveries.push(credits);
      return true;
    });
    expect(deliveries).toEqual([earned([3, 4])]);
    expect((await readProfileDeliveries(storage))[0]).toMatchObject({ generation: 1, delivered: 1 });
  });
});
