import { describe, expect, it } from 'vitest';
import { createCustomDraft } from '../src/shared/machine-custom-draft.ts';
import { reopenPrivateMission } from '../src/shared/machine-custom-draft-import.ts';
import { playerChallengeFromDraft } from '../src/shared/machine-custom-player.ts';
import { createPlayerAttempt } from '../src/shared/machine-custom-attempt-record.ts';
import { CustomPublicationStore } from './machine-custom-publication-store.ts';
import { publicationFixture, PublicationMemory } from './machine-custom-publication-fixture.ts';

function nextVersion(previousRevisionId: string) {
  const { draft } = publicationFixture('Catch v2');
  const { design, options } = reopenPrivateMission(draft);
  const next = createCustomDraft(design, { ...options, previousRevisionId });
  const attempt = createPlayerAttempt(playerChallengeFromDraft(next), publicationFixture().attempt.placed);
  return { schemaVersion: 1, draft: next, attempt };
}

describe('Own revision lineage', () => {
  it('links a new version to an earlier revision of the same profile', async () => {
    const memory = new PublicationMemory();
    const store = new CustomPublicationStore(memory);
    const first = await store.submit(publicationFixture());
    if (first.kind !== 'stored') throw Error('Expected the first version');
    const id = first.revision.revisionId;
    const second = await store.submit(nextVersion(id));
    if (second.kind !== 'stored') throw Error('Expected the second version');
    expect(second.revision.challenge.previousRevisionId).toBe(id);
    expect(await store.list()).toEqual([
      expect.objectContaining({ title: 'Catch v2', previousRevisionId: id }),
      expect.not.objectContaining({ previousRevisionId: expect.anything() }),
    ]);
  });

  it('rejects a version of a revision the profile does not own', async () => {
    const memory = new PublicationMemory();
    const store = new CustomPublicationStore(memory);
    await expect(store.submit(nextVersion('f'.repeat(64)))).rejects.toThrow('custom-objective:lineage');
    expect(memory.writes).toBe(0);
  });
});
