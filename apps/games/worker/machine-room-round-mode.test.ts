import { describe, expect, it } from 'vitest';
import { room, testClock } from '../src/shared/machine-room-round-fixture.ts';
import { ROUND_KEY, RoomRounds } from './machine-room-rounds.ts';
import { TranslationStorage } from './machine-translate-fixture.ts';

// MODE1: the game mode lives in kinetic-mode-v1; a round from a newer build stays as stored.
describe('Kinetic room round mode', () => {
  it('leaves a round in a mode from a newer build as stored', async () => {
    const storage = new TranslationStorage();
    const fresh = new RoomRounds(testClock());
    await fresh.load(storage, room(-2));
    const newer = { ...fresh.current!, mode: 'turns', turn: { order: ['a'], active: 'a' } };
    storage.values.set(ROUND_KEY, newer);
    const writes = storage.writes;
    const rounds = new RoomRounds(testClock());
    await rounds.load(storage, room(-2));
    expect(rounds.current).toBeUndefined();
    expect(storage.values.get(ROUND_KEY)).toEqual(newer);
    expect(storage.writes).toBe(writes);
    expect(await rounds.prepare({ prev: room(-2), next: room(-2), runId: 'r' })).toEqual({ writes: {} });
  });
});
