import {
  decodeMembers,
  hashMemberToken,
  MEMBER_LIMIT,
  newMemberToken,
  publicMember,
  validRole,
  validToken,
  type MemberRecord,
  type Participant,
  type RoomRole,
} from './machine-member-capability.ts';
import { RoomQueue } from './machine-room-queue.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export const MEMBERS_KEY = 'room-members-v1';

// Server-internal registry. Callers must authorize issuance/revocation.
// Existing public rooms must not grant ownership to the first returning socket.
export class RoomMembers {
  private readonly queue = new RoomQueue();
  private records: MemberRecord[] | undefined;

  constructor(private readonly storage: RoomStorage) {}

  private async load() {
    if (!this.records) this.records = decodeMembers((await this.storage.get([MEMBERS_KEY])).get(MEMBERS_KEY));
    return this.records;
  }

  private async save(records: MemberRecord[], extra: Record<string, unknown> = {}) {
    await this.storage.put({ ...extra, [MEMBERS_KEY]: records });
    this.records = records;
  }

  issue(
    role: RoomRole,
    extra?: Record<string, unknown>,
    limit = MEMBER_LIMIT,
  ): Promise<{ member: Participant; token: string }> {
    return this.queue.run(async () => {
      if (!validRole(role)) throw new Error('Invalid Kinetic room role');
      const records = await this.load();
      if (!Number.isSafeInteger(limit) || limit < 1 || limit > MEMBER_LIMIT)
        throw new Error('Invalid Kinetic room membership limit');
      if (records.length >= limit) throw new Error('Kinetic room membership limit reached');
      if (role === 'owner' && records.some((entry) => entry.role === 'owner'))
        throw new Error('Kinetic room already has an owner');
      const token = newMemberToken();
      const record = { participantId: crypto.randomUUID(), role, tokenHash: await hashMemberToken(token) };
      await this.save([...records, record], extra);
      return { member: publicMember(record), token };
    });
  }

  authenticate(token: unknown): Promise<Participant | undefined> {
    return this.queue.run(async () => {
      if (!validToken(token)) return;
      const records = await this.load();
      const hash = await hashMemberToken(token);
      const record = records.find((entry) => entry.tokenHash === hash);
      return record ? publicMember(record) : undefined;
    });
  }

  // Replace one participant's token in one write; the previous cookie stops working.
  rotate(participantId: string): Promise<{ member: Participant; token: string } | undefined> {
    return this.queue.run(async () => {
      const records = await this.load();
      const record = records.find((entry) => entry.participantId === participantId);
      if (!record) return;
      const token = newMemberToken();
      const next = { ...record, tokenHash: await hashMemberToken(token) };
      await this.save(records.map((entry) => (entry === record ? next : entry)));
      return { member: publicMember(next), token };
    });
  }

  revoke(participantId: string): Promise<boolean> {
    return this.queue.run(async () => {
      const records = await this.load();
      const record = records.find((entry) => entry.participantId === participantId);
      if (!record || record.role === 'owner') return false;
      await this.save(records.filter((entry) => entry.participantId !== participantId));
      return true;
    });
  }

  /** The roster as last loaded, for synchronous labels; undefined before the first load. */
  cached(): Participant[] | undefined {
    return this.records?.map(publicMember);
  }

  /** Applies a validated change in one write; the change returns undefined to refuse. */
  update<T>(change: (records: MemberRecord[]) => { records: MemberRecord[]; result: T } | undefined) {
    return this.queue.run(async () => {
      const next = change(await this.load());
      if (!next) return;
      await this.save(decodeMembers(next.records));
      return next.result;
    });
  }

  roster(): Promise<Participant[]> {
    return this.queue.run(async () => (await this.load()).map(publicMember));
  }
}
