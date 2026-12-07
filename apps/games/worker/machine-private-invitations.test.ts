import { describe, expect, it } from 'vitest';
import { PrivateInvites } from './machine-private-invites.ts';
import { revokeInvitationsResponse } from './machine-private-invite-http.ts';
import { privateRoomRoute } from './machine-private-path.ts';
import { RoomMembers } from './machine-room-members.ts';
import type { RoomStorage } from './machine-room-storage.ts';

const origin = 'https://games.example.test';
const path = '/games/ws/machine-private/' + 'a'.repeat(24) + '/revoke-invitations';

function fixture() {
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
  return { storage, members, invites, failWrites: () => (fail = true) };
}

function request(token = '', site = origin, method = 'POST') {
  return new Request(origin + path, {
    method,
    headers: { Origin: site, Cookie: 'kinetic_member_v1=' + token },
  });
}

describe('Kinetic private invitation revocation', () => {
  it('routes the private owner action and not public or malformed rooms', () => {
    expect(privateRoomRoute(path)).toEqual({ room: 'a'.repeat(24), action: '/revoke-invitations' });
    expect(privateRoomRoute(path.replace('machine-private', 'machine'))).toBeUndefined();
    expect(privateRoomRoute(path + '/extra')).toBeUndefined();
  });

  it('invalidates both roles durably without changing existing membership, and permits new invitations', async () => {
    const { storage, members, invites } = fixture();
    const owner = await members.issue('owner');
    const accepted = await members.issue('editor');
    const editor = await invites.create('editor');
    const viewer = await invites.create('viewer');
    const response = await revokeInvitationsResponse(request(owner.token), members, invites);
    expect(response.status).toBe(204);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    const restartedMembers = new RoomMembers(storage);
    const restarted = new PrivateInvites(storage, restartedMembers);
    expect(await restarted.redeem(editor?.token)).toBeUndefined();
    expect(await restarted.redeem(viewer?.token)).toBeUndefined();
    expect(await restartedMembers.authenticate(accepted.token)).toEqual(accepted.member);
    expect(await restartedMembers.authenticate(owner.token)).toEqual(owner.member);
    expect((await revokeInvitationsResponse(request(owner.token), restartedMembers, restarted)).status).toBe(204);
    const replacement = await restarted.create('viewer');
    expect((await restarted.redeem(replacement?.token))?.member.role).toBe('viewer');
  });

  it('rejects missing credentials, editors, viewers, foreign origins and non-POST requests', async () => {
    const { members, invites } = fixture();
    const owner = await members.issue('owner');
    const editor = await members.issue('editor');
    const viewer = await members.issue('viewer');
    const invite = await invites.create('viewer');
    const denied = [
      request(),
      request(editor.token),
      request(viewer.token),
      request(owner.token, 'https://other.example.test'),
      request(owner.token, origin, 'GET'),
    ];
    for (const attempt of denied) {
      expect((await revokeInvitationsResponse(attempt, members, invites)).status).toBe(403);
    }
    expect((await invites.redeem(invite?.token))?.member.role).toBe('viewer');
  });

  it('does not report success when the durable revocation write fails', async () => {
    const { storage, members, invites, failWrites } = fixture();
    const owner = await members.issue('owner');
    const invitation = await invites.create('editor');
    failWrites();
    await expect(revokeInvitationsResponse(request(owner.token), members, invites)).rejects.toThrow(
      'Storage unavailable',
    );
    const stored = new PrivateInvites(storage, new RoomMembers(storage));
    await expect(stored.redeem(invitation?.token)).rejects.toThrow('Storage unavailable');
  });
});
