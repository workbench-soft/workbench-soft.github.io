import { describe, expect, it } from 'vitest';
import { bootstrapFork } from '../../worker/machine-private-fork.ts';
import { privatePath, privateRoomRoute } from '../../worker/machine-private-path.ts';
import { RoomMembers } from '../../worker/machine-room-members.ts';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import { levelBlueprint } from './machine-levels.ts';
import { FIRST_CAMPAIGN } from './machine-campaign.ts';
import { V2_START } from './machine-v2-id.ts';

const origin = 'https://games.example.test';
const path = privatePath('a'.repeat(24)) + '/bootstrap-fork';
const payload = { schemaVersion: 1, catalogVersion: 1, level: 0, design: levelBlueprint(0), won: true };

function request(body: unknown = payload, from = origin) {
  return new Request(origin + path, { method: 'POST', headers: { Origin: from }, body: JSON.stringify(body) });
}

async function setup() {
  const values = new Map<string, unknown>();
  let fail = false;
  const storage: RoomStorage = {
    get: async (keys) => new Map(keys.filter((key) => values.has(key)).map((key) => [key, values.get(key)])),
    put: async (entries) => {
      if (fail) throw new Error('Storage unavailable');
      for (const [key, value] of Object.entries(entries)) values.set(key, structuredClone(value));
    },
  };
  const members = new RoomMembers(storage);
  const session = new MachineRoomSession(storage);
  await session.load();
  return { members, session, storage, failWrites: (value: boolean) => (fail = value) };
}

describe('Kinetic private fork bootstrap', () => {
  it('commits the owner and fresh blueprint together and restores them after restart', async () => {
    const { members, session, storage } = await setup();
    expect(privateRoomRoute(path)).toBeUndefined();
    const response = await bootstrapFork(request(), members, session);
    expect(response.status).toBe(201);
    expect(response.headers.get('Set-Cookie')).toContain('HttpOnly');
    expect(session.record).toMatchObject({ level: 0, won: false, rev: 0, design: payload.design });
    const restored = new MachineRoomSession(storage);
    await restored.load();
    expect(restored.record).toEqual(session.record);
    expect(await new RoomMembers(storage).roster()).toHaveLength(1);
    expect((await bootstrapFork(request(), members, session)).status).toBe(409);
  });

  it.each([FIRST_CAMPAIGN, V2_START])('admits verified seed %s in a private fork with its ID intact', async (level) => {
    const { members, session } = await setup();
    const body = { ...payload, level, design: levelBlueprint(level) };
    const response = await bootstrapFork(request(body), members, session);
    expect(response.status).toBe(201);
    expect(session.record.level).toBe(level);
    expect(session.record.won).toBe(false);
  });

  it.each([FIRST_CAMPAIGN, V2_START])('rejects unverified fork seed %s before owner or room writes', async (level) => {
    const { members, session, storage } = await setup();
    const before = structuredClone(session.record);
    const body = { ...payload, level, design: levelBlueprint(level) };
    const response = await bootstrapFork(request(body), members, session, async () => 'Unverified seed');
    expect(response.status).toBe(422);
    expect(await response.text()).toBe('Unverified seed');
    expect(response.headers.get('Set-Cookie')).toBeNull();
    expect(await members.roster()).toEqual([]);
    expect(session.record).toEqual(before);
    const restored = new MachineRoomSession(storage);
    await restored.load();
    expect(restored.record).toEqual(before);
  });

  it('rejects invalid, cross-origin and oversized input without issuing ownership', async () => {
    const { members, session } = await setup();
    expect((await bootstrapFork(request({}, 'https://other.example.test'), members, session)).status).toBe(403);
    expect((await bootstrapFork(request({ ...payload, catalogVersion: 2 }), members, session)).status).toBe(400);
    expect((await bootstrapFork(request({ extra: 'x'.repeat(300000) }), members, session)).status).toBe(400);
    expect(await members.roster()).toEqual([]);
  });

  it('does not publish an owner or imported room on failed storage', async () => {
    const { members, session, failWrites } = await setup();
    const before = structuredClone(session.record);
    failWrites(true);
    await expect(bootstrapFork(request(), members, session)).rejects.toThrow('Storage unavailable');
    failWrites(false);
    expect(await members.roster()).toEqual([]);
    expect(session.record).toEqual(before);
  });
});
