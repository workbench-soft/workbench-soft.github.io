import { describe, expect, it } from 'vitest';
import { createCustomDraft } from './machine-custom-draft.ts';
import { reopenPrivateMission } from './machine-custom-draft-import.ts';
import { playerChallengeFromDraft } from './machine-custom-player.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';
import { createPlayerAttempt, decodePlayerAttempt } from './machine-custom-attempt-record.ts';
import { runPlayerAttempt } from './machine-custom-player-attempt.ts';
import { customSearchCandidates } from './machine-custom-search-candidates.ts';
import { searchCustomAlternative } from './machine-custom-alternative.ts';
import { remixCustomMission } from './machine-custom-remix.ts';
import { FULL_BUILD_AREA } from './machine-custom-build-area.ts';
import { digest } from './machine-mission-rule-digest.ts';
import { part } from './machine-puzzle-builder.ts';

const design = { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] };
const options = {
  title: 'Catch',
  description: 'Catch the ball.',
  hint: 'Secret',
  targetId: 'ball',
  lockedIds: [],
  x: 480,
  y: 270,
};
const area = { minX: 480, minY: 300, maxX: 500, maxY: 320 };
const placed = [part('player-0', 'beam', 480, 300)];

describe('Custom mission construction area', () => {
  it('preserves legacy canonical bytes and binds a restricted rectangle to the revision', async () => {
    const legacy = createCustomDraft(design, options);
    const unrestricted = createCustomDraft(design, { ...options, buildArea: FULL_BUILD_AREA });
    expect(unrestricted).toEqual(legacy);
    const oldChallenge = playerChallengeFromDraft(legacy);
    expect(Object.hasOwn(oldChallenge, 'buildArea')).toBe(false);
    expect(await digest(playerChallengeFromDraft(unrestricted))).toBe(await digest(oldChallenge));
    const draft = createCustomDraft(design, { ...options, buildArea: area });
    const reopened = reopenPrivateMission(JSON.parse(JSON.stringify(draft)));
    expect(createCustomDraft(reopened.design, reopened.options)).toEqual(draft);
    const challenge = playerChallengeFromDraft(draft);
    expect(decodePlayerChallenge(challenge)).toEqual(challenge);
    expect(await digest(challenge)).not.toBe(await digest(oldChallenge));
    expect(remixCustomMission(challenge, 'a'.repeat(64), placed).options.buildArea).toEqual(area);
  });

  it('admits inclusive boundaries but rejects out-of-area reference and player positions', async () => {
    const draft = createCustomDraft(design, { ...options, buildArea: area });
    const challenge = playerChallengeFromDraft(draft);
    expect(challenge.level.parts[0].y).toBe(100);
    expect(await runPlayerAttempt(challenge, placed)).toMatchObject({ kind: 'solved' });
    expect(createPlayerAttempt(challenge, [{ ...placed[0], x: 500, y: 320 }]).placed).toHaveLength(1);
    const forged = { ...placed[0], x: 479.9 };
    expect(() => createPlayerAttempt(challenge, [forged])).toThrow('construction area');
    expect(() => decodePlayerAttempt({ ...createPlayerAttempt(challenge, placed), placed: [forged] })).toThrow(
      'construction area',
    );
    expect(() => createCustomDraft(design, { ...options, buildArea: { ...area, minX: 481 } })).toThrow(
      'construction area',
    );
    expect(customSearchCandidates(challenge, placed)).toEqual([]);
    expect(await searchCustomAlternative(createPlayerAttempt(challenge, placed))).toEqual({
      kind: 'no-alternative',
    });
  });

  it('rejects malformed, oversized, hidden-field and noncanonical bounds', () => {
    const draft = createCustomDraft(design, options);
    const challenge = playerChallengeFromDraft(draft);
    for (const buildArea of [
      null,
      { ...area, minX: area.maxX },
      { ...area, maxY: 8193 },
      { ...area, minY: NaN },
      { ...area, extra: true },
      FULL_BUILD_AREA,
    ]) {
      expect(() => reopenPrivateMission({ ...draft, buildArea })).toThrow('Invalid or unsupported private');
      expect(() => decodePlayerChallenge({ ...challenge, buildArea })).toThrow('Invalid or unsupported player');
    }
  });
});
