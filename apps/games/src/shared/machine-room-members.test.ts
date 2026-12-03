import { describe, expect, it } from 'vitest';
import { MEMBERS_KEY, RoomMembers } from '../../worker/machine-room-members.ts';
import { decodeMembers, MEMBER_LIMIT } from '../../worker/machine-member-capability.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';

class Storage implements RoomStorage {
  readonly values = new Map<string, unknown>();
  fail = false;

  async get(keys: string[]) {
    return new Map(keys.filter((key) => this.values.has(key)).map((key) => [key, this.values.get(key)]));
  }

  async put(entries: Record<string, unknown>) {
    if (this.fail) throw new Error('Storage unavailable');
    for (const [key, value] of Object.entries(entries)) this.values.set(key, structuredClone(value));
  }
}

describe('Kinetic durable room membership', () => {
  it('authenticates the same participant after reconstructing the registry without persisting the raw token', async () => {
    const storage = new Storage();
    const first = new RoomMembers(storage);
    const { member, token } = await first.issue('editor');
    expect(member.role).toBe('editor');
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(JSON.stringify(storage.values.get(MEMBERS_KEY))).not.toContain(token);
    const recovered = new RoomMembers(storage);
    expect(await recovered.authenticate(token)).toEqual(member);
    expect(await recovered.roster()).toEqual([member]);
    expect(await recovered.authenticate(member.participantId)).toBeUndefined();
  });

  it('rejects invalid credentials and isolates capabilities between rooms', async () => {
    const a = new RoomMembers(new Storage());
    const b = new RoomMembers(new Storage());
    const { token } = await a.issue('viewer');
    expect(await b.authenticate(token)).toBeUndefined();
    expect(await a.authenticate('0'.repeat(64))).toBeUndefined();
    expect(await a.authenticate(null)).toBeUndefined();
  });

  it('serializes concurrent issuance and prevents duplicate owners', async () => {
    const members = new RoomMembers(new Storage());
    const results = await Promise.allSettled([members.issue('owner'), members.issue('owner')]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(await members.roster()).toHaveLength(1);
  });

  it('persists revocation across reconstruction without revoking ownership', async () => {
    const storage = new Storage();
    const members = new RoomMembers(storage);
    const owner = await members.issue('owner');
    const guest = await members.issue('editor');
    expect(await members.revoke(guest.member.participantId)).toBe(true);
    expect(await members.revoke(owner.member.participantId)).toBe(false);
    const recovered = new RoomMembers(storage);
    expect(await recovered.authenticate(guest.token)).toBeUndefined();
    expect(await recovered.authenticate(owner.token)).toEqual(owner.member);
  });

  it('retains committed membership when a storage write fails', async () => {
    const storage = new Storage();
    const members = new RoomMembers(storage);
    const guest = await members.issue('editor');
    storage.fail = true;
    await expect(members.revoke(guest.member.participantId)).rejects.toThrow('Storage unavailable');
    await expect(members.issue('viewer')).rejects.toThrow('Storage unavailable');
    expect(await members.authenticate(guest.token)).toEqual(guest.member);
    expect(await members.roster()).toEqual([guest.member]);
  });

  it('bounds the stored roster and refuses corrupt records', async () => {
    const storage = new Storage();
    const members = new RoomMembers(storage);
    await Promise.all(Array.from({ length: MEMBER_LIMIT }, () => members.issue('viewer')));
    await expect(members.issue('editor')).rejects.toThrow('Kinetic room membership limit reached');
    expect(await members.roster()).toHaveLength(MEMBER_LIMIT);
    expect(() => decodeMembers([{ participantId: 'invalid', role: 'editor' }])).toThrow(
      'Invalid Kinetic room membership',
    );
    expect(() => decodeMembers(null)).toThrow('Invalid Kinetic room membership');
  });
});
