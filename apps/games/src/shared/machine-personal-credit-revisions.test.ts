import { describe, expect, it } from 'vitest';
import { creditKey, creditWrites, decodeCredit } from '../../worker/machine-personal-credit.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import { authoredId } from './machine-authored.ts';
import { currentMissionProgressIdentity } from './machine-mission-progress.ts';

describe('W02 versioned personal credit', () => {
  it('preserves old credits and records identities for newly credited participants', async () => {
    const id = authoredId(0);
    const oldKey = creditKey('existing');
    const newKey = creditKey('new');
    const values = new Map<string, unknown>([[oldKey, { schemaVersion: 1, completed: [id] }]]);
    const storage: RoomStorage = {
      get: async (keys) => new Map(keys.map((key) => [key, values.get(key)])),
      put: async (entries) => {
        for (const [key, value] of Object.entries(entries)) values.set(key, structuredClone(value));
      },
    };
    const writes = await creditWrites(storage, id, ['existing', 'new']);
    expect(writes[oldKey]).toBeUndefined();
    const identity = await currentMissionProgressIdentity(id);
    expect(identity).toBeDefined();
    expect(writes[newKey]).toEqual({ schemaVersion: 1, completed: [id], identities: [identity] });
    await storage.put(writes);
    expect(decodeCredit(values.get(newKey))).toEqual(writes[newKey]);
    expect(await creditWrites(storage, id, ['existing', 'new'])).toEqual({});
    expect(decodeCredit(values.get(oldKey))).toEqual({ schemaVersion: 1, completed: [id] });
  });

  it('rejects unattached revision claims', async () => {
    const identity = await currentMissionProgressIdentity(authoredId(0));
    expect(() => decodeCredit({ schemaVersion: 1, completed: [], identities: [identity] })).toThrow(
      'Invalid personal credit ledger',
    );
  });
});
