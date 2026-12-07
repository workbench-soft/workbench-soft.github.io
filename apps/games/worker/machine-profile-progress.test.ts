import { describe, expect, it } from 'vitest';
import { ProfileProgress, PROFILE_CREDITS_KEY } from './machine-profile-progress.ts';
import { TranslationStorage } from './machine-translate-fixture.ts';
import { creditKey, creditWrites, decodeCredit } from './machine-personal-credit.ts';
import { currentMissionProgressIdentity } from '../src/shared/machine-mission-progress.ts';
import { decodeVerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';

const actor = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';

async function earned(level: number) {
  return {
    schemaVersion: 1 as const,
    catalogVersion: 1 as const,
    completed: [level],
    identities: [(await currentMissionProgressIdentity(level))!],
  };
}

describe('Server-verified profile credit storage', () => {
  it('unions independent room credits and retains both versions after reconstruction', async () => {
    const storage = new TranslationStorage();
    const profile = new ProfileProgress(storage);
    const first = await earned(3);
    const second = await earned(4);
    const newer = { ...first, identities: [{ ...first.identities[0], missionRevision: 'b'.repeat(64) }] };
    await Promise.all([profile.mergeEarned(first), profile.mergeEarned(second), profile.mergeEarned(newer)]);
    const reopened = new ProfileProgress(storage);
    const before = storage.writes;
    expect(await reopened.mergeEarned(newer)).toEqual({
      schemaVersion: 1,
      catalogVersion: 1,
      completed: [3, 4],
      identities: [...first.identities, ...second.identities],
      versions: newer.identities,
    });
    expect(storage.writes).toBe(before);
    expect(await new ProfileProgress(new TranslationStorage()).read()).toEqual({
      schemaVersion: 1,
      catalogVersion: 1,
      completed: [],
    });
  });

  it('leaves a failed delivery uncommitted and retries without erasing earlier awards', async () => {
    const storage = new TranslationStorage();
    const profile = new ProfileProgress(storage);
    const first = await earned(3);
    const second = await earned(4);
    await profile.mergeEarned(first);
    storage.fail = true;
    await expect(profile.mergeEarned(second)).rejects.toThrow('Storage unavailable');
    expect(storage.values.get(PROFILE_CREDITS_KEY)).toEqual(first);
    storage.fail = false;
    expect(await new ProfileProgress(storage).mergeEarned(second)).toMatchObject({ completed: [3, 4] });
  });

  it('credits a new verified mission revision without duplicating the completion count', async () => {
    const storage = new TranslationStorage();
    const first = await earned(3);
    const historical = { ...first.identities[0], missionRevision: 'a'.repeat(64) };
    storage.values.set(creditKey(actor), { schemaVersion: 1, completed: [3], identities: [historical] });
    const writes = await creditWrites(storage, 3, [actor]);
    expect(writes[creditKey(actor)]).toMatchObject({
      completed: [3],
      identities: [historical],
      versions: first.identities,
    });
    expect(Object.keys(writes)).toEqual([creditKey(actor)]);
    await storage.put(writes);
    expect(await creditWrites(storage, 3, [actor])).toEqual({});
    expect(decodeCredit(storage.values.get(creditKey(actor))).versions).toEqual(first.identities);
  });

  it('rejects duplicate versions, unearned identities and incompatible schemas', async () => {
    const first = await earned(3);
    expect(() => decodeVerifiedCredits({ ...first, versions: first.identities })).toThrow('Invalid verified credit');
    const unearned = [{ ...first.identities[0], missionId: 4 }];
    expect(() => decodeVerifiedCredits({ ...first, versions: unearned })).toThrow('Invalid verified credit');
    expect(() => decodeVerifiedCredits({ ...first, catalogVersion: 2 })).toThrow('Invalid room campaign');
  });
});
