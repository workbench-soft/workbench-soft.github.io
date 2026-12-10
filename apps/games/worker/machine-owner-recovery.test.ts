import { describe, expect, it } from 'vitest';
import { RoomMembers } from './machine-room-members.ts';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { PROFILE_COOKIE } from './machine-profile-credential.ts';
import { linkProfile } from './machine-profile-delivery-record.ts';
import { DeliveryStorage, PROFILE } from './machine-profile-delivery-fixture.ts';
import { ownerRecoveryResponse } from './machine-owner-recovery.ts';
import { privateRoomRoute } from './machine-private-path.ts';

const site = 'https://games.example.test';
const room = '/games/ws/machine-private/' + 'a'.repeat(24);

async function fixture() {
  const storage = new DeliveryStorage();
  const members = new RoomMembers(storage);
  const owner = await members.issue('owner');
  const editor = await members.issue('editor');
  const sessions = new ProfileSessions(new DeliveryStorage());
  const token = (await sessions.create())!;
  const revoked: string[] = [];
  const recover = (input: Request) =>
    ownerRecoveryResponse(
      input,
      members,
      storage,
      (credential) => sessions.authenticate(credential.token),
      (id) => revoked.push(id),
    );
  return { storage, members, owner, editor, token, sessions, revoked, recover };
}

function request(profileToken?: string, member?: string, origin = site, method = 'POST') {
  const cookies = [
    ...(member ? ['kinetic_member_v1=' + member] : []),
    ...(profileToken ? [PROFILE_COOKIE + '=' + PROFILE + '.' + profileToken] : []),
  ];
  return new Request(site + room + '/owner-recover', {
    method,
    headers: { Origin: origin, Cookie: cookies.join('; ') },
  });
}

describe('Kinetic owner recovery through a linked guest profile', () => {
  it('routes only the private owner-recover action', () => {
    expect(privateRoomRoute(room + '/owner-recover')).toEqual({ room: 'a'.repeat(24), action: '/owner-recover' });
    expect(privateRoomRoute(room + '/owner-recover/x')).toBeUndefined();
  });

  it('rotates the owner token for the linked profile and revokes sockets of the lost cookie', async () => {
    const { storage, members, owner, token, revoked, recover } = await fixture();
    await linkProfile(storage, owner.member.participantId, PROFILE);
    const response = await recover(request(token, 'f'.repeat(64)));
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(owner.member);
    const cookie = response.headers.get('Set-Cookie')!;
    expect(cookie).toContain('Path=' + room + ';');
    expect(cookie).toContain('HttpOnly; Secure; SameSite=Strict');
    const fresh = /kinetic_member_v1=([a-f0-9]{64})/.exec(cookie)![1];
    expect(await members.authenticate(owner.token)).toBeUndefined();
    const restarted = new RoomMembers(storage);
    expect(await restarted.authenticate(fresh)).toEqual(owner.member);
    expect(revoked).toEqual([owner.member.participantId]);
    expect((await restarted.roster()).filter((member) => member.role === 'owner')).toHaveLength(1);
  });

  it('refuses an unlinked owner, a profile linked to another participant and invalid sessions', async () => {
    const { storage, members, owner, editor, token, recover, revoked } = await fixture();
    expect((await recover(request(token))).status).toBe(403);
    await linkProfile(storage, editor.member.participantId, PROFILE);
    expect((await recover(request(token))).status).toBe(403);
    expect((await recover(request('d'.repeat(64)))).status).toBe(403);
    expect((await recover(request())).status).toBe(403);
    expect((await recover(request(token, undefined, 'https://other.test'))).status).toBe(403);
    expect((await recover(request(token, undefined, site, 'GET'))).status).toBe(403);
    expect(await members.authenticate(owner.token)).toEqual(owner.member);
    expect(revoked).toEqual([]);
  });

  it('keeps an authenticated member unchanged and reports a room without an owner', async () => {
    const { storage, owner, editor, token, recover } = await fixture();
    await linkProfile(storage, owner.member.participantId, PROFILE);
    expect((await recover(request(token, editor.token))).status).toBe(409);
    expect((await recover(request(token, owner.token))).status).toBe(409);
    const empty = new DeliveryStorage();
    const ownerless = new RoomMembers(empty);
    await ownerless.issue('editor');
    const sessions = new ProfileSessions(new DeliveryStorage());
    const secret = (await sessions.create())!;
    const response = await ownerRecoveryResponse(
      request(secret),
      ownerless,
      empty,
      (credential) => sessions.authenticate(credential.token),
      () => undefined,
    );
    expect(response.status).toBe(404);
  });
});
