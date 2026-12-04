import { describe, expect, it, vi } from 'vitest';
import { createRoomApi } from './room-api';
import { roomAssetIdentity } from './room-asset-identity';
import { credential, rgba, pixels, assetResponse } from './room-api-asset-response-fixture';

describe('private immutable asset identity and upload', () => {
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
});
