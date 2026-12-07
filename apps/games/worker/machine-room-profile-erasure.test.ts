import { describe, expect, it } from 'vitest';
import { creditKey } from './machine-personal-credit.ts';
import { PROFILE_DELIVERY_KEY, linkProfile, readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { ACTOR, DeliveryStorage, earned, PROFILE } from './machine-profile-delivery-fixture.ts';
import { ROOM_PROFILE_ERASE, roomProfileErasure } from './machine-room-profile-erasure.ts';

const OTHER = 'c'.repeat(32);
const SECOND = 'cccccccc-cccc-4ccc-accc-cccccccccccc';
const THIRD = 'dddddddd-dddd-4ddd-addd-dddddddddddd';
const request = (profileId = PROFILE, url = ROOM_PROFILE_ERASE, method = 'POST') =>
  new Request(url, { method, body: method === 'POST' ? JSON.stringify({ profileId }) : undefined });
const erased = async () => 'erased' as const;
const unavailable = async () => {
  throw Error('Unavailable');
};

describe('Internal room profile erasure', () => {
  it('removes pending and settled links for all matching members, preserving earned credits and other links', async () => {
    const storage = new DeliveryStorage();
    await linkProfile(storage, ACTOR, PROFILE);
    await linkProfile(storage, SECOND, PROFILE);
    await linkProfile(storage, THIRD, OTHER);
    const entries = await readProfileDeliveries(storage);
    await storage.put({
      [PROFILE_DELIVERY_KEY]: entries.map((entry) =>
        entry.actor === ACTOR ? { ...entry, delivered: entry.generation } : entry,
      ),
      [creditKey(ACTOR)]: earned([1]),
      [creditKey(SECOND)]: earned([2]),
      'room-v1': { rev: 7 },
    });
    expect((await roomProfileErasure(request(), storage, erased)).status).toBe(204);
    expect(await readProfileDeliveries(storage)).toEqual([entries[2]]);
    expect(storage.values.get(creditKey(ACTOR))).toEqual(earned([1]));
    expect(storage.values.get(creditKey(SECOND))).toEqual(earned([2]));
    expect(storage.values.get('room-v1')).toEqual({ rev: 7 });
    const writes = storage.writes;
    expect((await roomProfileErasure(request(), storage, erased)).status).toBe(204);
    expect(storage.writes).toBe(writes);
  });

  it('rejects public URLs, wrong methods, invalid identities and absent revocation', async () => {
    const storage = new DeliveryStorage();
    await linkProfile(storage, ACTOR, PROFILE);
    const entries = await readProfileDeliveries(storage);
    expect(
      (await roomProfileErasure(request(PROFILE, 'https://example.test/erase-profile'), storage, erased)).status,
    ).toBe(404);
    expect((await roomProfileErasure(request(PROFILE, ROOM_PROFILE_ERASE, 'GET'), storage, erased)).status).toBe(
      404,
    );
    expect((await roomProfileErasure(request('bad'), storage, erased)).status).toBe(400);
    expect((await roomProfileErasure(request(), storage, async () => 'active')).status).toBe(403);
    expect((await roomProfileErasure(request(), storage, async () => 'missing')).status).toBe(403);
    expect(await readProfileDeliveries(storage)).toEqual(entries);
  });

  it('fails closed and permits a durable retry after unavailable status or storage', async () => {
    const storage = new DeliveryStorage();
    await linkProfile(storage, ACTOR, PROFILE);
    expect((await roomProfileErasure(request(), storage, unavailable)).status).toBe(503);
    storage.fail = true;
    expect((await roomProfileErasure(request(), storage, erased)).status).toBe(503);
    expect(await readProfileDeliveries(storage)).toHaveLength(1);
    storage.fail = false;
    expect((await roomProfileErasure(request(), storage, erased)).status).toBe(204);
    expect(await readProfileDeliveries(storage)).toEqual([]);
  });
});
