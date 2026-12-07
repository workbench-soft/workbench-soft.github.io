import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { part } from '../shared/machine-puzzle-builder.ts';
import { customAttemptFixture } from './custom-attempt-fixture.ts';
import { decodeCustomAttempt, newCustomAttempt } from './custom-attempt-record.ts';
import { CUSTOM_ATTEMPT_LIMIT, openCustomAttempts } from './custom-attempt-storage.ts';

const beam = part('player-0', 'beam', 480, 300);

describe('Custom attempt checkpoints', () => {
  it('commits independent snapshots and resumes after reopening', async () => {
    const factory = new IDBFactory();
    const a = await openCustomAttempts(factory);
    const b = await openCustomAttempts(factory);
    const challenge = customAttemptFixture();
    const [first, second] = await Promise.all([a.save(challenge, [beam]), b.save(challenge, [])]);
    a.close();
    b.close();
    const restored = await openCustomAttempts(factory);
    try {
      const list = await restored.list();
      expect(list.issues).toEqual([]);
      expect(list.attempts).toHaveLength(2);
      expect(list.attempts.find((attempt) => attempt.id === first.id)).toEqual(first);
      expect(first.id).not.toBe(second.id);
      expect(first.placed).toEqual([beam]);
      await restored.remove(second.id);
      expect((await restored.list()).attempts).toEqual([first]);
    } finally {
      restored.close();
    }
  });

  it('rejects invalid records instead of granting victory or restoring altered parts', () => {
    const saved = newCustomAttempt(customAttemptFixture(), [beam]);
    expect(() => decodeCustomAttempt({ ...saved, won: true })).toThrow('Invalid saved custom attempt fields.');
    expect(() => decodeCustomAttempt({ ...saved, placed: [{ ...beam, id: 'challenge-0' }] })).toThrow(
      'Invalid or duplicate player part.',
    );
    expect(() => decodeCustomAttempt({ ...saved, challenge: { ...saved.challenge, engine: 'old' } })).toThrow(
      'Invalid or unsupported player challenge.',
    );
    expect(() => decodeCustomAttempt({ ...saved, placed: [beam, { ...beam, id: 'player-1' }] })).toThrow(
      'The part budget is exhausted.',
    );
  });

  it('enforces capacity atomically without silently removing earlier snapshots', async () => {
    const factory = new IDBFactory();
    const a = await openCustomAttempts(factory);
    const b = await openCustomAttempts(factory);
    try {
      const challenge = customAttemptFixture();
      for (let i = 0; i < CUSTOM_ATTEMPT_LIMIT - 1; i++) await a.save(challenge, []);
      const outcomes = await Promise.allSettled([a.save(challenge, [beam]), b.save(challenge, [])]);
      expect(outcomes.filter((item) => item.status === 'fulfilled')).toHaveLength(1);
      expect(outcomes.filter((item) => item.status === 'rejected')).toHaveLength(1);
      expect((await a.list()).attempts).toHaveLength(CUSTOM_ATTEMPT_LIMIT);
      await expect(a.save(challenge, [])).rejects.toThrow('Saved attempt limit reached.');
    } finally {
      a.close();
      b.close();
    }
  });
});
