import { describe, expect, it, vi } from 'vitest';
import { admitRoomSocket } from './machine-member-socket.ts';
import { MachinePeers } from './machine-peers.ts';
import { RoomMembers } from './machine-room-members.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import type { Participant } from './machine-member-capability.ts';

const origin = 'https://games.example.test';
const room = 'a'.repeat(24);
const socket = (member?: Participant): WebSocket =>
  ({
    readyState: 1,
    deserializeAttachment: () => ({ id: 'peer', last: 0, cursor: 0, member }),
  }) as unknown as WebSocket;

function members() {
  const values = new Map<string, unknown>();
  const storage: RoomStorage = {
    get: async (keys) =>
      new Map(keys.filter((key) => values.has(key)).map((key) => [key, values.get(key)])),
    put: async (entries) => {
      for (const [key, value] of Object.entries(entries)) values.set(key, value);
    },
  };
  return new RoomMembers(storage);
}

function peers(sockets: WebSocket[]) {
  return new MachinePeers({ getWebSockets: () => sockets } as unknown as DurableObjectState);
}

function request(cookie = '') {
  return new Request(origin + '/games/ws/machine/' + room, {
    headers: { Origin: origin, ...(cookie ? { Cookie: cookie } : {}) },
  });
}

describe('Kinetic WebSocket admission', () => {
  it('rejects a third authenticated socket before accepting the upgrade', async () => {
    const registry = members();
    const issued = await registry.issue('editor');
    const active = [socket(issued.member), socket(issued.member)];
    const sendState = vi.fn<(target: WebSocket) => void>();
    const response = await admitRoomSocket(
      request('kinetic_member_v1=' + issued.token),
      registry,
      peers(active),
      sendState,
    );
    expect(response.status).toBe(429);
    expect(await response.text()).toBe('This participant already has two active room connections.');
    expect(sendState).not.toHaveBeenCalled();
  });

  it('rejects a thirteenth distinct participant at the upgrade boundary', async () => {
    const active = Array.from({ length: 12 }, (_, index) =>
      socket({
        participantId: '00000000-0000-4000-8000-' + String(index + 1).padStart(12, '0'),
        role: 'editor',
      }),
    );
    const response = await admitRoomSocket(request(), members(), peers(active), vi.fn());
    expect(response.status).toBe(429);
    expect(await response.text()).toBe('Room participant limit reached.');
  });
});
