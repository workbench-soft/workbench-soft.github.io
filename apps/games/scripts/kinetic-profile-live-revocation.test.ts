import { describe, expect, it, vi } from 'vitest';
import { verifyProfileRevocation } from './kinetic-profile-live-revocation.ts';

const id = 'a'.repeat(32);
const original = 'kinetic_profile_v1=' + id + '.' + 'b'.repeat(64);
const second = 'kinetic_profile_v1=' + id + '.' + 'c'.repeat(64);
const code = id + '.' + 'd'.repeat(64);
const unused = id + '.' + 'e'.repeat(64);
const issue = (cookie: string) =>
  Response.json({ profileId: id }, { status: 201, headers: { 'Set-Cookie': cookie } });
const deleted = () =>
  Response.json({ status: 'deletion-requested' }, { status: 202, headers: { 'Set-Cookie': 'Max-Age=0' } });
const denied = () => new Response(null, { status: 403 });
type Post = Parameters<typeof verifyProfileRevocation>[0];

describe('Disposable profile activation smoke', () => {
  it('creates only one profile and checks both devices and the unused transfer', async () => {
    const post = vi
      .fn<Post>()
      .mockResolvedValueOnce(issue(original))
      .mockResolvedValueOnce(Response.json({ profileId: id, deletionEnabled: true }))
      .mockResolvedValueOnce(Response.json({ code }))
      .mockResolvedValueOnce(issue(second))
      .mockResolvedValueOnce(Response.json({ code: unused }))
      .mockResolvedValueOnce(deleted())
      .mockResolvedValueOnce(denied())
      .mockResolvedValueOnce(denied())
      .mockResolvedValueOnce(denied());
    await verifyProfileRevocation(post);
    expect(post.mock.calls).toEqual([
      ['create'],
      ['read', undefined, original],
      ['transfer', { expectedProfileId: id }, original],
      ['redeem', { code }],
      ['transfer', { expectedProfileId: id }, original],
      ['delete', { expectedProfileId: id, confirm: true }, original],
      ['read', undefined, original],
      ['read', undefined, second],
      ['redeem', { code: unused }],
    ]);
  });

  it('requests cleanup of only the issued profile when a pre-deletion check fails', async () => {
    const post = vi.fn<Post>().mockResolvedValueOnce(issue(original)).mockResolvedValueOnce(denied());
    post.mockResolvedValueOnce(deleted());
    await expect(verifyProfileRevocation(post)).rejects.toThrow('Read disposable profile');
    expect(post.mock.calls.at(-1)).toEqual(['delete', { expectedProfileId: id, confirm: true }, original]);
    expect(post).toHaveBeenCalledTimes(3);
  });

  it('does not retry creation or delete an unknown identity', async () => {
    const post = vi.fn<Post>().mockResolvedValueOnce(new Response(null, { status: 429 }));
    await expect(verifyProfileRevocation(post)).rejects.toThrow('Create disposable profile');
    expect(post.mock.calls).toEqual([['create']]);
  });
});
