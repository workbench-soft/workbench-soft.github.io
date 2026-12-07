import { IDBFactory } from 'fake-indexeddb';
import { expect, it } from 'vitest';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { decodePersonalCredit } from './personal-credit-client.ts';
import { openPersonalProgress } from './personal-progress-storage.ts';

it('imports every earned version after reload without trusting shared history', async () => {
  const actor = crypto.randomUUID();
  const identity = (await currentMissionProgressIdentity(3))!;
  const historical = { ...identity, missionRevision: 'a'.repeat(64) };
  const data = {
    schemaVersion: 1,
    catalogVersion: 1,
    participantId: actor,
    completed: [3],
    identities: [historical],
    versions: [identity],
    sharedCompleted: [3, 4],
  };
  const factory = new IDBFactory();
  const db = await openPersonalProgress(factory);
  await db.importCredits(decodePersonalCredit(data, actor));
  db.close();
  const reopened = await openPersonalProgress(factory);
  try {
    await reopened.importCredits(decodePersonalCredit(data, actor));
    expect(await reopened.list()).toMatchObject([
      {
        level: 3,
        source: 'room-credit',
        versions: [
          { identity: historical, source: 'room-credit' },
          { identity, source: 'room-credit' },
        ],
      },
    ]);
    expect(await reopened.count()).toBe(1);
    expect(() => decodePersonalCredit({ ...data, versions: [historical] }, actor)).toThrow(
      'Invalid personal credit response',
    );
  } finally {
    reopened.close();
  }
});
