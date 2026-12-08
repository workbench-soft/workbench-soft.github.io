import { describe, expect, it } from 'vitest';
import { levelBlueprint } from '../src/shared/machine-levels.ts';
import { MachineRoomSession } from './machine-room-session.ts';
import { roomWrites } from './machine-room-storage.ts';
import { DeliveryStorage, ACTOR, PROFILE } from './machine-profile-delivery-fixture.ts';
import { RUN_PEER } from './machine-run-control-fixture.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { ProfileProgress } from './machine-profile-progress.ts';
import { deliverProfileCredits } from './machine-profile-delivery.ts';
import { linkProfile, readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { creditKey } from './machine-personal-credit.ts';

describe('PRG-S07 room victory to durable profile delivery', () => {
  it('recovers an offline contributor after a failed victory write and profile outage', async () => {
    const storage = new DeliveryStorage();
    await storage.put(roomWrites({ schemaVersion: 1, design: levelBlueprint(3), level: 3, rev: 5, won: false }));
    const session = new MachineRoomSession(storage);
    await session.load();
    await linkProfile(storage, ACTOR, PROFILE);
    await linkProfile(storage, RUN_PEER, 'c'.repeat(32));
    const part = { id: 'recovery-ramp', kind: 'ramp' as const, x: 300, y: 300, a: 0 };
    expect(await session.edit({ t: 'put', part }, undefined, ACTOR)).toBe(true);

    // Reconstruct without sockets: contribution must survive independently of presence.
    const restored = new MachineRoomSession(storage);
    await restored.load();
    storage.fail = true;
    await expect(restored.victory()).rejects.toThrow('Storage unavailable');
    expect(restored.record.won).toBe(false);
    expect(storage.values.has(creditKey(ACTOR))).toBe(false);
    expect(restored.campaign.count).toBe(0);
    storage.fail = false;
    await restored.victory();
    await restored.victory();
    expect(restored.campaign.count).toBe(1);
    expect(storage.values.get(creditKey(ACTOR))).toMatchObject({ completed: [3] });
    expect(storage.values.has(creditKey(RUN_PEER))).toBe(false);
    expect((await readProfileDeliveries(storage))[0]).toMatchObject({ generation: 2, delivered: 0 });

    const now = Date.now();
    storage.alarmAt = null;
    await deliverProfileCredits(
      storage,
      new RoomQueue(),
      async () => false,
      () => now,
    );
    const pending = (await readProfileDeliveries(storage))[0];
    expect(pending).toMatchObject({ generation: 2, delivered: 0, attempts: 1, retryAt: now + 2000 });

    const remote = new DeliveryStorage();
    const profile = new ProfileProgress(remote);
    const other = new ProfileProgress(new DeliveryStorage());
    const send = async (id: string, credits: Parameters<ProfileProgress['mergeEarned']>[0]) => {
      await (id === PROFILE ? profile : other).mergeEarned(credits);
      return true;
    };
    storage.alarmAt = null;
    await deliverProfileCredits(storage, new RoomQueue(), send, () => pending.retryAt);
    expect(await profile.read()).toMatchObject({ completed: [3] });
    expect(await other.read()).toMatchObject({ completed: [] });
    const writes = remote.writes;
    await deliverProfileCredits(storage, new RoomQueue(), send, () => pending.retryAt + 60000);
    expect(remote.writes).toBe(writes);
    expect((await readProfileDeliveries(storage))[0]).toMatchObject({ generation: 2, delivered: 2 });
  });
});
