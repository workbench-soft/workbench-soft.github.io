import { describe, expect, it, vi } from 'vitest';
import { membershipResponse } from './machine-member-admission.ts';
import { crowd, membership, memberRequest, PUBLIC_ROOM } from './machine-membership-fixture.ts';
import { PARTICIPANT_LIMIT } from './machine-member-capability.ts';

const JOIN = PUBLIC_ROOM + '/membership';

describe('Joining a public room', () => {
  it('gives a new visitor an editor place, never ownership', async () => {
    const { members } = membership();
    const response = await membershipResponse(memberRequest(JOIN), members, crowd(0));
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ role: 'editor' });
    expect(response.headers.get('Set-Cookie')).toContain(
      '; Path=' + PUBLIC_ROOM + '; HttpOnly; Secure; SameSite=Strict',
    );
  });

  it('refuses a forged cookie, another site and another method without a new place', async () => {
    const { members } = membership();
    for (const options of [
      { token: 'f'.repeat(64) },
      { token: 'short' },
      { origin: 'https://other.test' },
      { method: 'GET' },
    ])
      expect((await membershipResponse(memberRequest(JOIN, options), members, crowd(0))).status).toBe(403);
    expect(await members.roster()).toEqual([]);
  });

  it('stops at the participant limit, also when the last place goes meanwhile', async () => {
    const { members } = membership();
    const ask = () => membershipResponse(memberRequest(JOIN), members, crowd(0));
    const issue = vi.spyOn(members, 'issue');
    issue.mockRejectedValueOnce(new Error('Kinetic room membership limit reached'));
    expect((await ask()).status).toBe(429);
    issue.mockRejectedValueOnce(new Error('disk'));
    await expect(ask()).rejects.toThrow('disk');
    for (let index = 0; index < PARTICIPANT_LIMIT; index++) expect((await ask()).status).toBe(201);
    expect((await ask()).status).toBe(429);
  });
});

describe('Room member registry', () => {
  it('refuses an unknown role and a limit outside its range', async () => {
    const { members } = membership();
    await expect(members.issue('admin' as 'editor')).rejects.toThrow('Invalid Kinetic room role');
    for (const limit of [0, 1.5, 1e9])
      await expect(members.issue('editor', undefined, limit)).rejects.toThrow('Invalid Kinetic room membership limit');
    expect(await members.roster()).toEqual([]);
  });

  it('replaces only the token of the named member', async () => {
    const { members } = membership();
    const [first, second] = [await members.issue('owner'), await members.issue('editor')];
    expect(await members.rotate('nobody')).toBeUndefined();
    const next = (await members.rotate(first.member.participantId))!;
    expect(next.member).toEqual(first.member);
    expect(await members.authenticate(first.token)).toBeUndefined();
    expect(await members.authenticate(next.token)).toEqual(first.member);
    expect(await members.authenticate(second.token)).toEqual(second.member);
  });
});
