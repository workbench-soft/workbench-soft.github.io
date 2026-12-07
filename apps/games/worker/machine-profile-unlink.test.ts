import { describe, expect, it } from 'vitest';
import { RoomMembers } from './machine-room-members.ts';
import { profileUnlinkResponse } from './machine-profile-unlink.ts';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { PROFILE_COOKIE } from './machine-profile-credential.ts';
import { linkProfile, readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { DeliveryStorage, PROFILE } from './machine-profile-delivery-fixture.ts';

describe('Workshop unlink authorization', () => {
  it('requires the correct active profile and editor, and never removes another member link', async () => {
    const storage = new DeliveryStorage();
    const members = new RoomMembers(storage);
    const editor = await members.issue('editor');
    const other = await members.issue('editor');
    const viewer = await members.issue('viewer');
    const sessions = new ProfileSessions(new DeliveryStorage());
    const token = (await sessions.create())!;
    const site = 'https://games.example.test';
    await linkProfile(storage, editor.member.participantId, PROFILE);
    await linkProfile(storage, other.member.participantId, PROFILE);
    const request = (member: string, expected = PROFILE, secret = token, origin = site) =>
      new Request(site + '/games/ws/machine/' + 'a'.repeat(24) + '/profile-unlink', {
        method: 'POST',
        headers: {
          Origin: origin,
          Cookie: 'kinetic_member_v1=' + member + '; ' + PROFILE_COOKIE + '=' + PROFILE + '.' + secret,
        },
        body: JSON.stringify({ expectedProfileId: expected }),
      });
    const unlink = (req: Request) =>
      profileUnlinkResponse(req, members, storage, (credential) => sessions.authenticate(credential.token));
    expect((await unlink(request(viewer.token))).status).toBe(403);
    expect((await unlink(request(editor.token, PROFILE, 'd'.repeat(64)))).status).toBe(403);
    expect((await unlink(request(editor.token, PROFILE, token, 'https://other.test'))).status).toBe(403);
    expect((await unlink(request(editor.token, 'c'.repeat(32)))).status).toBe(409);
    expect(await readProfileDeliveries(storage)).toHaveLength(2);
    expect(await (await unlink(request(editor.token))).json()).toEqual({ profileId: PROFILE, status: 'unlinked' });
    expect((await unlink(request(editor.token))).status).toBe(200);
    expect(await readProfileDeliveries(storage)).toMatchObject([
      { actor: other.member.participantId, profileId: PROFILE },
    ]);
  });
});
