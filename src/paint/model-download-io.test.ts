import { describe, expect, it, vi } from 'vitest';
import { createModelIO } from '../../public/paint/modules/model-io.js';
import { readModelResponse } from '../../public/paint/modules/model-response.js';

type DownloadResponse = Pick<Response, 'ok' | 'status' | 'headers' | 'body' | 'arrayBuffer'>;

function setup(response: DownloadResponse) {
  const fetch = vi.fn(async (_url: string, _init?: RequestInit) => response);
  return { fetch, io: createModelIO({ fetch }) };
}

function stream(chunks: number[][] = [], headers?: HeadersInit, status = 200, close = false) {
  const cancel = vi.fn();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(Uint8Array.from(chunk));
      if (close) controller.close();
    },
    cancel,
  });
  const response = new Response(body, { headers, status });
  return { ...setup(response), response, body, cancel };
}

function bodyless(arrayBuffer: () => Promise<ArrayBuffer>, length?: string) {
  return setup({
    ok: true,
    status: 200,
    body: null,
    headers: new Headers(length ? { 'content-length': length } : {}),
    arrayBuffer,
  });
}

describe('Paint model download transport', () => {
  it('uses the same bounded reader for cached responses without a signal or progress callback', async () => {
    expect(new Uint8Array(await readModelResponse(new Response(Uint8Array.of(1, 2))))).toEqual(Uint8Array.of(1, 2));
    const f = stream([[1, 2]]);
    await expect(readModelResponse(f.response, undefined, undefined, 1)).rejects.toThrow('size limit');
    expect(f.cancel).toHaveBeenCalledOnce();
    expect(f.body.locked).toBe(false);
  });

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

  it('rejects an already cancelled download without fetching or reporting progress', async () => {
    const f = stream();
    const controller = new AbortController();
    const reason = new DOMException('Download cancelled.', 'AbortError');
    controller.abort(reason);
    const progress = vi.fn();
    await expect(f.io.downloadBytes('model', controller.signal, progress)).rejects.toBe(reason);
    expect(f.fetch).not.toHaveBeenCalled();
    expect(progress).not.toHaveBeenCalled();
  });

  it('cancels a response that arrives after the request was cancelled', async () => {
    const f = stream([[1]]);
    const controller = new AbortController();
    f.fetch.mockImplementation(async () => {
      controller.abort();
      return f.response;
    });
    await expect(f.io.downloadBytes('model', controller.signal, vi.fn())).rejects.toMatchObject({ name: 'AbortError' });
    expect(f.cancel).toHaveBeenCalledOnce();
    expect(f.body.locked).toBe(false);
  });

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

  it('actively cancels a stalled reader and releases its lock', async () => {
    const f = stream();
    const controller = new AbortController();
    const reason = new DOMException('Stop this download', 'AbortError');
    const result = f.io.downloadBytes('model', controller.signal, vi.fn());
    await Promise.resolve();
    expect(f.body.locked).toBe(true);
    controller.abort(reason);
    await expect(result).rejects.toBe(reason);
    expect(f.cancel).toHaveBeenCalledExactlyOnceWith(reason);
    expect(f.body.locked).toBe(false);
  });

  it('does not resolve bytes when progress cancels the last chunk', async () => {
    const f = stream([[1, 2]], undefined, 200, true);
    const controller = new AbortController();
    const progress = vi.fn(() => controller.abort());
    await expect(f.io.downloadBytes('model', controller.signal, progress)).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(progress).toHaveBeenCalledOnce();
    expect(f.body.locked).toBe(false);
  });

  it('checks cancellation after the terminal stream read', async () => {
    const f = stream([[1]], undefined, 200, true);
    const controller = new AbortController();
    const getReader = f.body.getReader.bind(f.body);
    vi.spyOn(f.body, 'getReader').mockImplementation(() => {
      const reader = getReader();
      const read = reader.read.bind(reader);
      reader.read = async () => {
        const value = await read();
        if (value.done) controller.abort();
        return value;
      };
      return reader;
    });
    await expect(f.io.downloadBytes('model', controller.signal, vi.fn())).rejects.toMatchObject({ name: 'AbortError' });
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
