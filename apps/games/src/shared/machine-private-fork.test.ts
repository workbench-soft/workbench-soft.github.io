import { describe, expect, it } from 'vitest';
import { bootstrapFork } from '../../worker/machine-private-fork.ts';
import { privateRoomRoute } from '../../worker/machine-private-path.ts';
import { RoomMembers } from '../../worker/machine-room-members.ts';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import { levelBlueprint } from './machine-levels.ts';
import { FIRST_CAMPAIGN } from './machine-campaign.ts';
import { V2_START } from './machine-v2-id.ts';

import { path, payload, request, setup } from './machine-private-fork-fixture.ts';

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
