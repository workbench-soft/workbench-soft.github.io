import { describe, expect, it } from 'vitest';
import { PrivateInvites } from './machine-private-invites.ts';
import { cancelInvitationResponse, invitationsResponse } from './machine-private-invite-manage.ts';
import { privateRoomRoute } from './machine-private-path.ts';
import { RoomMembers } from './machine-room-members.ts';
import { ListStorage as DeliveryStorage } from './machine-list-storage-fixture.ts';

const site = 'https://games.example.test';
const room = '/games/ws/machine-private/' + 'a'.repeat(24);
const post = (action: string, token: string, body?: object, origin = site) =>
  new Request(site + room + action, {
    method: 'POST',
    headers: { Origin: origin, Cookie: 'kinetic_member_v1=' + token },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

async function fixture() {
  const storage = new DeliveryStorage();
  const members = new RoomMembers(storage);
  const invites = new PrivateInvites(storage, members);
  const owner = await members.issue('owner');
  const editor = await members.issue('editor');
  return { storage, members, invites, owner, editor };
}

describe('Kinetic invitation listing and single cancellation', () => {
  it('routes both owner actions', () => {
    expect(privateRoomRoute(room + '/invitations')?.action).toBe('/invitations');
    expect(privateRoomRoute(room + '/cancel-invite')?.action).toBe('/cancel-invite');
  });

  it('lists unused invitations without tokens or hashes and cancels exactly one', async () => {
    const { storage, members, invites, owner } = await fixture();
    const first = (await invites.create('editor'))!;
    const second = (await invites.create('viewer'))!;
    const listed: { id: string; role: string }[] = await (
      await invitationsResponse(post('/invitations', owner.token), members, invites)
    ).json();
    expect(listed).toHaveLength(2);
    expect(listed.map((entry: { role: string }) => entry.role)).toEqual(['editor', 'viewer']);
    const raw = JSON.stringify(listed);
    expect(raw).not.toContain(first.token);
    expect(raw).not.toContain(second.token);
    for (const entry of listed) expect(Object.keys(entry).toSorted()).toEqual(['expiresAt', 'id', 'role']);
    const cancelled = await cancelInvitationResponse(
      post('/cancel-invite', owner.token, { id: listed[0].id }),
      members,
      invites,
    );
    expect(cancelled.status).toBe(204);
    const restarted = new PrivateInvites(storage, new RoomMembers(storage));
    expect(await restarted.redeem(first.token)).toBeUndefined();
    expect((await restarted.redeem(second.token))?.member.role).toBe('viewer');
  });

  it('reports an unknown, used or malformed invitation and leaves the rest', async () => {
    const { members, invites, owner } = await fixture();
    const kept = (await invites.create('editor'))!;
    for (const id of ['0'.repeat(16), 'not-an-id', 42, undefined]) {
      const response = await cancelInvitationResponse(post('/cancel-invite', owner.token, { id }), members, invites);
      expect(response.status).toBe(404);
    }
    expect((await invites.list()).length).toBe(1);
    expect((await invites.redeem(kept.token))?.member.role).toBe('editor');
  });

  it('refuses editors, missing cookies and foreign origins', async () => {
    const { members, invites, owner, editor } = await fixture();
    await invites.create('editor');
    const [id] = (await invites.list()).map((entry) => entry.id);
    expect((await invitationsResponse(post('/invitations', editor.token), members, invites)).status).toBe(403);
    expect((await invitationsResponse(post('/invitations', ''), members, invites)).status).toBe(403);
    const foreign = post('/invitations', owner.token, undefined, 'https://other.test');
    expect((await invitationsResponse(foreign, members, invites)).status).toBe(403);
    const editorCancel = post('/cancel-invite', editor.token, { id });
    expect((await cancelInvitationResponse(editorCancel, members, invites)).status).toBe(403);
    expect(await invites.list()).toHaveLength(1);
  });

  it('drops expired invitations from the list', async () => {
    const { invites } = await fixture();
    await invites.create('viewer', 0);
    expect(await invites.list(24 * 60 * 60 * 1000 + 1)).toEqual([]);
  });
});
