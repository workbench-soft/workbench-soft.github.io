import { describe, expect, it } from 'vitest';
import { membershipResponse } from '../../worker/machine-member-admission.ts';
import { MachinePeers } from '../../worker/machine-peers.ts';
import { RoomMembers } from '../../worker/machine-room-members.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import type { Peer } from '../../worker/machine-peer-access.ts';

const origin = 'https://games.example.test';
const path = '/games/ws/machine/' + 'a'.repeat(24);
const member = (n: number) => ({
  participantId: '00000000-0000-4000-8000-' + String(n).padStart(12, '0'),
  role: 'editor' as const,
});
const socket = (person: ReturnType<typeof member>): WebSocket =>
  ({ readyState: 1, deserializeAttachment: () => ({ id: 'peer', last: 0, cursor: 0, member: person } satisfies Peer) }) as unknown as WebSocket;

function setup() {
  const values = new Map<string, unknown>();
  const storage: RoomStorage = {
    get: async (keys) => new Map(keys.filter((key) => values.has(key)).map((key) => [key, values.get(key)])),
    put: async (entries) => { for (const [key, value] of Object.entries(entries)) values.set(key, value); },
  };
  return new RoomMembers(storage);
}
function request(cookie = '') {
  return new Request(origin + path + '/membership', {
    method: 'POST',
    headers: { Origin: origin, ...(cookie ? { Cookie: cookie } : {}) },
  });
}

describe('Kinetic membership quota preflight', () => {
  it('rejects a thirteenth participant before issuing a durable identity', async () => {
    const members = setup();
    const sockets = Array.from({ length: 12 }, (_, i) => socket(member(i + 1)));
    const peers = new MachinePeers({ getWebSockets: () => sockets } as unknown as DurableObjectState);
    const response = await membershipResponse(request(), members, peers);
    expect(response.status).toBe(429);
    expect(await response.text()).toBe('Room participant limit reached.');
    expect(await members.roster()).toEqual([]);
  });

  it('rejects a third tab before opening another WebSocket for the same participant', async () => {
    const members = setup();
    const issued = await members.issue('editor');
    const sockets = [socket(issued.member), socket(issued.member)];
    const peers = new MachinePeers({ getWebSockets: () => sockets } as unknown as DurableObjectState);
    const cookie = 'kinetic_member_v1=' + issued.token;
    const response = await membershipResponse(request(cookie), members, peers);
    expect(response.status).toBe(429);
    expect(await response.text()).toBe('This participant already has two active room connections.');
    expect(await members.roster()).toHaveLength(1);
  });
});
