import { describe, expect, it } from 'vitest';
import { createCustomDraft } from './machine-custom-draft.ts';
import { reopenPrivateMission } from './machine-custom-draft-import.ts';
import { playerChallengeFromDraft } from './machine-custom-player.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';
import { remixCustomMission } from './machine-custom-remix.ts';
import { digest } from './machine-mission-rule-digest.ts';
import { part } from './machine-puzzle-builder.ts';

function fixture() {
  return createCustomDraft(
    { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] },
    {
      title: 'Catch',
      description: 'Catch the ball.',
      hint: 'Private hint',
      targetId: 'ball',
      lockedIds: [],
      x: 480,
      y: 270,
    },
  );
}
describe('Private mission remix', () => {
  it('preserves parent attribution without copying the private reference', async () => {
    const source = fixture();
    const before = structuredClone(source);
    const challenge = playerChallengeFromDraft(source);
    const revisionId = await digest(challenge);
    const placed = [part('player-0', 'beam', 490, 300)];
    const { design, options } = remixCustomMission(challenge, revisionId, placed);
    expect(options.sourceRevisionId).toBe(revisionId);
    expect(options.hint).toBe('');
    const draft = createCustomDraft(design, options);
    expect(draft.solution[0].x).toBe(490);
    const reopened = reopenPrivateMission(JSON.parse(JSON.stringify(draft)));
    expect(createCustomDraft(reopened.design, reopened.options)).toEqual(draft);
    const player = playerChallengeFromDraft(draft);
    expect(decodePlayerChallenge(player)).toEqual(player);
    expect(player.sourceRevisionId).toBe(revisionId);
    expect(await digest(player)).not.toBe(revisionId);
    expect(source).toEqual(before);
    expect(JSON.stringify(player)).not.toContain('Private hint');
    expect(JSON.stringify(player)).not.toContain('solution-');
  });

  it('rejects invalid provenance syntax, empty builds and inventory violations', () => {
    const challenge = playerChallengeFromDraft(fixture());
    const id = 'a'.repeat(64);
    const placed = [part('player-0', 'beam', 480, 300)];
    expect(() => remixCustomMission(challenge, id, [])).toThrow('custom-error:remixOwn');
    expect(() => remixCustomMission(challenge, 'not-a-revision', placed)).toThrow('custom-error:source');
    expect(() => remixCustomMission(challenge, id, [part('player-0', 'ball', 480, 300)])).toThrow(
      'custom-error:partStock',
    );
    expect(() => decodePlayerChallenge({ ...challenge, sourceRevisionId: 'bad' })).toThrow('custom-error:file');
    expect(() => reopenPrivateMission({ ...fixture(), sourceRevisionId: 'bad' })).toThrow('custom-error:file');
  });
});
