import { describe, expect, it } from 'vitest';
import { deliverProfileCredits } from './machine-profile-delivery.ts';
import { readProfileDeliveries, linkProfile } from './machine-profile-delivery-record.ts';
import { ACTOR, PROFILE, deliveryFixture, earned } from './machine-profile-delivery-fixture.ts';
import { creditKey } from './machine-personal-credit.ts';
import { unlinkProfile } from './machine-profile-unlink.ts';

describe('Terminal erasure delivery response', () => {
  it('removes a dead link without deleting the room participant or achievements', async () => {
    const { storage, queue, award } = await deliveryFixture();
    await award([3]);
    await deliverProfileCredits(storage, queue, async () => 'erased');
    expect(await readProfileDeliveries(storage)).toEqual([]);
    await award([3, 4]);
    expect((await storage.get([creditKey(ACTOR)])).get(creditKey(ACTOR))).toEqual(earned([3, 4]));
    expect(await readProfileDeliveries(storage)).toEqual([]);
  });

  it('does not remove a replacement link when a terminal reply was delayed', async () => {
    const { storage, queue } = await deliveryFixture();
    let release!: () => void;
    let started!: () => void;
    const pending = new Promise<void>((resolve) => (release = resolve));
    const sent = new Promise<void>((resolve) => (started = resolve));
    const delivery = deliverProfileCredits(storage, queue, async () => {
      started();
      await pending;
      return 'erased';
    });
    await sent;
    await queue.run(() => unlinkProfile(storage, ACTOR, PROFILE));
    await queue.run(() => linkProfile(storage, ACTOR, 'c'.repeat(32)));
    release();
    await delivery;
    expect(await readProfileDeliveries(storage)).toMatchObject([{ profileId: 'c'.repeat(32), delivered: 0 }]);
  });
});
