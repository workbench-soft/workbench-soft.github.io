import { describe, expect, it } from 'vitest';
import { createCustomDraft } from './machine-custom-draft.ts';
import { reopenPrivateMission } from './machine-custom-draft-import.ts';
import { playerChallengeFromDraft, preparePlayerChallenge } from './machine-custom-player.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';
import { createPlayerAttempt, decodePlayerAttempt } from './machine-custom-attempt-record.ts';
import { playerDesign, runPlayerAttempt } from './machine-custom-player-attempt.ts';
import { remixCustomMission } from './machine-custom-remix.ts';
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
const stock = { budget: 1, inventory: { beam: 1, ramp: 1 } };
const placed = [part('player-0', 'beam', 480, 300)];

describe('Independent custom mission stock and part budget', () => {
  it('retains default rules and hashes and preserves alternative stock through import and remix', async () => {
    const legacy = createCustomDraft(design, options);
    const same = createCustomDraft(design, { ...options, stock: { budget: 1, inventory: { beam: 1 } } });
    expect(same).toEqual(legacy);
    expect(await digest(playerChallengeFromDraft(same))).toBe(await digest(playerChallengeFromDraft(legacy)));
    const draft = createCustomDraft(design, { ...options, stock });
    const reopened = reopenPrivateMission(JSON.parse(JSON.stringify(draft)));
    expect(reopened.options.stock).toEqual(stock);
    expect(createCustomDraft(reopened.design, reopened.options)).toEqual(draft);
    const challenge = playerChallengeFromDraft(draft);
    expect(decodePlayerChallenge(challenge)).toEqual(challenge);
    expect(await digest(challenge)).not.toBe(await digest(playerChallengeFromDraft(legacy)));
    const remix = remixCustomMission(challenge, 'a'.repeat(64), placed);
    expect(remix.options.stock).toEqual(stock);
    expect(createCustomDraft(remix.design, remix.options).level.inventory).toEqual(stock.inventory);
    expect(await preparePlayerChallenge(draft)).toMatchObject({ kind: 'solved' });
  });

  it('enforces independent total and per-kind limits before replay or import', async () => {
    const challenge = playerChallengeFromDraft(createCustomDraft(design, { ...options, stock }));
    expect(await runPlayerAttempt(challenge, placed)).toMatchObject({ kind: 'solved' });
    const ramp = part('player-1', 'ramp', 600, 300);
    expect(playerDesign(challenge, [ramp]).parts).toHaveLength(2);
    expect(() => playerDesign(challenge, [...placed, ramp])).toThrow('part budget is exhausted');
    const flexible = playerChallengeFromDraft(
      createCustomDraft(design, { ...options, stock: { budget: 2, inventory: { beam: 1, ramp: 2 } } }),
    );
    expect(playerDesign(flexible, [...placed, ramp]).parts).toHaveLength(3);
    const extraBeam = part('player-1', 'beam', 600, 300);
    expect(() => createPlayerAttempt(flexible, [...placed, extraBeam])).toThrow('not available in the inventory');
    const attempt = createPlayerAttempt(flexible, placed);
    expect(() => decodePlayerAttempt({ ...attempt, placed: [...placed, extraBeam] })).toThrow('not available');
  });

  it('rejects invalid counts, excessive stock, capacity overflow and reference exclusions', () => {
    const legacy = createCustomDraft(design, options);
    for (const invalidStock of [
      { budget: 0, inventory: { beam: 1 } },
      { budget: 2, inventory: { beam: 1 } },
      { budget: 1, inventory: { beam: 2 } },
      { budget: 1, inventory: { ramp: 1 } },
      { budget: 1, inventory: { beam: 1, unknown: 1 } },
      { budget: 1, inventory: { beam: 1, ramp: 0 } },
      { budget: 240, inventory: { beam: 240 } },
    ]) {
      const level = { ...legacy.level, ...invalidStock };
      expect(() => reopenPrivateMission({ ...legacy, level })).toThrow('Invalid or unsupported private');
    }
    expect(() => createCustomDraft(design, { ...options, stock: { budget: 1, inventory: { ramp: 1 } } })).toThrow(
      'reference exceeds the available part stock',
    );
  });
});
