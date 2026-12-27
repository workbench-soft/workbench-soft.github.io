import { afterEach, expect, it, vi } from 'vitest';
import { androidRoomSocket, joinAndroidRoom } from './android-membership.ts';

const enroll = vi.hoisted(() => vi.fn<(input: { room: string; invite?: string }) => Promise<unknown>>());
vi.mock('@capacitor/core', () => ({ registerPlugin: () => ({ enroll }) }));
const room = 'p-' + 'a'.repeat(24);
const token = 'b'.repeat(64);

afterEach(() => {
  vi.unstubAllGlobals();
  enroll.mockReset();
});

it('uses the credential once for the socket and keeps it out of the address', async () => {
  const invite = 'c'.repeat(64);
  enroll.mockResolvedValue({ status: 201, body: '{}', token });
  const socket = vi.fn<(url: string, protocols: string[]) => void>();
  vi.stubGlobal('WebSocket', socket);
  const response = await joinAndroidRoom(room, invite);
  expect(enroll).toHaveBeenCalledWith({ room, invite });
  expect(await response.json()).toEqual({});
  androidRoomSocket(room, '?frameAck=1');
  expect(socket).toHaveBeenCalledWith(
    'wss://games.workbench-soft.com/games/ws/machine-private/' + room.slice(2) + '?frameAck=1',
    ['kinetic.v1', 'member.' + token],
  );
  expect(() => androidRoomSocket(room, '')).toThrow('membership-unavailable');
});

it('clears an earlier credential after a denied reconnect', async () => {
  enroll.mockResolvedValueOnce({ status: 200, body: '{}', token }).mockResolvedValueOnce({ status: 403 });
  await joinAndroidRoom(room);
  expect((await joinAndroidRoom(room)).status).toBe(403);
  expect(() => androidRoomSocket(room, '')).toThrow('membership-unavailable');
});

it('preserves the daily quota signal for the existing retry screen', async () => {
  enroll.mockResolvedValue({ status: 503, quota: true });
  const response = await joinAndroidRoom(room);
  expect(response.headers.get('x-kinetic-room-failure')).toBe('quota');
});
