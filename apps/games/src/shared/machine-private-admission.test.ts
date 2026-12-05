import { describe, expect, it } from 'vitest';
import { bootstrapPrivateRoom, privateMembershipResponse } from '../../worker/machine-private-admission.ts';
import { inviteResponse, joinPrivateRoom } from '../../worker/machine-private-invite-http.ts';
import { PrivateInvites, INVITES_KEY } from '../../worker/machine-private-invites.ts';
import { privatePath, privateRoomName, privateRoomRoute } from '../../worker/machine-private-path.ts';
import { RoomMembers } from '../../worker/machine-room-members.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import { MachinePeers } from '../../worker/machine-peers.ts';

const origin = 'https://games.example.test';
const room = 'a'.repeat(24);
const path = privatePath(room);
const request = (action: string, payload = {}, cookie = '', from = origin) =>
  new Request(origin + path + action, {
    method: 'POST',
    headers: { Origin: from, Cookie: cookie },
    body: JSON.stringify(payload),
  });
const cookieFrom = (response: Response) => response.headers.get('Set-Cookie')!.split(';')[0];

function setup() {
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
  const invites = new PrivateInvites(storage, members);
  const peers = new MachinePeers({ getWebSockets: () => [] } as unknown as DurableObjectState);
  return { storage, members, invites, peers, values, failWrites: (value: boolean) => (fail = value) };
}

describe('Kinetic private room admission', () => {
  it('isolates private object names and never exposes the internal bootstrap route', () => {
    expect(privateRoomName(room)).not.toBe(room);
    expect(privateRoomRoute(path)?.room).toBe(room);
    expect(privateRoomRoute('/games/ws/machine/' + room)).toBeUndefined();
    expect(privateRoomRoute(path + '/bootstrap')).toBeUndefined();
  });

  it('creates one owner and refuses anonymous access and a second bootstrap', async () => {
    const { members, invites, peers } = setup();
    const response = await bootstrapPrivateRoom(request('/bootstrap'), members);
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ room, member: { role: 'owner' } });
    expect(response.headers.get('Set-Cookie')).toContain('Path=' + path + ';');
    expect((await bootstrapPrivateRoom(request('/bootstrap'), members)).status).toBe(409);
    expect((await joinPrivateRoom(request('/membership'), members, invites, peers)).status).toBe(403);
    const resumed = await privateMembershipResponse(request('/membership', {}, cookieFrom(response)), members, peers);
    expect(resumed.status).toBe(200);
  });

  it('allows only the owner to issue single-use scoped viewer invitations', async () => {
    const { members, invites, peers, values } = setup();
    const owner = await bootstrapPrivateRoom(request('/bootstrap'), members);
    const ownerCookie = cookieFrom(owner);
    expect((await inviteResponse(request('/invite', { role: 'viewer' }), members, invites)).status).toBe(403);
    const invalid = request('/invite', { role: 'owner' }, ownerCookie);
    expect((await inviteResponse(invalid, members, invites)).status).toBe(400);
    const issued = await inviteResponse(request('/invite', { role: 'viewer' }, ownerCookie), members, invites);
    const invitation = (await issued.json()) as { token: string };
    expect(JSON.stringify(values.get(INVITES_KEY))).not.toContain(invitation.token);
    const payload = { invite: invitation.token };
    const joined = await joinPrivateRoom(request('/membership', payload), members, invites, peers);
    expect(joined.status).toBe(201);
    expect(await joined.json()).toMatchObject({ role: 'viewer' });
    expect((await joinPrivateRoom(request('/membership', payload), members, invites)).status).toBe(403);
    const viewerRequest = request('/invite', { role: 'editor' }, cookieFrom(joined));
    expect((await inviteResponse(viewerRequest, members, invites)).status).toBe(403);
  });

  it('retains invitations on failed writes and rejects expired or wrong-room invitations', async () => {
    const { members, invites, failWrites, storage } = setup();
    await bootstrapPrivateRoom(request('/bootstrap'), members);
    const invite = (await invites.create('editor', 1000))!;
    const other = setup();
    expect(await other.invites.redeem(invite.token, 1001)).toBeUndefined();
    expect(await invites.redeem(invite.token, invite.expiresAt)).toBeUndefined();
    failWrites(true);
    await expect(invites.redeem(invite.token, 1001)).rejects.toThrow('Storage unavailable');
    failWrites(false);
    const recoveredMembers = new RoomMembers(storage);
    const recovered = new PrivateInvites(storage, recoveredMembers);
    expect(await recovered.redeem(invite.token, 1001)).toMatchObject({ member: { role: 'editor' } });
    expect(await recovered.redeem(invite.token, 1001)).toBeUndefined();
  });
});
