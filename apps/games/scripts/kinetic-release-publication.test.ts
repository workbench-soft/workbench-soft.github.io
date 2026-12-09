import { afterEach, describe, expect, it, vi } from 'vitest';
import { verifyPublicationBoundary } from './kinetic-release-publication.ts';

const origin = new URL('https://games.example.test');
const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
const response = (status: number, value = { error: 'Not found' }) => Response.json(value, { status, headers });
afterEach(() => vi.unstubAllGlobals());

describe('Read-only publication release boundary', () => {
  it.each(['enabled', 'disabled'] as const)('verifies %s owner access and disabled community', async (state) => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(response(state === 'enabled' ? 403 : 404))
      .mockResolvedValueOnce(response(404))
      .mockResolvedValueOnce(Response.json({ disabled: true }, { headers }))
      .mockResolvedValueOnce(response(404));
    vi.stubGlobal('fetch', fetcher);
    await verifyPublicationBoundary(origin, state);
    expect(fetcher.mock.calls.map(([url]) => new URL(String(url)).pathname)).toEqual([
      '/games/profile/kinetic/custom-availability',
      '/games/profile/kinetic/custom-shared-read',
      '/games/profile/kinetic/community-list',
      '/games/profile/kinetic/community-moderator-ready',
    ]);
    for (const [, init] of fetcher.mock.calls) {
      expect(init?.credentials).toBe('omit');
      expect(new Headers(init?.headers).get('Cookie')).toBeNull();
      expect(init?.body).toBe('{}');
    }
  });

  it('rejects an unexpectedly available anonymous owner action', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValueOnce(response(200)));
    await expect(verifyPublicationBoundary(origin, 'enabled')).rejects.toThrow('Publication boundary');
  });

  it('rejects an enabled community catalog', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(response(404))
      .mockResolvedValueOnce(response(404))
      .mockResolvedValueOnce(Response.json({ listings: [] }, { headers }));
    vi.stubGlobal('fetch', fetcher);
    const result = verifyPublicationBoundary(origin, 'disabled');
    await expect(result).rejects.toThrow('Expected values to be strictly deep-equal');
  });
});
