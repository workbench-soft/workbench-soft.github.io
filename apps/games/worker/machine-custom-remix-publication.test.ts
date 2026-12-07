import { describe, expect, it } from 'vitest';
import { publicationFixture, PublicationMemory } from './machine-custom-publication-fixture.ts';
import { CustomPublicationStore } from './machine-custom-publication-store.ts';
import { remixCustomMission } from '../src/shared/machine-custom-remix.ts';
import { createCustomDraft } from '../src/shared/machine-custom-draft.ts';
import { createPlayerAttempt } from '../src/shared/machine-custom-attempt-record.ts';
import { playerChallengeFromDraft } from '../src/shared/machine-custom-player.ts';
import { part } from '../src/shared/machine-puzzle-builder.ts';

describe('Server verified remix', () => {
  it('creates an independently verified attributed revision without changing the original', async () => {
    const store = new CustomPublicationStore(new PublicationMemory());
    const first = await store.submit(publicationFixture());
    if (first.kind !== 'stored') throw Error('Expected verified source');
    const { challenge, revisionId } = first.revision;
    const placed = [part('player-0', 'beam', 480, 300)];
    const { design, options } = remixCustomMission(challenge, revisionId, placed);
    const draft = createCustomDraft(design, options);
    const attempt = createPlayerAttempt(playerChallengeFromDraft(draft), placed);
    const remix = await store.submit({ schemaVersion: 1, draft, attempt });
    if (remix.kind !== 'stored') throw Error('Expected verified remix');
    expect(remix.revision.revisionId).not.toBe(revisionId);
    expect(remix.revision.challenge.sourceRevisionId).toBe(revisionId);
    expect(await store.read(revisionId)).toEqual(first.revision);
    expect(await store.read(remix.revision.revisionId)).toEqual(remix.revision);
  });
});
