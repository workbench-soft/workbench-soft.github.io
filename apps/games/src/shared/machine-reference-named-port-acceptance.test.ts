import { describe, expect, it, vi } from 'vitest';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import { fixture, fixtureId, roleFixture, roleFixtureId } from './machine-reference-role-fixtures.ts';
import { verifyAuthoredReference, verifyReference } from './machine-reference-verification.ts';

// Isolate a synthetic published-level fixture without allocating a production ID.
// All inventory, edit, physics, signal and objective code remains authoritative.
vi.mock('./machine-authored.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./machine-authored.ts')>();
  return {
    ...actual,
    authoredAt: (id: number) => {
      if (id === fixtureId) return fixture;
      if (id === roleFixtureId) return roleFixture;
      return actual.authoredAt(id);
    },
  };
});

vi.mock('./machine-authored-public.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./machine-authored-public.ts')>();
  return {
    ...actual,
    authoredLevelAt: (id: number) => {
      if (id === fixtureId) return fixture.level;
      if (id === roleFixtureId) return roleFixture.level;
      return actual.authoredLevelAt(id);
    },
  };
});

describe('W02 authoritative named-port reference acceptance', () => {
  it('binds placed roles to real UUIDs and rejects missing or invalid reference roles', async () => {
    expect(authoredMissionIssue(roleFixture)).toBeUndefined();
    const original = await verifyAuthoredReference(roleFixtureId, 60);
    expect(original.won).toBe(true);

    const placed = structuredClone(roleFixture);
    const uuid = '5bd5339c-5001-4e79-9e66-a5233b2f8e01';
    placed.solution[0].id = uuid;
    placed.solutionWires = [
      ['challenge-off', uuid, 'reset'],
      ['challenge-on', uuid, 'set'],
      [uuid, 'challenge-motor'],
    ];
    const renamed = await verifyReference(roleFixtureId, placed, 60);
    expect(renamed.won).toBe(true);
    expect(renamed.missionRevision).toBe(original.missionRevision);
    expect(renamed.referenceRevision).not.toBe(original.referenceRevision);
    placed.solutionWires[0][2] = 'set';
    placed.solutionWires[1][2] = 'reset';
    expect((await verifyReference(roleFixtureId, placed, 60)).won).toBe(false);

    const missing = structuredClone(roleFixture);
    missing.solution = [];
    missing.solutionWires = [];
    expect(authoredMissionIssue(missing)).toBe('missing or ambiguous reference role');
    expect((await verifyReference(roleFixtureId, missing, 60)).won).toBe(false);
  });

  it('wins with explicit reversed insertion order and rejects swapped or missing roles', async () => {
    expect(authoredMissionIssue(fixture)).toBeUndefined();
    const solved = await verifyAuthoredReference(fixtureId, 60);
    expect(solved.won).toBe(true);
    expect(solved.completedGoals).toEqual([0]);
    expect(await verifyAuthoredReference(fixtureId, 60)).toEqual(solved);

    const swapped = structuredClone(fixture);
    swapped.solutionWires![0] = ['challenge-off', 'challenge-latch', 'set'];
    swapped.solutionWires![1] = ['challenge-on', 'challenge-latch', 'reset'];
    const failed = await verifyReference(fixtureId, swapped, 60);
    expect(failed.won).toBe(false);
    expect(failed.referenceRevision).not.toBe(solved.referenceRevision);
    expect(failed.missionRevision).toBe(solved.missionRevision);
    expect(failed.counterexample?.blueprint.links.map((wire) => wire.targetPort)).toEqual(['set', 'reset', undefined]);
    expect(failed.finalPoses.find((pose) => pose.partId === 'challenge-motor')?.spin).toBeCloseTo(0);

    const missing = structuredClone(fixture);
    missing.solutionWires!.shift();
    expect((await verifyReference(fixtureId, missing, 60)).won).toBe(false);
  });
});
