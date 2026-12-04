import { describe, expect, it, vi } from 'vitest';
import { weightCacheFixture } from './model-weight-cache-fixture';

describe('Shared model disk discovery', () => {
  it.each(['C:/Paint/models', undefined, 42])(
    'accepts validated sizes and an optional directory: %j',
    async (directory) => {
      const f = weightCacheFixture();
      const sizes = { video: 4, photo: 0 };
      f.fetch.mockResolvedValue(Response.json({ version: 1, sizes, directory, unrelated: true }));
      expect(await f.api.detectModelStorage()).toEqual({
        version: 1,
        sizes,
        directory: typeof directory === 'string' ? directory : undefined,
      });
      expect(f.fetch).toHaveBeenCalledExactlyOnceWith(
        '/paint/models/status',
        expect.objectContaining({
          cache: 'no-store',
          headers: { 'X-Paint-Model-Cache': '1' },
        }),
      );
      expect(f.open).not.toHaveBeenCalled();
    },
  );

  it.each([
    null,
    'status',
    {},
    { version: 2, sizes: {} },
    { version: 1, sizes: null },
    { version: 1, sizes: [] },
    { version: 1, sizes: 'invalid' },
    { version: 1, sizes: { video: -1 } },
    { version: 1, sizes: { video: '4' } },
    { version: 1, sizes: { video: Number.NaN } },
    { version: 1, sizes: { video: Number.POSITIVE_INFINITY } },
  ])('rejects malformed disk metadata: %j', async (metadata) => {
    const f = weightCacheFixture();
    const response = new Response(null);
    vi.spyOn(response, 'json').mockResolvedValue(metadata);
    f.fetch.mockResolvedValue(response);
    expect(await f.api.detectModelStorage()).toBeNull();
    expect(f.open).not.toHaveBeenCalled();
  });

  it.each(['before', 'response', 'json'])('propagates cancellation at the %s boundary', async (stage) => {
    const f = weightCacheFixture();
    const controller = new AbortController();
    const reason = new DOMException('Stop discovery', 'AbortError');
    const response = Response.json({ version: 1, sizes: {} });
    const cancel = vi.spyOn(response.body!, 'cancel');
    const json = response.json.bind(response);
    vi.spyOn(response, 'json').mockImplementation(async () => {
      const metadata: unknown = await json();
      if (stage === 'json') controller.abort(reason);
      return metadata;
    });
    f.fetch.mockImplementation(async () => {
      if (stage === 'response') controller.abort(reason);
      return response;
    });
    if (stage === 'before') controller.abort(reason);
    await expect(f.api.detectModelStorage(controller.signal)).rejects.toBe(reason);
    expect(f.fetch).toHaveBeenCalledTimes(stage === 'before' ? 0 : 1);
    expect(cancel).toHaveBeenCalledTimes(stage === 'response' ? 1 : 0);
    expect(f.open).not.toHaveBeenCalled();
  });

  it.each(['network', 'json', 'HTTP'])('falls back safely after %s failure', async (failure) => {
    const f = weightCacheFixture();
    if (failure === 'network') f.fetch.mockRejectedValue(new Error('Offline'));
    else f.fetch.mockResolvedValue(new Response('{invalid', { status: failure === 'HTTP' ? 503 : 200 }));
    expect(await f.api.detectModelStorage()).toBeNull();
    expect(f.open).not.toHaveBeenCalled();
  });
});
