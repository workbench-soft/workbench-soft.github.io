import { describe, expect, it, vi } from 'vitest';
import { readModelResponse } from '../../public/paint/modules/model-response.js';
import { downloadFixture as setup, streamedResponse as stream } from './model-download-fixture';

describe('Paint model download failures', () => {
  it.each(['header', 'stream', 'abort'])(
    'rejects a cloned response promptly without awaiting its unread sibling: %s',
    async (reason) => {
      const original = new Response(
        Uint8Array.of(1, 2),
        reason === 'header' ? { headers: { 'content-length': '2' } } : undefined,
      );
      const response = original.clone();
      const controller = new AbortController();
      if (reason === 'abort') controller.abort();
      try {
        await expect(readModelResponse(response, controller.signal, undefined, 1)).rejects.toThrow();
        expect(response.body!.locked).toBe(false);
      } finally {
        await original.body!.cancel();
      }
    },
  );

  it.each([
    { status: 503, length: '1', message: 'HTTP 503' },
    { status: 200, length: '21', message: 'size limit' },
  ])('cancels an unread rejected response: $message', async ({ status, length, message }) => {
    const f = stream([[1]], { 'content-length': length }, status);
    const progress = vi.fn();
    await expect(f.io.downloadBytes('model', undefined, progress, 20)).rejects.toThrow(message);
    expect(f.cancel).toHaveBeenCalledOnce();
    expect(progress).not.toHaveBeenCalled();
    expect(f.body.locked).toBe(false);
  });

  it('cancels overflow even when the advertised size is small, retaining the original error', async () => {
    const f = stream(
      [
        [1, 2],
        [3, 4],
      ],
      { 'content-length': '2' },
    );
    f.cancel.mockRejectedValue(new Error('Cleanup failed'));
    const progress = vi.fn();
    await expect(f.io.downloadBytes('model', undefined, progress, 3)).rejects.toThrow('size limit');
    expect(f.cancel).toHaveBeenCalledOnce();
    expect(progress.mock.calls).toEqual([[2, 2]]);
    expect(f.body.locked).toBe(false);
  });

  it('releases the reader after a network stream fails', async () => {
    const failure = new Error('Interrupted response');
    const body = new ReadableStream<Uint8Array>({
      pull: () => {
        throw failure;
      },
    });
    const f = setup(new Response(body));
    const progress = vi.fn();
    await expect(f.io.downloadBytes('model', undefined, progress)).rejects.toBe(failure);
    expect(body.locked).toBe(false);
    expect(progress).not.toHaveBeenCalled();
  });
});
