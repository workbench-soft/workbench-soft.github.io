import { describe, expect, it, vi } from 'vitest';
import { bootstrapPrivateRoom } from '../../worker/machine-private-admission.ts';
import { rosterResponse, revokeResponse } from '../../worker/machine-private-management.ts';
import { RoomMembers } from '../../worker/machine-room-members.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';

const origin = 'https://games.example.test';
const root = origin + '/games/ws/machine-private/' + 'a'.repeat(24);
const request = (action: string, cookie = '', payload = {}) =>
  new Request(root + action, {
    method: 'POST',
    headers: { Origin: origin, Cookie: cookie },
    body: JSON.stringify(payload),
  });
const cookie = (token: string) => 'kinetic_member_v1=' + token;

async function setup() {
  const values = new Map<string, unknown>();
  let fail = false;
  const storage: RoomStorage = {
    get: async (keys) => new Map(keys.filter((key) => values.has(key)).map((key) => [key, values.get(key)])),
    put: async (entries) => {
      if (fail) throw new Error('Storage unavailable');
      for (const [key, value] of Object.entries(entries)) values.set(key, structuredClone(value));
    },
  };
  const members = new RoomMembers(storage);
  const response = await bootstrapPrivateRoom(request('/bootstrap'), members);
  const ownerCookie = response.headers.get('Set-Cookie')!.split(';')[0];
  const guest = await members.issue('editor');
  return { members, storage, ownerCookie, guest, failWrites: () => (fail = true) };
}

describe('Kinetic owner membership management', () => {
  it('returns only public membership metadata to the owner', async () => {
    const { members, ownerCookie, guest } = await setup();
    expect((await rosterResponse(request('/roster'), members)).status).toBe(403);
    expect((await rosterResponse(request('/roster', cookie(guest.token)), members)).status).toBe(403);
    const result = await rosterResponse(request('/roster', ownerCookie), members);
    const roster = await result.json();
    expect(roster).toEqual(await members.roster());
    expect(JSON.stringify(roster)).not.toContain('tokenHash');
    expect(JSON.stringify(roster)).not.toContain(guest.token);
  });

  it('revokes a member durably before disconnecting their sockets', async () => {
    const { members, storage, ownerCookie, guest } = await setup();
    const disconnect = vi.fn<(participantId: string) => void>();
    const payload = { participantId: guest.member.participantId };
    const denied = request('/revoke', cookie(guest.token), payload);
    expect((await revokeResponse(denied, members, disconnect)).status).toBe(403);
    expect(disconnect).not.toHaveBeenCalled();
    const owner = request('/revoke', ownerCookie, payload);
    expect((await revokeResponse(owner, members, disconnect)).status).toBe(204);
    expect(disconnect).toHaveBeenCalledExactlyOnceWith(guest.member.participantId);
    expect(await new RoomMembers(storage).authenticate(guest.token)).toBeUndefined();
  });

  it('does not revoke the owner or disconnect anyone when storage fails', async () => {
    const { members, ownerCookie, guest, failWrites } = await setup();
    const disconnect = vi.fn<(participantId: string) => void>();
    const owner = (await members.roster()).find((entry) => entry.role === 'owner')!;
    const self = request('/revoke', ownerCookie, { participantId: owner.participantId });
    expect((await revokeResponse(self, members, disconnect)).status).toBe(404);
    failWrites();
    const revoke = request('/revoke', ownerCookie, { participantId: guest.member.participantId });
    await expect(revokeResponse(revoke, members, disconnect)).rejects.toThrow('Storage unavailable');
    expect(disconnect).not.toHaveBeenCalled();
    expect(await members.authenticate(guest.token)).toEqual(guest.member);
  });
});
