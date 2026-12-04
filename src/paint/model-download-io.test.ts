import { describe, expect, it, vi } from 'vitest';
import { readModelResponse } from '../../public/paint/modules/model-response.js';
import { streamedResponse as stream, bodylessResponse as bodyless } from './model-download-fixture';

describe('Paint model response contracts', () => {
  it('uses the same bounded reader for cached responses without a signal or progress callback', async () => {
    expect(new Uint8Array(await readModelResponse(new Response(Uint8Array.of(1, 2))))).toEqual(Uint8Array.of(1, 2));
    const f = stream([[1, 2]]);
    await expect(readModelResponse(f.response, undefined, undefined, 1)).rejects.toThrow('size limit');
    expect(f.cancel).toHaveBeenCalledOnce();
    expect(f.body.locked).toBe(false);
  });

  it('collects streamed bytes once and reports bounded progress without credentials', async () => {
    const f = stream([[1, 2], [3]], { 'content-length': '3' }, 200, true);
    const progress = vi.fn();
    expect(new Uint8Array(await f.io.downloadBytes('https://model.test/weights', undefined, progress, 3))).toEqual(
      Uint8Array.of(1, 2, 3),
    );
    expect(progress.mock.calls).toEqual([
      [2, 3],
      [3, 3],
    ]);
    expect(f.fetch).toHaveBeenCalledWith(
      'https://model.test/weights',
      expect.objectContaining({ cache: 'no-store', credentials: 'omit', signal: expect.any(AbortSignal) }),
    );
    expect(f.cancel).not.toHaveBeenCalled();
    expect(f.body.locked).toBe(false);
  });

  it.each(['-1', 'invalid', 'Infinity'])('normalizes the invalid advertised length %s to unknown', async (length) => {
    const f = stream([[1]], { 'content-length': length }, 200, true);
    const progress = vi.fn();
    await f.io.downloadBytes('model', undefined, progress);
    expect(progress).toHaveBeenCalledExactlyOnceWith(1, 0);
  });

  it('supports a bodyless response and enforces its actual size before progress', async () => {
    const f = bodyless(async () => Uint8Array.of(1, 2).buffer, '2');
    const progress = vi.fn();
    expect(new Uint8Array(await f.io.downloadBytes('model', undefined, progress, 2))).toEqual(Uint8Array.of(1, 2));
    expect(progress).toHaveBeenCalledExactlyOnceWith(2, 2);
    progress.mockClear();
    await expect(f.io.downloadBytes('model', undefined, progress, 1)).rejects.toThrow('size limit');
    expect(progress).not.toHaveBeenCalled();
    const oversize = bodyless(async () => Uint8Array.of(1, 2).buffer);
    await expect(oversize.io.downloadBytes('model', undefined, progress, 1)).rejects.toThrow('size limit');
    expect(progress).not.toHaveBeenCalled();
  });

  it('propagates bodyless failures and cancellation while bytes are read', async () => {
    const failure = new Error('Body failed');
    const broken = bodyless(async () => {
      throw failure;
    });
    const progress = vi.fn();
    await expect(broken.io.downloadBytes('model', undefined, progress)).rejects.toBe(failure);
    const controller = new AbortController();
    const f = bodyless(async () => {
      controller.abort();
      return Uint8Array.of(1).buffer;
    });
    await expect(f.io.downloadBytes('model', controller.signal, progress)).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(progress).not.toHaveBeenCalled();
  });
});
