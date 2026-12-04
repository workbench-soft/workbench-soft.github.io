import { describe, expect, it, vi } from 'vitest';
import { createRoomApi } from './room-api';
import { roomAssetIdentity } from './room-asset-identity';

const credential = { room: 'a'.repeat(32), token: 'b'.repeat(64) };
const rgba = { width: 2, height: 3, kind: 'rgba' as const, documentVersion: 2 as const };
const pixels = new Uint8Array(24).fill(255);

async function assetResponse(bytes = pixels, size = rgba, headers: Record<string, string> = {}) {
  const { contentHash } = await roomAssetIdentity(bytes, size, size.documentVersion);
  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': size.kind === 'rgba' ? 'application/vnd.paint.rgba' : 'application/vnd.paint.mask8',
      'X-Paint-Width': String(size.width),
      'X-Paint-Height': String(size.height),
      'X-Paint-Content-SHA256': contentHash,
      ...headers,
    },
  });
}

describe('private immutable asset HTTP verification', () => {
  it('binds the v2 URL to dimensions and kind as well as the raw checksum', async () => {
    const first = await roomAssetIdentity(pixels, rgba, 2);
    const reshaped = await roomAssetIdentity(pixels, { ...rgba, width: 3, height: 2 }, 2);
    const white = new Uint8Array(4).fill(255);
    const color = await roomAssetIdentity(white, { width: 1, height: 1, kind: 'rgba' }, 2);
    const mask = await roomAssetIdentity(white, { width: 2, height: 2, kind: 'mask' }, 2);
    expect(first.contentHash).toBe(reshaped.contentHash);
    expect(first.digest).not.toBe(reshaped.digest);
    expect(color.contentHash).toBe(mask.contentHash);
    expect(color.digest).not.toBe(mask.digest);
    const fetch = vi.fn(async () => assetResponse());
    await expect(createRoomApi({ fetch }).asset(credential, first.digest, rgba)).resolves.toEqual(pixels);
    expect((fetch.mock.calls[0] as unknown as [string, RequestInit])[0]).toBe(
      'https://paint-sync.workbench-soft.com/v1/rooms/' + credential.room + '/assets/' + first.digest,
    );
  });

  it('uploads an immutable byte snapshot with the verified raw checksum and no URL credentials', async () => {
    const { digest, contentHash } = await roomAssetIdentity(pixels, rgba, 2);
    const submitted = new Uint8Array(pixels);
    const fetch = vi.fn(async () => new Response(null, { status: 204 }));
    const task = createRoomApi({ fetch }).asset(credential, digest, rgba, submitted);
    submitted.fill(0);
    await expect(task).resolves.toEqual(pixels);
    const [url, request] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).not.toContain(credential.token);
    expect(request.body).toEqual(pixels);
    expect(request.body).not.toBe(submitted);
    expect(request).toMatchObject({
      method: 'PUT',
      credentials: 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      headers: {
        Authorization: 'Bearer ' + credential.token,
        'Content-Type': 'application/vnd.paint.rgba',
        'X-Paint-Width': '2',
        'X-Paint-Height': '3',
        'X-Paint-Content-SHA256': contentHash,
      },
    });
  });

  it('rejects inconsistent upload bytes or identities before making a request', async () => {
    const { digest, contentHash } = await roomAssetIdentity(pixels, rgba, 2);
    const fetch = vi.fn(async () => new Response(null, { status: 204 }));
    const api = createRoomApi({ fetch });
    await expect(api.asset(credential, digest, rgba, new Uint8Array(24))).rejects.toMatchObject({ code: 'operation' });
    await expect(api.asset(credential, contentHash, rgba, pixels)).rejects.toMatchObject({ code: 'operation' });
    await expect(api.asset(credential, digest, { ...rgba, width: 3, height: 2 }, pixels)).rejects.toMatchObject({
      code: 'operation',
    });
    await expect(api.asset(credential, '../' + digest, rgba, pixels)).rejects.toMatchObject({ code: 'operation' });
    expect(fetch).not.toHaveBeenCalled();
  });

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
