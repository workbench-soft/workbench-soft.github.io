import { describe, expect, it, vi } from 'vitest';
import { streamedResponse as stream } from './model-download-fixture';

describe('Paint model download cancellation', () => {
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
});
