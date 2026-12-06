import { describe, expect, it, vi } from 'vitest';
import { downloadFixture, streamedResponse } from './model-download-fixture';

describe('Decoded model download progress', () => {
  it.each(['gzip', 'br', ' GZip '])(
    'treats a visible %s transfer size as an unknown decoded total',
    async (encoding) => {
      const f = streamedResponse(
        [
          [1, 2],
          [3, 4],
        ],
        { 'content-length': '2', 'content-encoding': encoding },
        200,
        true,
      );
      const progress = vi.fn();
      await f.io.downloadBytes('model', undefined, progress, 4);
      expect(progress.mock.calls).toEqual([
        [2, 0],
        [4, 0],
      ]);
    },
  );

  it('drops an advertised total once decoded bytes exceed it when encoding is hidden', async () => {
    const f = streamedResponse([[1, 2], [3, 4], [5]], { 'content-length': '3' }, 200, true);
    const progress = vi.fn();
    await f.io.downloadBytes('model', undefined, progress, 5);
    expect(progress.mock.calls).toEqual([
      [2, 3],
      [4, 0],
      [5, 0],
    ]);
  });

  it.each(['gzip', undefined])(
    'does not report a bodyless result above its total with encoding %j',
    async (encoding) => {
      const headers = new Headers({ 'content-length': '1' });
      if (encoding) headers.set('content-encoding', encoding);
      const response = new Response(null, { headers });
      vi.spyOn(response, 'arrayBuffer').mockResolvedValue(Uint8Array.of(1, 2).buffer);
      const f = downloadFixture(response);
      const progress = vi.fn();
      await f.io.downloadBytes('model', undefined, progress, 2);
      expect(progress).toHaveBeenCalledExactlyOnceWith(2, 0);
    },
  );

  it('retains reliable identity-encoded totals', async () => {
    const f = streamedResponse(
      [
        [1, 2],
        [3, 4],
      ],
      { 'content-length': '4', 'content-encoding': 'IDENTITY' },
      200,
      true,
    );
    const progress = vi.fn();
    await f.io.downloadBytes('model', undefined, progress, 4);
    expect(progress.mock.calls).toEqual([
      [2, 4],
      [4, 4],
    ]);
  });

  it('enforces the decoded-byte cap independently of compressed transfer length', async () => {
    const f = streamedResponse(
      [
        [1, 2],
        [3, 4],
      ],
      { 'content-length': '1', 'content-encoding': 'gzip' },
    );
    const progress = vi.fn();
    await expect(f.io.downloadBytes('model', undefined, progress, 3)).rejects.toThrow('size limit');
    expect(progress).toHaveBeenCalledExactlyOnceWith(2, 0);
    expect(f.cancel).toHaveBeenCalledOnce();
    expect(f.body.locked).toBe(false);
  });
});
