import { describe, expect, it } from 'vitest';
import { startedRoom } from './machine-mode-fixture.ts';
import { crowd } from '../src/shared/spatial/spatial-crowd.ts';
import { rapierLoaded } from '../src/shared/spatial/rapier-load.ts';

// A competition room never runs its shared machine, so nothing else loads Rapier first.
describe('N08 competition on a spatial mission', () => {
  it('evaluates an attempt in a room that has not loaded spatial physics', async () => {
    const room = await startedRoom('competition', 2, {}, crowd(2, 'spatial'), -1);
    const [a] = room.clients;
    expect(rapierLoaded()).toBe(false);
    await room.send(a, { t: 'comp-attempt' });
    for (let i = 0; i < 600 && (await room.state()).competition?.pending.length; i++)
      await new Promise((resolve) => setTimeout(resolve, 20));
    const state = await room.state();
    expect(state.competition?.pending).toEqual([]);
    expect(state.competition?.competitors.find((c) => c.participantId === a.id)).toMatchObject({
      status: 'building',
      attempts: 1,
    });
  }, 30_000);
});
