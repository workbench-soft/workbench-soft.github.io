import { describe, expect, it, vi } from 'vitest';
import { admitRoomCreation, ROOM_CREATE_LIMITED } from './machine-room-ingress.ts';

const SECRET = 'a'.repeat(64);
const create = (path = '/games/ws/machine-private/create', ip = '203.0.113.7') =>
  new Request('https://games.workbench-soft.com' + path, { method: 'POST', headers: { 'CF-Connecting-IP': ip } });
const limiter = (success: boolean) => ({
  limit: vi.fn<(input: { key: string }) => Promise<{ success: boolean }>>(async () => ({ success })),
});

describe('Private room creation ingress limit', () => {
  it('refuses creation and forks over the source limit with 429 and Retry-After', async () => {
    for (const path of ['/games/ws/machine-private/create', '/games/ws/machine-private/fork']) {
      const response = await admitRoomCreation(create(path), {
        ROOM_CREATE_LIMIT: limiter(false),
        PROFILE_CREATION_ADMISSION_SECRET: SECRET,
      });
      expect(response?.status).toBe(429);
      expect(response?.headers.get('Retry-After')).toBe('60');
      expect(await response?.text()).toBe(ROOM_CREATE_LIMITED);
    }
  });

  it('admits under the limit and keys on an HMAC, never the raw address', async () => {
    const room = limiter(true);
    expect(
      await admitRoomCreation(create(), { ROOM_CREATE_LIMIT: room, PROFILE_CREATION_ADMISSION_SECRET: SECRET }),
    ).toBeUndefined();
    const key = room.limit.mock.calls[0]![0].key;
    expect(key.startsWith('room-create-v1:')).toBe(true);
    expect(key).not.toContain('203.0.113');
  });

  it('leaves other routes, methods and local Workers without the secret alone', async () => {
    const room = limiter(false);
    const env = { ROOM_CREATE_LIMIT: room, PROFILE_CREATION_ADMISSION_SECRET: SECRET };
    expect(
      await admitRoomCreation(create('/games/ws/machine-private/' + 'a1'.repeat(12) + '/invite'), env),
    ).toBeUndefined();
    expect(
      await admitRoomCreation(new Request('https://games.workbench-soft.com/games/ws/machine-private/create'), env),
    ).toBeUndefined();
    expect(await admitRoomCreation(create(), { ROOM_CREATE_LIMIT: room })).toBeUndefined();
    expect(room.limit).not.toHaveBeenCalled();
  });

  it('fails closed with 503 when the source cannot be read', async () => {
    const env = { ROOM_CREATE_LIMIT: limiter(true), PROFILE_CREATION_ADMISSION_SECRET: SECRET };
    expect((await admitRoomCreation(create(undefined, 'not-an-ip'), env))?.status).toBe(503);
  });
});
