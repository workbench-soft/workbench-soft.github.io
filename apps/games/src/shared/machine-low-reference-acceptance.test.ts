import { describe, expect, it, vi } from 'vitest';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import { roleFixture } from './machine-reference-role-fixtures.ts';
import { verifyAuthoredReference, verifyReference } from './machine-reference-verification.ts';
import { replayRun } from './machine-replay.ts';
import { physicsCombinedEpisodeTrace } from './machine-physics-events.ts';

vi.mock('./machine-authored.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./machine-authored.ts')>();
  return { ...actual, authoredAt: (id: number) => (id === fixtureId ? fixture : actual.authoredAt(id)) };
});

const fixtureId = -10002;
const fixture = structuredClone(roleFixture);
fixture.level.goals[0].evidence = {
  schemaVersion: 1,
  sequence: [
    {
      type: 'signal-low',
      sourceId: 'challenge-off',
      targetId: 'role-latch',
      sourcePort: 'signal-out',
      targetPort: 'reset',
      minDuration: 12,
    },
  ],
};

vi.mock('./machine-authored-public.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./machine-authored-public.ts')>();
  return {
    ...actual,
    authoredLevelAt: (id: number) => {
      if (id === fixtureId) return fixture.level;
      return actual.authoredLevelAt(id);
    },
  };
});

describe('W02 low-signal reference acceptance', () => {
  it('requires the low observation for victory and reproduces a V3 counterexample', async () => {
    expect(authoredMissionIssue(fixture)).toBeUndefined();
    const solved = await verifyAuthoredReference(fixtureId, 60);
    expect(solved.won).toBe(true);
    expect(solved.tick).toBeGreaterThanOrEqual(12);
    expect(await verifyAuthoredReference(fixtureId, 60)).toEqual(solved);

    const short = await verifyAuthoredReference(fixtureId, 11);
    expect(short.won).toBe(false);
    const counterexample = short.counterexample!;
    expect(counterexample.trace.schemaVersion).toBe(3);
    expect(counterexample.trace.events).toContainEqual({
      type: 'signal-low',
      sourceId: 'challenge-off',
      targetId: 'solution-latch',
      sourcePort: 'signal-out',
      targetPort: 'reset',
      tick: 1,
      endTick: 11,
    });
    const live = replayRun(counterexample.blueprint, fixtureId, counterexample.tick);
    expect(physicsCombinedEpisodeTrace(live)).toEqual(counterexample.trace);

    const missing = structuredClone(fixture);
    missing.solutionWires!.shift();
    expect((await verifyReference(fixtureId, missing, 60)).won).toBe(false);
  });
});
