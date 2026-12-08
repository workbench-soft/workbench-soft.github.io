import { afterEach, describe, expect, it, vi } from 'vitest';
import { verifyProfileAvailability } from './kinetic-release-profile.ts';

const origin = new URL('https://games.example.test');
const headers = { 'Cache-Control': 'no-store' };
afterEach(() => vi.unstubAllGlobals());

describe('Read-only release profile availability', () => {
  it('accepts disabled and signed-out probes without sending credentials', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ disabled: true }, { headers }))
      .mockResolvedValueOnce(Response.json({ profileId: null }, { headers }));
    vi.stubGlobal('fetch', fetcher);
    expect(await verifyProfileAvailability(origin)).toBe('disabled');
    expect(await verifyProfileAvailability(origin)).toBe('signed-out');
    const [url, init] = fetcher.mock.calls[0];
    expect(String(url)).toBe(origin.origin + '/games/profile/kinetic/read');
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Cookie')).toBeNull();
  });

  it('rejects unavailable, credential-issuing and malformed responses', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ disabled: true }, { headers: { ...headers, 'Set-Cookie': 'unexpected' } }))
      .mockResolvedValueOnce(Response.json({ profileId: 'unexpected' }, { headers }));
    vi.stubGlobal('fetch', fetcher);
    await expect(verifyProfileAvailability(origin)).rejects.toThrow('Profile availability HTTP');
    await expect(verifyProfileAvailability(origin)).rejects.toThrow('does not issue credentials');
    await expect(verifyProfileAvailability(origin)).rejects.toThrow(/Expected values to be strictly deep-equal/);
  });
});
