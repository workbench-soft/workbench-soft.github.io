import { describe, expect, it, vi } from 'vitest';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import { verifyAuthoredReference, verifyReference } from './machine-reference-verification.ts';

// Isolate a synthetic published-level fixture without allocating a production ID.
// All inventory, edit, physics, signal and objective code remains authoritative.
vi.mock('./machine-authored.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./machine-authored.ts')>();
  return { ...actual, authoredAt: (id: number) => (id === fixtureId ? fixture : actual.authoredAt(id)) };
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
            targetId: 'solution-latch',
            sourcePort: 'signal-out',
            targetPort: 'set',
          },
        ],
      },
    },
  ],
  { setResetLatch: 1 },
  [part('solution-latch', 'setResetLatch', 300, 100)],
);
fixture.level.wires = 3;
fixture.solutionWires = [
  ['challenge-off', 'solution-latch', 'reset'],
  ['challenge-on', 'solution-latch', 'set'],
  ['solution-latch', 'challenge-motor'],
];

describe('W02 authoritative named-port reference acceptance', () => {
  it('wins with explicit reversed insertion order and rejects swapped or missing roles', async () => {
    expect(authoredMissionIssue(fixture)).toBeUndefined();
    const solved = await verifyAuthoredReference(fixtureId, 60);
    expect(solved.won).toBe(true);
    expect(solved.completedGoals).toEqual([0]);
    expect(await verifyAuthoredReference(fixtureId, 60)).toEqual(solved);

    const swapped = structuredClone(fixture);
    swapped.solutionWires![0] = ['challenge-off', 'solution-latch', 'set'];
    swapped.solutionWires![1] = ['challenge-on', 'solution-latch', 'reset'];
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
