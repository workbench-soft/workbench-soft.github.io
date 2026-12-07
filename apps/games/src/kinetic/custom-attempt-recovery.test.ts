import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { part } from '../shared/machine-puzzle-builder.ts';
import { customAttemptFixture } from './custom-attempt-fixture.ts';
import { CUSTOM_ATTEMPT_LIMIT, openCustomAttempts } from './custom-attempt-storage.ts';

const beam = part('player-0', 'beam', 480, 300);

describe('Custom attempt automatic recovery', () => {
  it('updates one editing session without replacing other sessions or manual checkpoints', async () => {
    const factory = new IDBFactory();
    const manual = await openCustomAttempts(factory);
    const a = await openCustomAttempts(factory, 'recovery');
    const b = await openCustomAttempts(factory, 'recovery');
    const challenge = customAttemptFixture();
    const first = crypto.randomUUID();
    const second = crypto.randomUUID();
    try {
      const checkpoint = await manual.save(challenge, [beam]);
      await Promise.all([a.writeRecovery(first, challenge, [beam]), b.writeRecovery(second, challenge, [])]);
      await a.writeRecovery(first, challenge, []);
      await b.writeRecovery(second, challenge, [{ ...beam, y: 310 }]);
      expect((await a.list()).attempts.find((entry) => entry.id === first)?.placed).toEqual([]);
      expect((await b.list()).attempts.find((entry) => entry.id === second)?.placed).toEqual([{ ...beam, y: 310 }]);
      expect((await manual.list()).attempts).toEqual([checkpoint]);
      await expect(manual.writeRecovery(checkpoint.id, challenge, [])).rejects.toThrow('Recovery cannot overwrite');
    } finally {
      manual.close();
      a.close();
      b.close();
    }
    const restored = await openCustomAttempts(factory, 'recovery');
    try {
      expect((await restored.list()).attempts).toHaveLength(2);
      await restored.remove(first);
      expect((await restored.list()).attempts.map((entry) => entry.id)).toEqual([second]);
    } finally {
      restored.close();
    }
  });

  it('updates existing slots at capacity but never evicts a different recovery', async () => {
    const db = await openCustomAttempts(new IDBFactory(), 'recovery');
    const challenge = customAttemptFixture();
    const first = crypto.randomUUID();
    try {
      await db.writeRecovery(first, challenge, []);
      for (let i = 1; i < CUSTOM_ATTEMPT_LIMIT; i++) await db.writeRecovery(crypto.randomUUID(), challenge, []);
      await db.writeRecovery(first, challenge, [beam]);
      await expect(db.writeRecovery(crypto.randomUUID(), challenge, [])).rejects.toThrow(
        'Saved attempt limit reached.',
      );
      const records = (await db.list()).attempts;
      expect(records).toHaveLength(CUSTOM_ATTEMPT_LIMIT);
      expect(records.find((entry) => entry.id === first)?.placed).toEqual([beam]);
    } finally {
      db.close();
    }
  });
});
