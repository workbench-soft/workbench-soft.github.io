import { hashMemberToken, newMemberToken, validToken } from './machine-member-capability.ts';
import { PROFILE_SESSION_LIMIT, SESSION_LIFETIME, TRANSFER_LIFETIME } from './machine-profile-credential.ts';
import {
  activeProfileAccess,
  decodeProfileAccess,
  PROFILE_ACCESS_KEY,
  type ProfileAccess,
} from './machine-profile-access.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { PROFILE_ERASURE_KEY } from './machine-profile-erasure-marker.ts';

export class ProfileSessions {
  private readonly queue = new RoomQueue();
  constructor(private readonly storage: RoomStorage) {}

  private async load(now: number) {
    const entries = await this.storage.get([PROFILE_ACCESS_KEY, PROFILE_ERASURE_KEY]);
    if (entries.has(PROFILE_ERASURE_KEY)) return;
    const saved = decodeProfileAccess(entries.get(PROFILE_ACCESS_KEY));
    return saved && activeProfileAccess(saved, now);
  }
  private async save(record: ProfileAccess) {
    await this.storage.put({ [PROFILE_ACCESS_KEY]: record });
  }
  private async session(token: unknown, now: number) {
    const record = await this.load(now);
    if (!record || !validToken(token)) return;
    const hash = await hashMemberToken(token);
    return record.sessions.some((entry) => entry.hash === hash) ? { record, hash } : undefined;
  }
  private async add(record: ProfileAccess, now: number) {
    const token = newMemberToken();
    const entry = { hash: await hashMemberToken(token), expiresAt: now + SESSION_LIFETIME };
    await this.save({ schemaVersion: 1, sessions: [...record.sessions, entry] });
    return token;
  }
  create(now = Date.now()) {
    return this.queue.run(async () => {
      if ((await this.storage.get([PROFILE_ERASURE_KEY])).has(PROFILE_ERASURE_KEY) || (await this.load(now))) return;
      return this.add({ schemaVersion: 1, sessions: [] }, now);
    });
  }
  authenticate(token: unknown, now = Date.now()) {
    return this.queue.run(async () => !!(await this.session(token, now)));
  }
  transfer(token: unknown, now = Date.now()) {
    return this.queue.run(async () => {
      const access = await this.session(token, now);
      if (!access || access.record.sessions.length >= PROFILE_SESSION_LIMIT) return;
      const secret = newMemberToken();
      const expiresAt = now + TRANSFER_LIFETIME;
      const transfer = { hash: await hashMemberToken(secret), issuer: access.hash, expiresAt };
      await this.save({ ...access.record, transfer });
      return { secret, expiresAt };
    });
  }
  redeem(secret: unknown, now = Date.now()) {
    return this.queue.run(async () => {
      if (!validToken(secret)) return;
      const record = await this.load(now);
      if (!record?.transfer || record.sessions.length >= PROFILE_SESSION_LIMIT) return;
      if ((await hashMemberToken(secret)) !== record.transfer.hash) return;
      // Consume the transfer and issue a session in one atomic storage write.
      return this.add(record, now);
    });
  }
  signOut(token: unknown, now = Date.now()) {
    return this.queue.run(async () => {
      const access = await this.session(token, now);
      if (!access) return;
      const { record, hash } = access;
      const transfer = record.transfer?.issuer === hash ? undefined : record.transfer;
      await this.save({
        schemaVersion: 1,
        sessions: record.sessions.filter((entry) => entry.hash !== hash),
        ...(transfer ? { transfer } : {}),
      });
    });
  }
  revokeOthers(token: unknown, now = Date.now()) {
    return this.queue.run(async () => {
      const access = await this.session(token, now);
      if (!access) return false;
      await this.save({
        schemaVersion: 1,
        sessions: access.record.sessions.filter((entry) => entry.hash === access.hash),
      });
      return true;
    });
  }
}
