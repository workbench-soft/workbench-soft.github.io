import { describe, expect, it, vi } from 'vitest';
import { modelDownloadFeedback } from '../../public/paint/modules/upscale-model-view.js';
import { runtimeCacheFixture, runtimePayloads } from './model-runtime-cache-fixture';

describe('Pinned runtime download progress', () => {
  it.each(['gzip', undefined])('uses exact decoded manifest lengths with encoding %j', async (encoding) => {
    const f = runtimeCacheFixture();
    f.fetch.mockImplementation(async (url) => {
      const bytes = runtimePayloads[url.slice(url.lastIndexOf('/') + 1)];
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(bytes.slice(0, 1));
          controller.enqueue(bytes.slice(1));
          controller.close();
        },
      });
      const headers = new Headers({ 'content-length': '1' });
      if (encoding) headers.set('content-encoding', encoding);
      return new Response(body, { headers });
    });
    const progress = vi.fn();
    const assets = await f.api.getRuntimeFiles(undefined, progress);
    const sizes = Object.values(runtimePayloads).map((bytes) => bytes.length);
    expect(progress.mock.calls).toEqual(
      sizes.flatMap((size) => [
        [1, size],
        [size, size],
      ]),
    );
    const rendered = progress.mock.calls.map(([received, total]) =>
      modelDownloadFeedback('Neural runtime', received, total),
    );
    expect(rendered.map((state) => state.downloadProgress)).toEqual(sizes.flatMap((size) => [1 / size, 1]));
    expect(Object.keys(assets)).toEqual(Object.keys(runtimePayloads));
    expect(f.cache.put).toHaveBeenCalledTimes(sizes.length);
  });
});
