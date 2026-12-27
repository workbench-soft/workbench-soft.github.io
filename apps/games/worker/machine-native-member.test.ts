import { expect, it, vi } from 'vitest';
import { crowd, membership, PRIVATE_ROOM, PUBLIC_ROOM, SITE } from './machine-membership-fixture.ts';
import { membershipResponse } from './machine-member-admission.ts';
import { joinPrivateRoom } from './machine-private-invite-http.ts';
import { admitRoomSocket } from './machine-member-socket.ts';
import { MachinePeers } from './machine-peers.ts';
import { nativeMember } from './machine-native-member.ts';

const Origin = 'https://localhost';
function join(room: string, extra: Record<string, string> = {}, invite?: string) {
  return new Request(SITE + room + '/membership', {
    method: 'POST',
    headers: { Origin, 'X-Kinetic-App': 'android', ...extra },
    body: invite ? JSON.stringify({ invite }) : undefined,
  });
}

const socket = (value: string) =>
  new Request(SITE + PRIVATE_ROOM, {
    headers: { Origin, Upgrade: 'websocket', 'Sec-WebSocket-Protocol': 'kinetic.v1, member.' + value },
  });

it('issues an editor credential once and authenticates the same public participant', async () => {
  const { members } = membership();
  const first = await membershipResponse(join(PUBLIC_ROOM), members, crowd(0));
  expect(first.headers.has('Set-Cookie')).toBe(false);
  expect(first.headers.get('Cache-Control')).toBe('no-store');
  const token = first.headers.get('X-Kinetic-Member');
  expect(token).toMatch(/^[a-f0-9]{64}$/);
  const back = join(PUBLIC_ROOM, { Authorization: 'Bearer ' + token });
  const response = await membershipResponse(back, members, crowd(0));
  expect(response.status).toBe(200);
  expect(response.headers.has('X-Kinetic-Member')).toBe(false);
  expect(await response.json()).toEqual(await first.json());
});

it('requires the invitation and verifies the resulting private socket identity', async () => {
  const { members, invites } = membership();
  const enroll = (request: Request) => joinPrivateRoom(request, members, invites, crowd(0));
  expect((await enroll(join(PRIVATE_ROOM))).status).toBe(403);
  const invite = (await invites.create('viewer'))!.token;
  const first = await enroll(join(PRIVATE_ROOM, {}, invite));
  const token = first.headers.get('X-Kinetic-Member');
  expect(first.status).toBe(201);
  expect(first.headers.has('Set-Cookie')).toBe(false);
  const member = await first.json();
  expect(member).toMatchObject({ role: 'viewer' });
  const active = { readyState: 1, deserializeAttachment: () => ({ member }) };
  const peers = new MachinePeers({ getWebSockets: () => [active, active] } as unknown as DurableObjectState);
  const open = (value: string) => admitRoomSocket(socket(value), members, peers, vi.fn());
  expect((await open('f'.repeat(64))).status).toBe(403);
  expect((await open(token + ', other')).status).toBe(403);
  expect((await open(token!)).status).toBe(429);
});

it.each<Record<string, string>>([
  { Origin: 'https://localhost.evil.test' },
  { Origin: 'http://localhost' },
  { Cookie: 'kinetic_member_v1=' + 'c'.repeat(64) },
  { Authorization: 'Bearer invalid' },
  { 'X-Kinetic-App': '' },
])('rejects invalid or mixed credentials (%#)', async (headers) => {
  const { members } = membership();
  const request = join(PUBLIC_ROOM, headers);
  expect(nativeMember(request)).toBeUndefined();
  expect((await membershipResponse(request, members, crowd(0))).status).toBe(403);
  expect(await members.roster()).toHaveLength(0);
});
