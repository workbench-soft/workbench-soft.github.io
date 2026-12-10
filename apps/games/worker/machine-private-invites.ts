import { hashMemberToken, newMemberToken, validToken, PARTICIPANT_LIMIT } from './machine-member-capability.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import type { RoomMembers } from './machine-room-members.ts';

export const INVITES_KEY = 'room-private-invites-v1';
const LIMIT = 32;
const LIFETIME = 24 * 60 * 60 * 1000;
type InviteRole = 'editor' | 'viewer';
type Invite = { hash: string; role: InviteRole; expiresAt: number };

export const inviteId = (hash: string) => hash.slice(0, 16);
export const inviteRole = (value: unknown): value is InviteRole => value === 'editor' || value === 'viewer';

function validInvite(value: unknown): value is Invite {
  if (!value || typeof value !== 'object') return false;
  const invite = value as Invite;
  return validToken(invite.hash) && inviteRole(invite.role) && Number.isSafeInteger(invite.expiresAt);
}

// All calls must run inside the room's serialized operation queue.
export class PrivateInvites {
  constructor(
    private readonly storage: RoomStorage,
    private readonly members: RoomMembers,
  ) {}

  private async active(now: number): Promise<Invite[]> {
    const value = (await this.storage.get([INVITES_KEY])).get(INVITES_KEY);
    if (value === undefined) return [];
    if (
      !Array.isArray(value) ||
      value.length > LIMIT ||
      !value.every(validInvite) ||
      new Set(value.map((entry) => entry.hash)).size !== value.length
    )
      throw new Error('Invalid Kinetic private invitations');
    return value.filter((entry) => entry.expiresAt > now);
  }

  async create(role: InviteRole, now = Date.now()) {
    if (!inviteRole(role)) return;
    const entries = await this.active(now);
    if (entries.length >= LIMIT) return;
    const token = newMemberToken();
    const invite = { hash: await hashMemberToken(token), role, expiresAt: now + LIFETIME };
    await this.storage.put({ [INVITES_KEY]: [...entries, invite] });
    return { token, role, expiresAt: invite.expiresAt };
  }

  async revokeAll(): Promise<void> {
    await this.storage.put({ [INVITES_KEY]: [] });
  }

  // The public ID is a hash prefix: it names an invitation but cannot redeem it.
  async list(now = Date.now()) {
    return (await this.active(now)).map(({ hash, role, expiresAt }) => ({ id: inviteId(hash), role, expiresAt }));
  }

  async cancel(id: unknown, now = Date.now()) {
    if (typeof id !== 'string' || !/^[a-f0-9]{16}$/.test(id)) return false;
    const entries = await this.active(now);
    const remaining = entries.filter((entry) => inviteId(entry.hash) !== id);
    if (remaining.length === entries.length) return false;
    await this.storage.put({ [INVITES_KEY]: remaining });
    return true;
  }

  async redeem(token: unknown, now = Date.now()) {
    if (!validToken(token)) return;
    const entries = await this.active(now);
    const hash = await hashMemberToken(token);
    const invite = entries.find((entry) => entry.hash === hash);
    if (!invite || (await this.members.roster()).length >= PARTICIPANT_LIMIT) return;
    const remaining = entries.filter((entry) => entry.hash !== hash);
    return this.members.issue(invite.role, { [INVITES_KEY]: remaining }, PARTICIPANT_LIMIT);
  }
}
