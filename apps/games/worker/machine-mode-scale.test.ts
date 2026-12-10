import { describe, expect, it } from 'vitest';
import { put, startedRoom } from './machine-mode-fixture.ts';
import { campaignLevel, FIRST_CAMPAIGN } from '../src/shared/machine-campaign.ts';
import { levelBlueprint } from '../src/shared/machine-levels.ts';
import { MODE_KEY } from '../src/shared/machine-mode-types.ts';

type Room = Awaited<ReturnType<typeof startedRoom>>;

// Counts written keys (rows) so each mode stays inside the room quota.
function countWrites(room: Room) {
  const counter = { rows: 0, mode: 0 };
  const original = room.storage.put.bind(room.storage);
  room.storage.put = async (entries: Record<string, unknown>) => {
    counter.rows += Object.keys(entries).length;
    counter.mode += Object.keys(entries).filter(
      (key) => key === MODE_KEY || key.startsWith('kinetic-mode-world'),
    ).length;
    return original(entries);
  };
  return counter;
}

async function settle(room: Room) {
  for (let i = 0; i < 2000 && (await room.state()).competition?.pending.length; i++)
    await new Promise((resolve) => setTimeout(resolve, 5));
}

describe.each([2, 4, 12])('%i-player local acceptance', (count) => {
  it('turns: every player takes one turn and all clients see one queue', async () => {
    const room = await startedRoom('turns', count);
    const writes = countWrites(room);
    for (const [i, client] of room.clients.entries()) {
      const turnId = (await room.state()).turn!.turnId;
      await room.send(client, { ...put('p' + i, 'ball', 100 + i * 40, 100), turnId });
    }
    const state = await room.state();
    expect(state.turn).toMatchObject({ turnId: count + 1, active: room.clients[0].id });
    const views = room.clients.map((c) => JSON.stringify((room.last(c, 'mode')!.state as { turn: unknown }).turn));
    expect(new Set(views).size).toBe(1);
    // The mode adds one row per turn on top of the shared edit commit.
    expect(writes.mode).toBe(count);
  });

  it('roles: each specialty acts only within its registry entry', async () => {
    const room = await startedRoom('roles', count);
    const assignments = (await room.state()).roles!.assignments;
    for (const [i, client] of room.clients.entries()) {
      const held = assignments[client.id];
      await room.send(client, put('m' + i, 'wheel', 100 + i * 60, 400));
      const placed = room.session.record.design.parts.some((p) => p.id === 'm' + i);
      expect(placed).toBe(held.includes('mechanic'));
    }
  });

  it('competition: separate worlds, one active evaluation and a shared result table', async () => {
    const level = FIRST_CAMPAIGN;
    const room = await startedRoom('competition', count, {}, levelBlueprint(level), level);
    const writes = countWrites(room);
    for (const client of room.clients)
      for (const part of campaignLevel(level).solution) await room.send(client, { t: 'put', part });
    const started = performance.now();
    for (const client of room.clients) await room.send(client, { t: 'comp-attempt' });
    await settle(room);
    const elapsed = performance.now() - started;
    for (const client of room.clients) await room.send(client, { t: 'comp-finish' });
    const state = await room.state();
    expect(state.results).toHaveLength(count);
    expect(state.results?.every((row) => row.place === 1 && row.won)).toBe(true);
    expect(elapsed).toBeLessThan(count * 2000);
    // One mode key per change plus one world key per accepted edit.
    const parts = campaignLevel(level).solution.length;
    expect(writes.rows).toBeLessThanOrEqual(count * (2 * parts + 6) + 10);
    expect(room.storage.values.has(MODE_KEY)).toBe(true);
  });
});
