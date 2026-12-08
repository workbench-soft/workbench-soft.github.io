import { hashMemberToken, newMemberToken, validToken } from './machine-member-capability.ts';
import { isRevisionId } from './machine-custom-publication-record.ts';
import { isCustomShareMode, type CustomShareMode } from '../src/shared/machine-custom-share-mode.ts';
import {
  CUSTOM_SHARES_KEY,
  CUSTOM_SHARE_LIFETIME,
  CUSTOM_SHARE_LIMIT,
  decodeCustomShares,
} from './machine-custom-share-record.ts';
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

  async issue(revisionId: string, now = Date.now(), mode: CustomShareMode = 'player') {
    if (!isRevisionId(revisionId) || !isCustomShareMode(mode) || !(await this.publications.read(revisionId))) return;
    const entries = (await this.active(now)).filter((entry) => entry.revisionId !== revisionId || entry.mode !== mode);
    if (entries.length >= CUSTOM_SHARE_LIMIT) throw Error('Custom share limit reached');
    const token = newMemberToken();
    const expiresAt = now + CUSTOM_SHARE_LIFETIME;
    const share = { revisionId, hash: await hashMemberToken(token), expiresAt, mode };
    await this.storage.put({ [CUSTOM_SHARES_KEY]: [...entries, share] });
    return { token, revisionId, expiresAt, mode };
  }

  async revoke(revisionId: string, now = Date.now(), mode: CustomShareMode = 'player') {
    if (!isRevisionId(revisionId) || !isCustomShareMode(mode) || !(await this.publications.read(revisionId)))
      return false;
    const entries = await this.active(now);
    const remaining = entries.filter((entry) => entry.revisionId !== revisionId || entry.mode !== mode);
    if (remaining.length !== entries.length) await this.storage.put({ [CUSTOM_SHARES_KEY]: remaining });
    return true;
  }

  async read(token: unknown, now = Date.now()) {
    if (!validToken(token)) return;
    const hash = await hashMemberToken(token);
    const entry = (await this.active(now)).find((candidate) => candidate.hash === hash);
    if (!entry) return;
    const revision = await this.publications.read(entry.revisionId);
    return revision ? { mode: entry.mode, revision } : undefined;
  }
}
