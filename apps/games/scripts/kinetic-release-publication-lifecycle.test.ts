import { describe, expect, it, vi } from 'vitest';
import { verifyPublicationLifecycle } from './kinetic-release-publication-lifecycle.ts';
import type { PublicationPost } from './kinetic-release-publication-share.ts';

const id = 'a'.repeat(32);
const cookie = 'kinetic_profile_v1=' + id + '.' + 'b'.repeat(64);
const created = () => Response.json({ profileId: id }, { status: 201, headers: { 'Set-Cookie': cookie } });
const deleted = () =>
  new Response(null, { status: 202, headers: { 'Set-Cookie': 'kinetic_profile_v1=; Max-Age=0' } });

describe('Disposable publication activation lifecycle', () => {
  it('cleans up the newly issued profile after a failed read', async () => {
    const post = vi
      .fn<PublicationPost>()
      .mockResolvedValueOnce(created())
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(deleted());
    await expect(verifyPublicationLifecycle(post)).rejects.toThrow('Read disposable profile');
    expect(post.mock.calls).toEqual([
      ['create'],
      ['read', undefined, cookie],
      ['delete', { expectedProfileId: id, confirm: true }, cookie],
    ]);
  });

  it('does not retry creation or delete without a newly issued identity', async () => {
    const post = vi.fn<PublicationPost>().mockResolvedValueOnce(new Response(null, { status: 429 }));
    await expect(verifyPublicationLifecycle(post)).rejects.toThrow('Create one disposable publication profile');
    expect(post.mock.calls).toEqual([['create']]);
  });
});
