import { describe, expect, it } from 'vitest';
import { createCustomDraft } from './machine-custom-draft.ts';
import { reopenPrivateMission } from './machine-custom-draft-import.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';
import { playerChallengeFromDraft, preparePlayerChallenge } from './machine-custom-player.ts';
import { createPlayerAttempt } from './machine-custom-attempt-record.ts';
import { runPlayerAttempt } from './machine-custom-player-attempt.ts';
import { searchCustomAlternative } from './machine-custom-alternative.ts';
import { remixCustomMission } from './machine-custom-remix.ts';
import { digest } from './machine-mission-rule-digest.ts';
import { part } from './machine-puzzle-builder.ts';

const design = { parts: [part('ball', 'ball', 480, -500), part('beam', 'beam', 480, 300)], links: [] };
const options = {
  title: 'Long drop',
  description: 'Catch the falling payload.',
  hint: 'Private hint',
  targetId: 'ball',
  lockedIds: [],
  x: 480,
  y: 270,
};
const placed = [part('player-0', 'beam', 480, 300)];

describe('Authored custom mission duration', () => {
  it('keeps legacy default bytes and hashes while round-tripping shorter limits', async () => {
    const legacy = createCustomDraft(design, options);
    const explicit = createCustomDraft(design, { ...options, maxTicks: 900 });
    expect(explicit).toEqual(legacy);
    expect(Object.hasOwn(legacy, 'maxTicks')).toBe(false);
    expect(await digest(playerChallengeFromDraft(explicit))).toBe(await digest(playerChallengeFromDraft(legacy)));
    const short = createCustomDraft(design, { ...options, maxTicks: 300 });
    const reopened = reopenPrivateMission(JSON.parse(JSON.stringify(short)));
    expect(createCustomDraft(reopened.design, reopened.options)).toEqual(short);
    const challenge = playerChallengeFromDraft(short);
    expect(decodePlayerChallenge(challenge)).toEqual(challenge);
    expect(challenge.maxTicks).toBe(300);
    expect(await digest(challenge)).not.toBe(await digest(playerChallengeFromDraft(legacy)));
    const remix = remixCustomMission(challenge, 'a'.repeat(64), placed);
    expect(remix.options.maxTicks).toBe(300);
  });

  it('enforces the same selected limit for reference, player attempt and bounded search', async () => {
    const normal = createCustomDraft(design, options);
    const reference = await preparePlayerChallenge(normal);
    if (reference.kind !== 'solved') throw Error('Expected long-drop reference to solve');
    expect(reference.ticks).toBeGreaterThan(60);
    const short = createCustomDraft(design, { ...options, maxTicks: 60 });
    const challenge = playerChallengeFromDraft(short);
    expect(await preparePlayerChallenge(short)).toEqual({ kind: 'unsolved' });
    expect(await runPlayerAttempt(challenge, placed)).toEqual({ kind: 'unsolved' });
    expect(await searchCustomAlternative(createPlayerAttempt(challenge, placed))).toEqual({ kind: 'no-alternative' });
    expect(await runPlayerAttempt(reference.challenge, placed)).toEqual({ kind: 'solved', ticks: reference.ticks });
  });

  it('rejects invalid times and noncanonical legacy defaults', () => {
    const draft = createCustomDraft(design, options);
    const challenge = playerChallengeFromDraft(draft);
    for (const maxTicks of [0, 59, 61, 901, -60, 60.5, NaN, Infinity]) {
      expect(() => createCustomDraft(design, { ...options, maxTicks })).toThrow('Choose a mission duration');
      expect(() => reopenPrivateMission({ ...draft, maxTicks })).toThrow('Invalid or unsupported private');
      expect(() => decodePlayerChallenge({ ...challenge, maxTicks })).toThrow('Invalid or unsupported player');
    }
    expect(() => reopenPrivateMission({ ...draft, maxTicks: 900 })).toThrow('Invalid or unsupported private');
  });
});
