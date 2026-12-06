import { mission, part, type Authored } from './machine-puzzle-builder.ts';

export const fixtureId = -10000;
export const fixture: Authored = mission(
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

export const roleFixtureId = -10001;
export const roleFixture = structuredClone(fixture);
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
