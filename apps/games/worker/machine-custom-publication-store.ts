import { RoomQueue } from './machine-room-queue.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { PROFILE_ERASURE_KEY, profileErased } from './machine-profile-erasure-marker.ts';
import { InvalidCustomSubmission, verifyCustomPublication } from './machine-custom-publication-verify.ts';
import { objectiveError } from '../src/shared/machine-custom-goals.ts';
import {
  CUSTOM_REVISION_INDEX,
  CUSTOM_REVISION_LIMIT,
  decodeCustomRevision,
  decodeRevisionIndex,
  isRevisionId,
  referenceKey,
  revisionKey,
} from './machine-custom-publication-record.ts';

export class CustomPublicationCapacityError extends Error {}

// One instance per authorized owner storage namespace.
// Store only server-replayed results, with an atomic and immutable reference.
export class CustomPublicationStore {
  private readonly queue = new RoomQueue();
  private verifying = false;
  constructor(private readonly storage: RoomStorage) {}

  read(id: string) {
    return this.queue.run(async () => {
      if (!isRevisionId(id)) throw Error('Invalid custom revision ID.');
      const key = revisionKey(id);
      const records = await this.storage.get([CUSTOM_REVISION_INDEX, key, PROFILE_ERASURE_KEY]);
      if (records.has(PROFILE_ERASURE_KEY)) return;
      const ids = decodeRevisionIndex(records.get(CUSTOM_REVISION_INDEX));
      if (!ids.includes(id)) return undefined;
      return decodeCustomRevision(records.get(key), id);
    });
  }

  list() {
    return this.queue.run(async () => {
      const records = await this.storage.get([CUSTOM_REVISION_INDEX, PROFILE_ERASURE_KEY]);
      if (records.has(PROFILE_ERASURE_KEY)) return [];
      const ids = decodeRevisionIndex(records.get(CUSTOM_REVISION_INDEX));
      if (!ids.length) return [];
      const revisions = await this.storage.get(ids.map(revisionKey));
      return Promise.all(
        ids.toReversed().map(async (revisionId) => {
          const { challenge } = await decodeCustomRevision(revisions.get(revisionKey(revisionId)), revisionId);
          const { title, description, budget } = challenge.level;
          const { previousRevisionId } = challenge;
          return { revisionId, title, description, budget, ...(previousRevisionId ? { previousRevisionId } : {}) };
        }),
      );
    });
  }

  async submit(input: unknown, signal?: AbortSignal) {
    if (this.verifying) throw Error('Custom mission verification is busy.');
    this.verifying = true;
    try {
      if (await profileErased(this.storage)) throw Error('Profile erased.');
      const verified = await verifyCustomPublication(input, signal);
      if (verified.kind !== 'verified') return verified;
      return await this.queue.run(async () => {
        signal?.throwIfAborted();
        const { revision, reference } = verified;
        const id = revision.revisionId;
        const key = revisionKey(id);
        const privateKey = referenceKey(id);
        const records = await this.storage.get([CUSTOM_REVISION_INDEX, key, privateKey, PROFILE_ERASURE_KEY]);
        if (records.has(PROFILE_ERASURE_KEY)) throw Error('Profile erased.');
        const ids = decodeRevisionIndex(records.get(CUSTOM_REVISION_INDEX));
        const previous = revision.challenge.previousRevisionId;
        if (previous && !ids.includes(previous)) throw new InvalidCustomSubmission(objectiveError('lineage').message);
        if (ids.includes(id)) {
          const existing = await decodeCustomRevision(records.get(key), id);
          if (!records.has(privateKey)) throw Error('Missing custom revision reference.');
          return { kind: 'existing', revision: existing } as const;
        }
        if (records.has(key) || records.has(privateKey)) throw Error('Inconsistent custom revision storage.');
        if (ids.length >= CUSTOM_REVISION_LIMIT)
          throw new CustomPublicationCapacityError('Custom revision limit reached.');
        signal?.throwIfAborted();
        await this.storage.put({
          [CUSTOM_REVISION_INDEX]: [...ids, id],
          [key]: revision,
          [privateKey]: reference,
        });
        return { kind: 'stored', revision } as const;
      });
    } finally {
      this.verifying = false;
    }
  }
}
