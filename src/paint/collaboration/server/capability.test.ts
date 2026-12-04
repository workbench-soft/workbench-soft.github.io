import { describe, expect, it } from 'vitest';
import { authorizeCapability, isCapabilityRecord, issueCapability, type RoomAction } from './capability';

const room = 'a'.repeat(32);
const now = 100;
const expiry = 200;

describe('Paint room capabilities', () => {
  it('uses distinct opaque tokens and stores hashes only', async () => {
    const first = await issueCapability(room, { kind: 'member', role: 'owner' }, expiry, now);
    const second = await issueCapability(room, { kind: 'member', role: 'owner' }, expiry, now);
    expect(first.token).toMatch(/^[a-f0-9]{64}$/);
    expect(first.token).not.toBe(second.token);
    expect(first.record.hash).not.toBe(first.token);
    expect(JSON.stringify(first.record)).not.toContain(first.token);
    expect(isCapabilityRecord(first.record)).toBe(true);
  });

  it('enforces owner, editor and viewer permissions on artwork and assets', async () => {
    const actions: RoomAction[] = ['read', 'write', 'readAsset', 'uploadAsset', 'manage', 'redeem'];
    const cases = [
      { role: 'owner', allowed: [true, true, true, true, true, false] },
      { role: 'editor', allowed: [true, true, true, true, false, false] },
      { role: 'viewer', allowed: [true, false, true, false, false, false] },
    ] as const;
    for (const { role, allowed } of cases) {
      const { token, record } = await issueCapability(room, { kind: 'member', role }, expiry, now);
      const result = await Promise.all(actions.map((action) => authorizeCapability(record, token, room, action, now)));
      expect(result).toEqual(allowed);
    }
  });

  it('permits invite redemption but never artwork access using an invite', async () => {
    const { token, record } = await issueCapability(room, { kind: 'invite', role: 'editor' }, expiry, now);
    expect(await authorizeCapability(record, token, room, 'redeem', now)).toBe(true);
    expect(await authorizeCapability(record, token, room, 'read', now)).toBe(false);
    expect(await authorizeCapability(record, token, room, 'write', now)).toBe(false);
    expect(await authorizeCapability(record, token, room, 'readAsset', now)).toBe(false);
    expect(await authorizeCapability(record, token, room, 'manage', now)).toBe(false);
  });

  it('fails closed on wrong room, wrong token, expiry, missing or corrupt records', async () => {
    const { token, record } = await issueCapability(room, { kind: 'member', role: 'owner' }, expiry, now);
    expect(await authorizeCapability(record, token, 'b'.repeat(32), 'read', now)).toBe(false);
    expect(await authorizeCapability(record, 'b'.repeat(64), room, 'read', now)).toBe(false);
    expect(await authorizeCapability(record, token, room, 'read', expiry)).toBe(false);
    expect(await authorizeCapability(undefined, token, room, 'read', now)).toBe(false);
    expect(await authorizeCapability({ ...record, role: 'admin' }, token, room, 'read', now)).toBe(false);
    expect(await authorizeCapability(record, room, room, 'read', now)).toBe(false);
    expect(await authorizeCapability(record, token, room, 'read', NaN)).toBe(false);
  });

  it('rejects malformed capabilities and invalid issuance deadlines', async () => {
    expect(isCapabilityRecord({ kind: 'invite', role: 'owner' })).toBe(false);
    await expect(issueCapability(room, { kind: 'member', role: 'owner' }, now, now)).rejects.toThrow();
    await expect(issueCapability('invalid', { kind: 'member', role: 'owner' }, expiry, now)).rejects.toThrow();
  });
});
