import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mergedPrs } from '../../scripts/code-stats/github';

const request = vi.fn<typeof fetch>();
const result = () => Response.json({ data: { search: { issueCount: 7 } } });

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv('CODE_STATS_TOKEN', 'test-only-token');
  vi.stubGlobal('fetch', request);
  request.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

it.each([429, 500, 503])('retries HTTP %i with bounded backoff and closes discarded bodies', async (status) => {
  const cancel = vi.fn();
  const response = () => new Response(new ReadableStream({ cancel }), { status });
  request.mockResolvedValueOnce(response()).mockResolvedValueOnce(response()).mockResolvedValueOnce(result());
  const pending = mergedPrs('2026-12-01');

  await vi.advanceTimersByTimeAsync(999);
  expect(request).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  expect(request).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(1999);
  expect(request).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(1);

  await expect(pending).resolves.toBe(7);
  expect(request).toHaveBeenCalledTimes(3);
  expect(cancel).toHaveBeenCalledTimes(2);
  expect(request).toHaveBeenLastCalledWith(
    'https://api.github.com/graphql',
    expect.objectContaining({
      method: 'POST',
      signal: expect.any(AbortSignal),
      headers: expect.objectContaining({ authorization: 'bearer test-only-token', accept: 'application/json' }),
    }),
  );
});

it('fails after the third transient response', async () => {
  request.mockImplementation(async () => Response.json({ errors: ['unavailable'] }, { status: 503 }));
  const pending = expect(mergedPrs('2026-12-01')).rejects.toThrow('GitHub API 503');
  await vi.runAllTimersAsync();
  await pending;
  expect(request).toHaveBeenCalledTimes(3);
});

it.each([
  ['authentication failure', () => Response.json({ message: 'unauthorized' }, { status: 401 }), 'GitHub API 401'],
  ['GraphQL errors', () => Response.json({ errors: ['denied'] }), 'GitHub API 200'],
  ['missing data', () => Response.json({}), 'GitHub API 200'],
  ['HTML response', () => new Response('<html>unavailable</html>'), 'expected a JSON response'],
])('fails on %s without retrying', async (_name, response, message) => {
  request.mockResolvedValueOnce(response());
  await expect(mergedPrs('2026-12-01')).rejects.toThrow(message);
  expect(request).toHaveBeenCalledTimes(1);
});

it('returns a successful query without delaying or retrying', async () => {
  request.mockResolvedValueOnce(result());
  await expect(mergedPrs('2026-12-01')).resolves.toBe(7);
  expect(request).toHaveBeenCalledTimes(1);
  expect(vi.getTimerCount()).toBe(0);
});
