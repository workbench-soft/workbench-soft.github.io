import { describe, expect, it, vi } from 'vitest';
import { createRoomApi } from './room-api';

const credential = { room: 'a'.repeat(32), token: 'b'.repeat(64) };
const digest = 'c'.repeat(64);
function api(response: Response) {
  return createRoomApi({ fetch: vi.fn(async () => response) });
}
function interrupted() {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      controller.error(new TypeError('Connection lost'));
    },
  });
}
describe('authenticated room HTTP', () => {
  it('keeps credentials only in the header and treats an empty success as success', async () => {
    const fetch = vi.fn(async () => new Response(null, { status: 204 }));
    await expect(createRoomApi({ fetch }).room(credential, '/members/member', 'DELETE')).resolves.toBeUndefined();
    const [url, options] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).not.toContain(credential.token);
    expect(options).toMatchObject({
      credentials: 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      headers: { Authorization: 'Bearer ' + credential.token },
    });
  });
  it('distinguishes interrupted downloads from invalid canonical content', async () => {
    await expect(api(new Response(interrupted())).room(credential, '/state')).rejects.toMatchObject({
      code: 'network',
    });
    await expect(api(new Response('{broken')).room(credential, '/state')).rejects.toMatchObject({ code: 'operation' });
    await expect(api(new Response('12345')).json('/rooms', 'GET', undefined, undefined, 4)).rejects.toMatchObject({
      code: 'limit',
    });
  });
  it('classifies private asset interruptions as retryable network failures', async () => {
    const response = new Response(interrupted(), {
      headers: {
        'Content-Type': 'application/vnd.paint.rgba',
        'X-Paint-Width': '1',
        'X-Paint-Height': '1',
      },
    });
    await expect(api(response).asset(credential, digest, { width: 1, height: 1 })).rejects.toMatchObject({
      code: 'network',
    });
  });
  it('allows only the pinned service or an explicitly injected loopback test service', () => {
    expect(() => createRoomApi({ origin: 'https://attacker.example' })).toThrow();
    expect(() => createRoomApi({ origin: 'http://127.0.0.1:8000' })).not.toThrow();
    expect(() => createRoomApi({ origin: 'http://127.0.0.1:8000/path' })).toThrow();
  });
});
