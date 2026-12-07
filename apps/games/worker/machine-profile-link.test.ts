import { describe, expect, it } from 'vitest';
import { RoomMembers } from './machine-room-members.ts';
import { profileLinkResponse } from './machine-profile-link.ts';
import { internalProfileResponse, PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { ProfileProgress } from './machine-profile-progress.ts';
import { PROFILE_COOKIE } from './machine-profile-credential.ts';
import { readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { DeliveryStorage, PROFILE, earned } from './machine-profile-delivery-fixture.ts';

describe('Room-to-profile authorization', () => {
  it('requires both credentials and never trusts a supplied actor or profile ID', async () => {
    const storage = new DeliveryStorage();
    const members = new RoomMembers(storage);
    const editor = await members.issue('editor');
    const viewer = await members.issue('viewer');
    const profile = new ProfileSessions(new DeliveryStorage());
    const token = (await profile.create())!;
    const site = 'https://games.example.test';
    const req = (member: string, secret = token, origin = site) =>
      new Request(site + '/games/ws/machine/' + 'a'.repeat(24) + '/profile-link', {
        method: 'POST',
        headers: {
          Origin: origin,
          Cookie: 'kinetic_member_v1=' + member + '; ' + PROFILE_COOKIE + '=' + PROFILE + '.' + secret,
        },
        body: JSON.stringify({ actor: viewer.member.participantId, profileId: 'c'.repeat(32), credits: [4] }),
      });
    const link = (request: Request) =>
      profileLinkResponse(request, members, storage, (credential) => profile.authenticate(credential.token));
    expect((await link(req(viewer.token))).status).toBe(403);
    expect((await link(req(editor.token, 'd'.repeat(64)))).status).toBe(403);
    expect((await link(req(editor.token, token, 'https://foreign.test'))).status).toBe(403);
    expect(await readProfileDeliveries(storage)).toEqual([]);
    const stale = new Request(req(editor.token), {
      method: 'POST',
      body: JSON.stringify({ expectedProfileId: 'c'.repeat(32) }),
    });
    expect((await link(stale)).status).toBe(409);
    expect(await readProfileDeliveries(storage)).toEqual([]);
    const linked = await link(req(editor.token));
    expect(linked.status).toBe(200);
    expect(await linked.json()).toEqual({ profileId: PROFILE, status: 'linked', pending: true });
    expect(await readProfileDeliveries(storage)).toMatchObject([
      { actor: editor.member.participantId, profileId: PROFILE },
    ]);
  });

  it('accepts only internal credit delivery to an existing profile, even after sign-out', async () => {
    const storage = new DeliveryStorage();
    const sessions = new ProfileSessions(storage);
    const progress = new ProfileProgress(storage);
    const deliver = (origin: string) =>
      internalProfileResponse(
        new Request(origin + '/credit', { method: 'POST', body: JSON.stringify(earned([3])) }),
        storage,
        sessions,
        progress,
      );
    expect((await deliver(PROFILE_INTERNAL_ORIGIN)).status).toBe(404);
    const token = (await sessions.create())!;
    expect((await deliver('https://games.example.test')).status).toBe(403);
    expect((await progress.read()).completed).toEqual([]);
    await sessions.signOut(token);
    expect((await deliver(PROFILE_INTERNAL_ORIGIN)).status).toBe(204);
    expect((await progress.read()).completed).toEqual([3]);
  });
});
