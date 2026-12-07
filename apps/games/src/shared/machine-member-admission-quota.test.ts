import { describe, expect, it } from 'vitest';
import { membershipResponse } from '../../worker/machine-member-admission.ts';
import { privateMembershipResponse } from '../../worker/machine-private-admission.ts';
import { RoomMembers } from '../../worker/machine-room-members.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import type { AdmissionSocket } from '../../worker/machine-peer-admission.ts';
import type { Participant } from './machine-participant.ts';

const origin = 'https://games.example.test';
const path = '/games/ws/machine/' + 'a'.repeat(24);
const member = (n: number): Participant => ({
  participantId: '00000000-0000-4000-8000-' + String(n).padStart(12, '0'),
  role: 'editor',
});
const socket = (person: Participant): AdmissionSocket => ({
  readyState: 1,
  deserializeAttachment: () => ({ member: person }),
});

function setup() {
  const values = new Map<string, unknown>();
  const storage: RoomStorage = {
    get: async (keys) => new Map(keys.filter((key) => values.has(key)).map((key) => [key, values.get(key)])),
    put: async (entries) => {
      for (const [key, value] of Object.entries(entries)) values.set(key, value);
    },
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
    const peers = { sockets: () => sockets };
    const response = await membershipResponse(request(), members, peers);
    expect(response.status).toBe(429);
    expect(await response.text()).toBe('Room participant limit reached.');
    expect(await members.roster()).toEqual([]);
  });

  it('returns a retry-safe capacity response when concurrent enrollments race for the final slot', async () => {
    const members = setup();
    const peers = { sockets: () => [] };
    const responses = await Promise.all(
      Array.from({ length: 13 }, () => membershipResponse(request(), members, peers)),
    );
    expect(responses.filter((response) => response.status === 201)).toHaveLength(12);
    const rejected = responses.filter((response) => response.status === 429);
    expect(rejected).toHaveLength(1);
    expect(rejected[0].headers.get('Cache-Control')).toBe('no-store');
    expect(await rejected[0].text()).toBe('Room membership limit reached');
    expect(await members.roster()).toHaveLength(12);
    expect(responses.every((response) => response.headers.get('Cache-Control') === 'no-store')).toBe(true);
  });

  it('applies the same per-member socket limit to private rooms', async () => {
    const members = setup();
    const owner = await members.issue('owner');
    const peers = { sockets: () => [socket(owner.member), socket(owner.member)] };
    const url = origin + '/games/ws/machine-private/' + 'c'.repeat(24) + '/membership';
    const privateRequest = new Request(url, {
      method: 'POST',
      headers: { Origin: origin, Cookie: 'kinetic_member_v1=' + owner.token },
    });
    const response = await privateMembershipResponse(privateRequest, members, peers);
    expect(response.status).toBe(429);
    expect(await response.text()).toBe('This participant already has two active room connections.');
  });

  it('rejects a third tab before opening another WebSocket for the same participant', async () => {
    const members = setup();
    const issued = await members.issue('editor');
    const sockets = [socket(issued.member), socket(issued.member)];
    const peers = { sockets: () => sockets };
    const cookie = 'kinetic_member_v1=' + issued.token;
    const response = await membershipResponse(request(cookie), members, peers);
    expect(response.status).toBe(429);
    expect(await response.text()).toBe('This participant already has two active room connections.');
    expect(await members.roster()).toHaveLength(1);
  });
});
