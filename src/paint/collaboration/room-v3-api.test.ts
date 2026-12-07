import { describe, expect, it, vi } from 'vitest';
import { createRoomApi } from './room-api';
import { createRoomV3Api } from './room-v3-api';
import { credential, identity, roomV3Fixture } from './room-v3-fixture';
import { roomAssetIdentity } from './room-asset-identity';

describe('Paint v3 explicit client transport', () => {
  it('negotiates only v3 requests and keeps ticket and credentials out of URLs', async () => {
    const f = await roomV3Fixture();
    const fetch = vi.fn(async (input: RequestInfo | URL, _request?: RequestInit) => {
      const path = new URL(String(input)).pathname;
      if (path.endsWith('/tickets'))
        return Response.json({ v: 1, ticket: 'a'.repeat(64), expiresAt: Date.now() + 30000 });
      if (path.endsWith('/state')) return Response.json(f.state(1));
      return Response.json({});
    });
    const api = createRoomV3Api({ fetch });
    await api.reserve({ ...credential, privateData: 'not sent' } as typeof credential, 'Shared artwork');
    expect(JSON.parse(fetch.mock.calls[0]![1]!.body as string)).toEqual({
      v: 1,
      ...credential,
      name: 'Shared artwork',
      documentVersion: 3,
    });
    await api.state(credential, identity);
    const connection = await api.connection(credential);
    expect(connection.protocols).toEqual(['paint.v3', 'ticket.' + 'a'.repeat(64)]);
    expect(connection.url).not.toContain(credential.token);
    expect(connection.url).not.toContain(connection.ticket);
    for (const [url, request] of fetch.mock.calls) {
      expect(String(url)).not.toContain(credential.token);
      expect(new Headers(request?.headers).get('X-Paint-Document-Version')).toBe('3');
    }
    await createRoomApi({ fetch }).room(credential, '/state');
    expect(new Headers(fetch.mock.calls.at(-1)![1]?.headers).has('X-Paint-Document-Version')).toBe(false);
    f.doc.destroy();
  });

  it('uses the unchanged v2 asset identity domain with the explicit v3 header', async () => {
    const bytes = Uint8Array.of(0, 0, 0, 128);
    const size = { width: 1, height: 1, kind: 'rgba' as const, documentVersion: 2 as const };
    const { digest, contentHash } = await roomAssetIdentity(bytes, size, 2);
    const fetch = vi.fn(async (_input: RequestInfo | URL, request?: RequestInit) =>
      request?.method === 'PUT'
        ? new Response(null, { status: 204 })
        : new Response(bytes, {
            headers: {
              'Content-Type': 'application/vnd.paint.rgba',
              'X-Paint-Width': '1',
              'X-Paint-Height': '1',
              'X-Paint-Content-SHA256': contentHash,
            },
          }),
    );
    const api = createRoomV3Api({ fetch });
    await expect(api.asset(credential, digest, size, bytes)).resolves.toEqual(bytes);
    await expect(api.asset(credential, digest, size)).resolves.toEqual(bytes);
    expect(new Headers(fetch.mock.calls[0]![1]?.headers).get('X-Paint-Content-SHA256')).toBe(contentHash);
    for (const [, request] of fetch.mock.calls)
      expect(new Headers(request?.headers).get('X-Paint-Document-Version')).toBe('3');
  });
});
