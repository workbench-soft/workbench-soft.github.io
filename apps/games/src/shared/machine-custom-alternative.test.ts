import { describe, expect, it } from 'vitest';
import { createPlayerAttempt } from './machine-custom-attempt-record.ts';
import {
  customSearchCandidates,
  CUSTOM_SEARCH_LIMIT,
  supportsCustomSearch,
} from './machine-custom-search-candidates.ts';
import { searchCustomAlternative } from './machine-custom-alternative.ts';
import { runPlayerAttempt } from './machine-custom-player-attempt.ts';
import { WORLD } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { customAttemptFixture } from '../kinetic/custom-attempt-fixture.ts';

describe('Bounded custom mission alternatives', () => {
  it('finds a distinct nearby placement and independently replays the returned solution', async () => {
    const challenge = customAttemptFixture();
    const attempt = createPlayerAttempt(challenge, [part('player-0', 'beam', 480, 300)]);
    const before = structuredClone(attempt);
    const result = await searchCustomAlternative(attempt);
    if (result.kind !== 'alternative') throw Error('Expected a solved nearby placement');
    const candidates = customSearchCandidates(challenge, attempt.placed);
    const candidate = candidates[result.candidateIndex];
    expect(candidate).not.toEqual(attempt.placed[0]);
    expect(candidate).toMatchObject({ id: 'player-0', kind: 'beam', a: 0 });
    expect(await runPlayerAttempt(challenge, [candidate])).toEqual({ kind: 'solved', ticks: result.ticks });
    expect(await searchCustomAlternative(attempt)).toEqual(result);
    expect(attempt).toEqual(before);
  });

  it('uses a fixed eight-position neighborhood and clips only invalid coordinates', () => {
    const challenge = customAttemptFixture();
    const beam = part('player-0', 'beam', 480, 300);
    const candidates = customSearchCandidates(challenge, [beam]);
    expect(candidates).toHaveLength(CUSTOM_SEARCH_LIMIT);
    expect(CUSTOM_SEARCH_LIMIT).toBe(8);
    expect(new Set(candidates.map(({ x, y }) => x + ':' + y)).size).toBe(8);
    expect(customSearchCandidates(challenge, [{ ...beam, x: WORLD, y: WORLD }])).toHaveLength(3);
    expect(supportsCustomSearch(challenge, [])).toBe(false);
    expect(supportsCustomSearch(challenge, [beam, beam])).toBe(false);
    expect(supportsCustomSearch(challenge, [part('player-0', 'wheel', 480, 300)])).toBe(false);
  });

  it('reports an exhausted neighborhood without claiming no solution exists', async () => {
    const challenge = customAttemptFixture();
    const attempt = createPlayerAttempt(challenge, [part('player-0', 'beam', -500, -500)]);
    expect(await searchCustomAlternative(attempt)).toEqual({ kind: 'no-alternative' });
    const trivial = structuredClone(challenge);
    trivial.level.goals[0].y = 100;
    expect(await searchCustomAlternative(createPlayerAttempt(trivial, attempt.placed))).toEqual({
      kind: 'search-trivial',
    });
    await expect(searchCustomAlternative({ ...attempt, verified: true })).rejects.toThrow('custom-error:file');
    const controller = new AbortController();
    controller.abort(Error('Cancelled'));
    await expect(searchCustomAlternative(attempt, controller.signal)).rejects.toThrow('Cancelled');
  });
});
