import { hashMemberToken, newMemberToken, validToken } from './machine-member-capability.ts';
import { CUSTOM_REVISION_LIMIT, isRevisionId } from './machine-custom-publication-record.ts';
import { CUSTOM_SHARES_KEY, CUSTOM_SHARE_LIFETIME, decodeCustomShares } from './machine-custom-share-record.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import type { CustomPublicationStore } from './machine-custom-publication-store.ts';

// The profile object serializes all calls through its existing queue.
// Tokens are capabilities for one immutable revision, never profile credentials.
export class CustomShareStore {
  constructor(
    private readonly storage: RoomStorage,
    private readonly publications: CustomPublicationStore,
  ) {}

  private async active(now: number) {
    const entries = (await this.storage.get([CUSTOM_SHARES_KEY])).get(CUSTOM_SHARES_KEY);
    return decodeCustomShares(entries).filter((entry) => entry.expiresAt > now);
  }

  async issue(revisionId: string, now = Date.now()) {
    if (!isRevisionId(revisionId) || !(await this.publications.read(revisionId))) return;
    const entries = (await this.active(now)).filter((entry) => entry.revisionId !== revisionId);
    if (entries.length >= CUSTOM_REVISION_LIMIT) throw Error('Custom share limit reached');
    const token = newMemberToken();
    const expiresAt = now + CUSTOM_SHARE_LIFETIME;
    const share = { revisionId, hash: await hashMemberToken(token), expiresAt };
    await this.storage.put({ [CUSTOM_SHARES_KEY]: [...entries, share] });
    return { token, revisionId, expiresAt };
  }

  async revoke(revisionId: string, now = Date.now()) {
    if (!isRevisionId(revisionId) || !(await this.publications.read(revisionId))) return false;
    const entries = await this.active(now);
    if (entries.some((entry) => entry.revisionId === revisionId))
      await this.storage.put({ [CUSTOM_SHARES_KEY]: entries.filter((entry) => entry.revisionId !== revisionId) });
    return true;
  }

  async read(token: unknown, now = Date.now()) {
    if (!validToken(token)) return;
    const hash = await hashMemberToken(token);
    const entry = (await this.active(now)).find((candidate) => candidate.hash === hash);
    if (!entry) return;
    return this.publications.read(entry.revisionId);
  }
}
