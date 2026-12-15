import { describe, expect, it, vi } from 'vitest';
import { verifySoundtrackCdn } from './kinetic-soundtrack-cdn.ts';

const tracks = Array.from({ length: 24 }, (_, index) => [
  'track-' + index + '-v1.123456789abc.m4a',
  'track-' + index + '-v2.abcdef123456.m4a',
]).flat();
const origin = 'https://games.workbench-soft.com';
const headers = { 'access-control-allow-origin': origin };
const manifest = (names = tracks) =>
  new Response(JSON.stringify({ menu: names.slice(0, 12), workshop: names.slice(12) }), { headers });

describe('Production campaign soundtrack CDN', () => {
  it('checks the complete manifest and a representative track from each campaign', async () => {
    const fetcher = vi.fn<typeof fetch>().mockImplementation(async (input, init) => {
      const requestHeaders = new Headers(init?.headers);
      expect(requestHeaders.get('Origin')).toBe(origin);
      if (String(input).endsWith('playlist.json')) return manifest();
      expect(requestHeaders.get('Range')).toBe('bytes=0-0');
      return new Response('x', { status: 206, headers });
    });
    const result = await verifySoundtrackCdn(fetcher);
    expect(result.recordings).toBe(48);
    expect(result.campaigns.map(({ tracks: campaignTracks }) => campaignTracks.length)).toEqual([10, 10, 10, 10, 8]);
    expect(fetcher).toHaveBeenCalledTimes(6);
  });

  it('rejects a manifest that has lost recordings', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(manifest(tracks.slice(0, 46)));
    await expect(verifySoundtrackCdn(fetcher)).rejects.toThrow('48 recordings');
  });

  it('rejects incomplete pairs before probing tracks even with 48 recordings', async () => {
    const names = [...tracks.slice(0, 47), 'unpaired-v2.abcdef123456.m4a'];
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(manifest(names));
    await expect(verifySoundtrackCdn(fetcher)).rejects.toThrow('Soundtrack takes do not form complete pairs');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('rejects recordings without cross-origin access even if the manifest is public', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockImplementation(async (input) =>
        String(input).endsWith('playlist.json') ? manifest() : new Response('x', { status: 206 }),
      );
    await expect(verifySoundtrackCdn(fetcher)).rejects.toThrow('Soundtrack CORS');
  });

  it('rejects inaccessible cross-origin music', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}'));
    await expect(verifySoundtrackCdn(fetcher)).rejects.toThrow('Soundtrack CORS');
  });

  it('rejects a missing recording even when its manifest is valid', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockImplementation(async (input) =>
        String(input).endsWith('playlist.json') ? manifest() : new Response(null, { status: 404, headers }),
      );
    await expect(verifySoundtrackCdn(fetcher)).rejects.toThrow('Soundtrack HTTP 404');
  });
});
