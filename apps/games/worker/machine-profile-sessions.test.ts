import { describe, expect, it } from 'vitest';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { PROFILE_ACCESS_KEY } from './machine-profile-access.ts';
import { PROFILE_SESSION_LIMIT, SESSION_LIFETIME, TRANSFER_LIFETIME } from './machine-profile-credential.ts';
import { TranslationStorage } from './machine-translate-fixture.ts';

describe('Guest profile sessions and secure device transfer', () => {
  it('creates a single profile and consumes a transfer exactly once after reconstruction', async () => {
    const storage = new TranslationStorage();
    const source = new ProfileSessions(storage);
    const token = (await source.create(1))!;
    const transfer = (await source.transfer(token, 2))!;
    expect(await source.create(3)).toBeUndefined();
    expect(JSON.stringify(storage.values.get(PROFILE_ACCESS_KEY))).not.toContain(token);
    expect(JSON.stringify(storage.values.get(PROFILE_ACCESS_KEY))).not.toContain(transfer.secret);
    const reopened = new ProfileSessions(storage);
    const results = await Promise.all([reopened.redeem(transfer.secret, 3), reopened.redeem(transfer.secret, 3)]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(await reopened.authenticate(results.find(Boolean), 3)).toBe(true);
    expect(await reopened.authenticate(token, 3)).toBe(true);
    expect(await reopened.authenticate(transfer.secret, 3)).toBe(false);
  });

  it('keeps a transfer available after a failed write and rejects expired or replaced grants', async () => {
    const storage = new TranslationStorage();
    const sessions = new ProfileSessions(storage);
    const token = (await sessions.create(1))!;
    const old = (await sessions.transfer(token, 2))!;
    const current = (await sessions.transfer(token, 3))!;
    expect(await sessions.redeem(old.secret, 4)).toBeUndefined();
    storage.fail = true;
    await expect(sessions.redeem(current.secret, 4)).rejects.toThrow('Storage unavailable');
    storage.fail = false;
    expect(await sessions.redeem(current.secret, 5)).toBeDefined();
    const expiring = (await sessions.transfer(token, 6))!;
    expect(await sessions.redeem(expiring.secret, 6 + TRANSFER_LIFETIME)).toBeUndefined();
    expect(await sessions.authenticate(token, 1 + SESSION_LIFETIME)).toBe(false);
  });

  it('isolates sessions and revokes transfers and other devices without deleting earned progress', async () => {
    const storage = new TranslationStorage();
    const sessions = new ProfileSessions(storage);
    const owner = (await sessions.create(1))!;
    const guest = (await sessions.redeem((await sessions.transfer(owner, 2))!.secret, 3))!;
    const transfer = (await sessions.transfer(guest, 4))!;
    expect(await new ProfileSessions(new TranslationStorage()).authenticate(owner, 5)).toBe(false);
    expect(await sessions.revokeOthers(owner, 5)).toBe(true);
    expect(await sessions.authenticate(guest, 5)).toBe(false);
    expect(await sessions.redeem(transfer.secret, 5)).toBeUndefined();
    const last = (await sessions.transfer(owner, 6))!;
    await sessions.signOut(owner, 7);
    expect(await sessions.authenticate(owner, 7)).toBe(false);
    expect(await sessions.redeem(last.secret, 7)).toBeUndefined();
    expect(await sessions.create(7)).toBeUndefined();
  });

  it('bounds the number of devices and allows new transfers after a device signs out', async () => {
    const sessions = new ProfileSessions(new TranslationStorage());
    const owner = (await sessions.create(1))!;
    const devices: string[] = [];
    for (let i = 1; i < PROFILE_SESSION_LIMIT; i++)
      devices.push((await sessions.redeem((await sessions.transfer(owner, 2))!.secret, 3))!);
    expect(await sessions.transfer(owner, 4)).toBeUndefined();
    await sessions.signOut(devices[0], 5);
    expect(await sessions.transfer(owner, 6)).toBeDefined();
  });
});
