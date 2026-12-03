import { describe, expect, it, vi } from 'vitest';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import { mission, part, type Authored } from './machine-puzzle-builder.ts';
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

const fixtureId = -10000;
const fixture: Authored = mission(
  'Named latch reference',
  'Turn the motor using the SET input.',
  'Connect RESET before SET.',
  [
    { ...part('challenge-on', 'manualSwitch', 100, 100), switchOn: true },
    { ...part('challenge-off', 'manualSwitch', 100, 200), switchOn: false },
    part('challenge-motor', 'switchedWheel', 500, 100),
    part('challenge-latch', 'setResetLatch', 300, 100),
  ],
  [
    {
      id: 'challenge-motor',
      kind: 'spin',
      x: 500,
      y: 100,
      spin: -1,
      evidence: {
        schemaVersion: 1,
        sequence: [
          {
            type: 'signal-high',
            sourceId: 'challenge-on',
            targetId: 'challenge-latch',
            sourcePort: 'signal-out',
            targetPort: 'set',
          },
        ],
      },
    },
  ],
  {},
  [],
);
fixture.level.wires = 3;
fixture.solutionWires = [
  ['challenge-off', 'challenge-latch', 'reset'],
  ['challenge-on', 'challenge-latch', 'set'],
  ['challenge-latch', 'challenge-motor'],
];

const roleFixtureId = -10001;
const roleFixture = structuredClone(fixture);
roleFixture.level.parts = roleFixture.level.parts.filter((p) => p.id !== 'challenge-latch');
roleFixture.level.budget = 1;
roleFixture.level.inventory = { setResetLatch: 1 };
roleFixture.level.evidenceRoles = [{ id: 'role-latch', kind: 'setResetLatch' }];
roleFixture.solution = [part('solution-latch', 'setResetLatch', 300, 100)];
roleFixture.solutionWires = [
  ['challenge-off', 'solution-latch', 'reset'],
  ['challenge-on', 'solution-latch', 'set'],
  ['solution-latch', 'challenge-motor'],
];
roleFixture.level.goals[0].evidence = {
  schemaVersion: 1,
  sequence: [
    {
      type: 'signal-high',
      sourceId: 'challenge-on',
      targetId: 'role-latch',
      sourcePort: 'signal-out',
      targetPort: 'set',
    },
  ],
};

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
