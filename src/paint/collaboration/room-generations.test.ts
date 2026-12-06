import { describe, expect, it, vi } from 'vitest';
import { listRoomGenerations } from './room-generations';
import { retainedGenerationFixture as fixture } from './room-generations-fixture';
import { recoverServerGeneration } from './room-load-generation';

describe('retained server generation validation', () => {
  it('accepts only current v2 authority and strictly bounded retained metadata', async () => {
    const f = await fixture();
    await expect(listRoomGenerations(f)).resolves.toEqual(f.listing);
    const original = structuredClone(f.listing);
    const mutations = [
      () => {
        (f.listing as any).token = f.record.token;
      },
      () => {
        f.listing.retained.push({ ...f.listing.retained[0] });
      },
      () => {
        f.listing.retained[0].epoch = 2;
      },
      () => {
        f.listing.retained[0].revision = 5;
      },
      () => {
        f.listing.retained[0].expiresAt = Date.now() - 1;
      },
      () => {
        f.listing.retained[0].reason = 'unknown';
      },
      () => {
        f.listing.retained[0].width = 8193;
      },
      () => {
        f.listing.retained[0].layers = 33;
      },
      () => {
        (f.listing.retained[0] as any).update = 'unrequested';
      },
    ];
    for (const mutate of mutations) {
      Object.keys(f.listing).forEach((key) => delete (f.listing as any)[key]);
      Object.assign(f.listing, structuredClone(original));
      mutate();
      await expect(listRoomGenerations(f)).rejects.toThrow();
    }
    f.close();
  });

  it('reports a changed current epoch without selecting an old copy or replaying local updates', async () => {
    const f = await fixture();
    f.listing.epoch = 3;
    f.listing.revision = 6;
    const original = structuredClone(f.record);
    await expect(recoverServerGeneration({ ...f, epoch: 1 })).rejects.toMatchObject({
      code: 'generation',
      latestEpoch: 3,
    });
    expect(f.api.room).toHaveBeenCalledTimes(1);
    expect(f.records.get(f.record.id)).toEqual(original);
    expect(f.storage.remove).not.toHaveBeenCalled();
    f.close();
  });

  it('refuses another service origin and v1 records before requesting retained metadata', async () => {
    const f = await fixture();
    await expect(
      listRoomGenerations({ ...f, record: { ...f.record, origin: 'https://attacker.example' } }),
    ).rejects.toMatchObject({ code: 'access' });
    await expect(listRoomGenerations({ ...f, record: { ...f.record, documentVersion: 1 } })).rejects.toMatchObject({
      code: 'access',
    });
    expect(f.api.room).not.toHaveBeenCalled();
    f.close();
  });

  it('rejects unavailable epochs without fetching or saving a new snapshot', async () => {
    const f = await fixture();
    const saves = vi.mocked(f.storage.save).mock.calls.length;
    await expect(recoverServerGeneration({ ...f, epoch: 2 })).rejects.toMatchObject({ code: 'operation' });
    expect(f.api.room.mock.calls.map((call) => call[1])).toEqual(['/generations']);
    expect(f.storage.save).toHaveBeenCalledTimes(saves);
    f.close();
  });
});
