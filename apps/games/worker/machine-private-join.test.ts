import { describe, expect, it, vi } from 'vitest';
import { crowd, membership, memberRequest, PRIVATE_ROOM } from './machine-membership-fixture.ts';
import { bootstrapPrivateRoom, privateMembershipResponse } from './machine-private-admission.ts';
import { inviteResponse, joinPrivateRoom } from './machine-private-invite-http.ts';
import { privatePath, privateRoomName } from './machine-private-path.ts';

const JOIN = PRIVATE_ROOM + '/membership';
const FULL = 'Kinetic room membership limit reached';

describe('Joining a private room', () => {
  it('refuses other sites and other methods before it reads an invitation', async () => {
    const { members, invites } = membership();
    const redeem = vi.spyOn(invites, 'redeem');
    for (const options of [{ origin: 'https://other.test' }, { method: 'GET' }])
      expect((await joinPrivateRoom(memberRequest(JOIN, options), members, invites, crowd(0))).status).toBe(403);
    expect(redeem).not.toHaveBeenCalled();
  });

  it('knows a returning member by the cookie and refuses a forged one, even with an invitation', async () => {
    const { members, invites } = membership();
    const { token, member } = await members.issue('viewer');
    const back = await joinPrivateRoom(memberRequest(JOIN, { token }), members, invites, crowd(0));
    expect([back.status, await back.json()]).toEqual([200, member]);
    expect(back.headers.get('Set-Cookie')).toBeNull();
    const invite = (await invites.create('editor'))!.token;
    const forged = memberRequest(JOIN, { token: 'f'.repeat(64), body: { invite } });
    expect((await joinPrivateRoom(forged, members, invites, crowd(0))).status).toBe(403);
    expect(await invites.list()).toHaveLength(1);
    expect((await privateMembershipResponse(memberRequest(JOIN, { method: 'GET' }), members, crowd(0))).status).toBe(
      403,
    );
  });

  it('keeps an unused invitation when the room is full', async () => {
    const { members, invites } = membership();
    const invite = (await invites.create('editor'))!.token;
    const ask = () => memberRequest(JOIN, { body: { invite } });
    expect((await joinPrivateRoom(ask(), members, invites, crowd(12))).status).toBe(429);
    expect(await invites.list()).toHaveLength(1);
    expect((await joinPrivateRoom(ask(), members, invites, crowd(11))).status).toBe(201);
    expect((await joinPrivateRoom(ask(), members, invites, crowd(0))).status).toBe(403);
  });

  it('reports a room that filled up meanwhile and passes any other failure on', async () => {
    const { members, invites } = membership();
    const ask = () => joinPrivateRoom(memberRequest(JOIN, { body: {} }), members, invites, crowd(0));
    vi.spyOn(invites, 'redeem').mockRejectedValueOnce(new Error(FULL)).mockRejectedValueOnce(new Error('disk'));
    expect((await ask()).status).toBe(429);
    await expect(ask()).rejects.toThrow('disk');
  });
});

describe('Private room invitations and creation', () => {
  it('stops an owner at 32 open invitations', async () => {
    const { members, invites } = membership();
    const { token } = await members.issue('owner');
    const ask = (role: string) =>
      inviteResponse(memberRequest(PRIVATE_ROOM + '/invite', { token, body: { role } }), members, invites);
    expect((await ask('owner')).status).toBe(400);
    for (let index = 0; index < 32; index++) expect((await ask('viewer')).status).toBe(201);
    expect((await ask('viewer')).status).toBe(429);
    expect(await invites.create('owner' as 'editor')).toBeUndefined();
  });

  it('creates a room only for its own site, once', async () => {
    const { members } = membership();
    const create = (options = {}) => bootstrapPrivateRoom(memberRequest(PRIVATE_ROOM + '/bootstrap', options), members);
    expect((await create({ origin: 'https://other.test' })).status).toBe(403);
    expect((await create({ method: 'GET' })).status).toBe(403);
    expect((await create()).status).toBe(201);
    expect((await create()).status).toBe(409);
  });

  it('refuses a room ID that is not 24 hexadecimal digits', () => {
    for (const id of ['', 'A'.repeat(24), '../' + 'a'.repeat(21)]) {
      expect(() => privatePath(id)).toThrow('Invalid private room ID');
      expect(() => privateRoomName(id)).toThrow('Invalid private room ID');
    }
  });
});
