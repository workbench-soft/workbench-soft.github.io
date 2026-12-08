import { afterEach, describe, expect, it, vi } from 'vitest';
import { verifyAssets } from './kinetic-release-http.ts';
import { kineticReleaseMeta, markKineticRelease } from './kinetic-release-markup.ts';

const origin = new URL('https://games.example.test');
const commit = 'a'.repeat(40);
const entry = '/games/_astro/kinetic.example.js';
const second = '/games/_astro/other.example.js';
const html = (sha: string | null, scripts = [entry]) =>
  markKineticRelease('<head></head>' + scripts.map((src) => '<script src="' + src + '"></script>').join(''), sha);
const page = (body: string) => new Response(body, { headers: { 'Content-Type': 'text/html' } });
const asset = () => new Response('export {}', { headers: { 'Content-Type': 'application/javascript' } });

afterEach(() => vi.unstubAllGlobals());

describe('Kinetic release HTML consistency', () => {
  it('stamps a build identity without inventing a local commit', () => {
    expect(html(null)).toContain(kineticReleaseMeta(null));
    expect(html(commit)).toContain('content="' + commit + '"');
    expect(() => markKineticRelease('<head></head>', 'invalid')).toThrow('Invalid release commit');
    expect(() => markKineticRelease(html(commit), commit)).toThrow('Invalid Kinetic entry HTML');
  });

  it('rejects stale entry HTML even if a newer release marker was served', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(page(html('b'.repeat(40))));
    vi.stubGlobal('fetch', fetcher);
    await expect(verifyAssets(origin, commit)).rejects.toThrow('HTML does not match the release marker');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('allows a bounded wait for a stamped older page, then verifies the matching assets', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(page(html('b'.repeat(40))))
      .mockResolvedValueOnce(page(html(commit)))
      .mockResolvedValueOnce(asset());
    vi.stubGlobal('fetch', fetcher);
    await expect(verifyAssets(origin, commit, '/games/kinetic-profile/', 5000)).resolves.toBeUndefined();
    expect(fetcher.mock.calls.map(([url]) => String(url))).toEqual([
      origin.origin + '/games/kinetic-profile/',
      origin.origin + '/games/kinetic-profile/',
      origin.origin + entry,
    ]);
  });

  it('does not retry malformed unstamped pages even when propagation waiting is enabled', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(page('<head></head>'));
    vi.stubGlobal('fetch', fetcher);
    await expect(verifyAssets(origin, commit, '/games/kinetic-profile/', 5000)).rejects.toThrow(
      'observed missing',
    );
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('requires every referenced compiled script from the canonical page', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(page(html(commit, [entry, second, entry])))
      .mockResolvedValueOnce(asset())
      .mockResolvedValueOnce(new Response(null, { status: 404 }));
    vi.stubGlobal('fetch', fetcher);
    await expect(verifyAssets(origin, commit)).rejects.toThrow('Compiled JavaScript HTTP 404: ' + second);
    expect(fetcher.mock.calls.map(([url]) => String(url))).toEqual([
      origin.origin + '/games/kinetic/',
      origin.origin + entry,
      origin.origin + second,
    ]);
  });

  it('checks the standalone deletion page against the same release', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(page(html(commit)))
      .mockResolvedValueOnce(asset());
    vi.stubGlobal('fetch', fetcher);
    await expect(verifyAssets(origin, commit, '/games/kinetic-profile/')).resolves.toBeUndefined();
    expect(fetcher.mock.calls.map(([url]) => String(url))).toEqual([
      origin.origin + '/games/kinetic-profile/',
      origin.origin + entry,
    ]);
  });

  it('accepts matching local HTML with available assets', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(page(html(null)))
      .mockResolvedValueOnce(asset());
    vi.stubGlobal('fetch', fetcher);
    await expect(verifyAssets(origin, null)).resolves.toBeUndefined();
  });
});
