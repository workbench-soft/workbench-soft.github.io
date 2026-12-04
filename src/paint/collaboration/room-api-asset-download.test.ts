import { describe, expect, it, vi } from 'vitest';
import { createRoomApi } from './room-api';
import { roomAssetIdentity } from './room-asset-identity';
import { credential, rgba, pixels, assetResponse } from './room-api-asset-response-fixture';

describe('private asset download integrity and version compatibility', () => {
  it.each(['checksum', 'missing-checksum', 'bytes', 'dimensions', 'type', 'url', 'truncated'])(
    'rejects a downloaded asset with invalid %s',
    async (fault) => {
      const { digest, contentHash } = await roomAssetIdentity(pixels, rgba, 2);
      const bytes = new Uint8Array(pixels);
      if (fault === 'bytes') bytes[0] ^= 255;
      const response = await assetResponse(fault === 'truncated' ? bytes.slice(0, -1) : bytes);
      if (fault === 'checksum') response.headers.set('X-Paint-Content-SHA256', 'f'.repeat(64));
      if (fault === 'missing-checksum') response.headers.delete('X-Paint-Content-SHA256');
      if (fault === 'dimensions') response.headers.set('X-Paint-Width', '3');
      if (fault === 'type') response.headers.set('Content-Type', 'application/vnd.paint.mask8');
      const api = createRoomApi({ fetch: vi.fn(async () => response) });
      await expect(api.asset(credential, fault === 'url' ? contentHash : digest, rgba)).rejects.toMatchObject({
        code: 'operation',
      });
    },
  );

  it('verifies mask bytes under their distinct v2 type and digest', async () => {
    const size = { width: 2, height: 2, kind: 'mask' as const, documentVersion: 2 as const };
    const bytes = new Uint8Array([0, 255, 255, 0]);
    const { digest, contentHash } = await roomAssetIdentity(bytes, size, 2);
    const response = new Response(bytes, {
      headers: {
        'Content-Type': 'application/vnd.paint.mask8',
        'X-Paint-Width': '2',
        'X-Paint-Height': '2',
        'X-Paint-Content-SHA256': contentHash,
      },
    });
    await expect(
      createRoomApi({ fetch: vi.fn(async () => response) }).asset(credential, digest, size),
    ).resolves.toEqual(bytes);
    const fetch = vi.fn(async () => new Response(null, { status: 204 }));
    await expect(
      createRoomApi({ fetch }).asset(credential, digest, { ...size, documentVersion: 1 }, bytes),
    ).rejects.toMatchObject({ code: 'operation' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('preserves v1 raw-hash URLs and uploads without requiring a v2 checksum header', async () => {
    const { digest, contentHash } = await roomAssetIdentity(pixels, rgba, 1);
    expect(digest).toBe(contentHash);
    const response = await assetResponse();
    response.headers.delete('X-Paint-Content-SHA256');
    const fetch = vi.fn(async (_input: RequestInfo | URL, request?: RequestInit) =>
      request?.method === 'PUT' ? new Response(null, { status: 204 }) : response,
    );
    const api = createRoomApi({ fetch });
    await expect(api.asset(credential, digest, { width: 2, height: 3 })).resolves.toEqual(pixels);
    await expect(api.asset(credential, digest, { width: 2, height: 3 }, pixels)).resolves.toEqual(pixels);
    expect(new Headers(fetch.mock.calls[1][1]?.headers).has('X-Paint-Content-SHA256')).toBe(false);
  });
});
