import { afterEach, describe, expect, it, vi } from 'vitest';
import { verifyAssets, verifyRelease } from './kinetic-release-http.ts';

vi.mock('node:timers/promises', () => ({
  setTimeout: (milliseconds: number) => new Promise<void>((resolve) => setTimeout(resolve, milliseconds)),
}));

const origin = new URL('https://games.example.test');
const commit = 'a'.repeat(40);

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('Kinetic release propagation', () => {
  it('retries a temporarily unavailable marker and requires the expected commit', async () => {
    vi.useFakeTimers();
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ schemaVersion: 1, commit: 'b'.repeat(40) }))
      .mockResolvedValueOnce(Response.json({ schemaVersion: 1, commit }));
    vi.stubGlobal('fetch', fetcher);
    await Promise.all([expect(verifyRelease(origin, commit)).resolves.toBe(commit), vi.advanceTimersByTimeAsync(2000)]);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it('checks the asset after an unavailable canonical page recovers', async () => {
    vi.useFakeTimers();
    const body = `<meta name="kinetic-release" content="${commit}"><script src="/games/_astro/entry.js"></script>`;
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(body, { headers: { 'content-type': 'text/html' } }))
      .mockResolvedValueOnce(new Response('export {}', { headers: { 'content-type': 'application/javascript' } }));
    vi.stubGlobal('fetch', fetcher);
    await Promise.all([
      expect(verifyAssets(origin, commit, '/games/kinetic/', 2500)).resolves.toBeUndefined(),
      vi.advanceTimersByTimeAsync(1000),
    ]);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it.each([404, 503])('retries a compiled script returning HTTP %s after the stamped page arrives', async (status) => {
    vi.useFakeTimers();
    const body = `<meta name="kinetic-release" content="${commit}"><script src="/games/_astro/entry.js"></script>`;
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(body, { headers: { 'content-type': 'text/html' } }))
      .mockResolvedValueOnce(new Response(null, { status }))
      .mockResolvedValueOnce(new Response('export {}', { headers: { 'content-type': 'application/javascript' } }));
    vi.stubGlobal('fetch', fetcher);
    await Promise.all([
      expect(verifyAssets(origin, commit, '/games/kinetic/', 2500)).resolves.toBeUndefined(),
      vi.advanceTimersByTimeAsync(1000),
    ]);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it('fails a missing compiled script when the propagation window ends', async () => {
    vi.useFakeTimers();
    const body = `<meta name="kinetic-release" content="${commit}"><script src="/games/_astro/entry.js"></script>`;
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(body, { headers: { 'content-type': 'text/html' } }))
      .mockImplementation(async () => new Response(null, { status: 404 }));
    vi.stubGlobal('fetch', fetcher);
    await Promise.all([
      expect(verifyAssets(origin, commit, '/games/kinetic/', 2500)).rejects.toThrow('Compiled JavaScript HTTP 404'),
      vi.advanceTimersByTimeAsync(30000),
    ]);
    expect(fetcher).toHaveBeenCalledTimes(4);
  });

  it('stops waiting on a permanently unavailable canonical page', async () => {
    vi.useFakeTimers();
    const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => new Response(null, { status: 503 }));
    vi.stubGlobal('fetch', fetcher);
    await Promise.all([
      expect(verifyAssets(origin, commit, '/games/kinetic/', 2500)).rejects.toThrow('HTTP 503'),
      vi.advanceTimersByTimeAsync(30000),
    ]);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it('fails immediately if the release marker is forbidden', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 403 }));
    vi.stubGlobal('fetch', fetcher);
    await expect(verifyRelease(origin, commit)).rejects.toThrow('HTTP 403');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
